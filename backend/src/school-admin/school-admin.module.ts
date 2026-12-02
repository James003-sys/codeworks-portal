import {Module,Controller,Get,Post,Patch,Body,Param,Query,UseGuards,UploadedFile,UseInterceptors,ParseUUIDPipe,ForbiddenException,NotFoundException,BadRequestException} from '@nestjs/common';
import {FileInterceptor} from '@nestjs/platform-express';
import {IsEnum,IsOptional,IsUUID} from 'class-validator';
import {Role,GradeLevel,EnrollmentStatus} from '@prisma/client';
import {PrismaService} from '../prisma/prisma.service';
import {StudentsModule} from '../students/students.module';
import {StudentProvisioningService} from '../students/student-provisioning.service';
import {CreateStudentDto,PreviewStudentImportDto,ConfirmStudentImportDto} from '../students/dto/create-student.dto';
import {UpdateStudentDto} from '../students/dto/update-student.dto';
import {JwtAuthGuard} from '../auth/guards/jwt-auth.guard';
import {RolesGuard} from '../auth/guards/roles.guard';
import {Roles} from '../auth/decorators/roles.decorator';
import {CurrentUser} from '../auth/decorators/current-user.decorator';
interface SchoolActor{id:string;}
class StudentQuery {
 @IsOptional() @IsUUID() schoolId?:string;
 @IsOptional() @IsEnum(GradeLevel) grade?:GradeLevel;
 @IsOptional() @IsEnum(EnrollmentStatus) enrollmentStatus?:EnrollmentStatus;
}
const safeUser={id:true,name:true,email:true,phone:true,avatarUrl:true,isActive:true};
const studentRelations={user:{select:safeUser},school:{select:{id:true,name:true,code:true}},primaryTutor:{include:{user:{select:safeUser}}}};
@Controller('school') @UseGuards(JwtAuthGuard,RolesGuard) @Roles(Role.SCHOOL_ADMIN)
class SchoolWorkspaceController {
 constructor(private prisma:PrismaService,private provisioning:StudentProvisioningService){}
 private async school(u:SchoolActor,requested?:string){
  const account=await this.prisma.user.findUnique({where:{id:u.id},select:{role:true,isActive:true,managedSchoolId:true,managedSchool:{select:{id:true,activeStatus:true,gradesOffered:true}}}});
  if(account?.role!==Role.SCHOOL_ADMIN||!account.isActive||!account.managedSchool||account.managedSchool.activeStatus!=='ACTIVE')throw new ForbiddenException('An active school assignment is required.');
  if(requested&&requested!==account.managedSchoolId)throw new NotFoundException('School not found.');return account.managedSchool;
 }
 @Get('schools') async schools(@CurrentUser() u:SchoolActor){const s=await this.school(u);return this.prisma.school.findMany({where:{id:s.id},include:{_count:{select:{students:true}},tutorAssignments:{where:{status:'ACTIVE'},select:{tutorId:true}}}});}
 @Get('tutors') async tutors(@CurrentUser() u:SchoolActor){const s=await this.school(u);return this.prisma.tutor.findMany({where:{schoolAssignments:{some:{schoolId:s.id,status:'ACTIVE'}}},select:{id:true,userId:true,bio:true,specialties:true,status:true,rating:true,totalLessonsDelivered:true,hireDate:true,user:{select:safeUser},schoolAssignments:{where:{schoolId:s.id,status:'ACTIVE'},include:{school:{select:{id:true,name:true}}}}},orderBy:{user:{name:'asc'}}});}
 @Get('students') async students(@CurrentUser() u:SchoolActor,@Query() q:StudentQuery){const s=await this.school(u,q.schoolId);return this.prisma.student.findMany({where:{schoolId:s.id,grade:q.grade,enrollmentStatus:q.enrollmentStatus},include:studentRelations,orderBy:{name:'asc'}});}
 @Post('students') async create(@CurrentUser() u:SchoolActor,@Body() d:CreateStudentDto){await this.school(u,d.schoolId);return this.provisioning.create(d);}
 @Post('students/import/scan') @UseInterceptors(FileInterceptor('file',{limits:{fileSize:5*1024*1024,files:1,fields:3,parts:5}}))
 async scan(@CurrentUser() u:SchoolActor,@UploadedFile() file:Express.Multer.File,@Body('sheetName') sheetName?:string,@Body('headerRow') headerRow?:string){const s=await this.school(u);return this.provisioning.scan(u.id+':'+s.id,file,sheetName,headerRow);}
 @Post('students/import/preview') async preview(@CurrentUser() u:SchoolActor,@Body() d:PreviewStudentImportDto){const s=await this.school(u,d.schoolId);return this.provisioning.preview(u.id+':'+s.id,d);}
 @Post('students/import/confirm') async confirm(@CurrentUser() u:SchoolActor,@Body() d:ConfirmStudentImportDto){const s=await this.school(u);return this.provisioning.confirm(u.id+':'+s.id,d.previewId,s.id);}
 @Get('students/:id') async student(@CurrentUser() u:SchoolActor,@Param('id',ParseUUIDPipe) id:string){const s=await this.school(u);const row=await this.prisma.student.findFirst({where:{id,schoolId:s.id},include:studentRelations});if(!row)throw new NotFoundException('Student not found.');return row;}
 @Post('students/:id/reset-login') async reset(@CurrentUser() u:SchoolActor,@Param('id',ParseUUIDPipe) id:string){await this.student(u,id);return this.provisioning.resetCredentials(id);}
 @Patch('students/:id') async update(@CurrentUser() u:SchoolActor,@Param('id',ParseUUIDPipe) id:string,@Body() d:UpdateStudentDto){
  if(Object.entries(d).some(([key,value])=>value===null&&key!=='primaryTutorId'))throw new BadRequestException('Student details cannot be null.');
  const s=await this.school(u);const row=await this.student(u,id);const grade=d.grade??row.grade;
  if(!s.gradesOffered.includes(grade)||d.grade===null||d.enrollmentStatus===null)throw new BadRequestException('Choose a grade offered by your school and a valid enrollment status.');
  if(d.primaryTutorId){const assigned=await this.prisma.tutorSchoolAssignment.findFirst({where:{schoolId:s.id,tutorId:d.primaryTutorId,status:'ACTIVE',grades:{has:grade},tutor:{status:'ACTIVE',user:{isActive:true}}}});if(!assigned)throw new BadRequestException('Choose an active tutor assigned to this school and grade.');}
  // A grade change clears an incompatible existing primary tutor rather than moving any assignment.
  const tutorId=d.primaryTutorId===undefined?row.primaryTutorId:d.primaryTutorId;
  const valid=tutorId?await this.prisma.tutorSchoolAssignment.findFirst({where:{schoolId:s.id,tutorId,status:'ACTIVE',grades:{has:grade},tutor:{status:'ACTIVE',user:{isActive:true}}}}):null;
  const changed=await this.prisma.student.updateMany({where:{id,schoolId:s.id},data:{...d,primaryTutorId:valid?tutorId:null}});if(!changed.count)throw new NotFoundException('Student not found.');return this.student(u,id);
 }
}
@Module({imports:[StudentsModule],controllers:[SchoolWorkspaceController]})
export class SchoolAdminModule {}
