import {Post,UploadedFile,UseInterceptors} from '@nestjs/common';
import {FileInterceptor} from '@nestjs/platform-express';
import {CurrentUser} from '../auth/decorators/current-user.decorator';
import {StudentProvisioningService} from './student-provisioning.service';
import {CreateStudentDto,PreviewStudentImportDto,ConfirmStudentImportDto} from './dto/create-student.dto';
import { Controller, Get, Delete, Patch, Param, Body, Query, UseGuards } from '@nestjs/common';
import { StudentsService } from './students.service';
import { GradeLevel, EnrollmentStatus, Role } from '@prisma/client';
import { UpdatePlatformStudentDto } from './dto/update-student.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';

@Controller('students')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('ADMIN')
export class StudentsController {
  constructor(private studentsService: StudentsService, private provisioning: StudentProvisioningService) {}

  @Post()
  create(@Body() dto:CreateStudentDto){return this.provisioning.create(dto);}

  @Post('import/scan')
  @UseInterceptors(FileInterceptor('file',{limits:{fileSize:5*1024*1024,files:1,fields:3,parts:5}}))
  scan(@CurrentUser() user:{id:string},@UploadedFile() file:Express.Multer.File,@Body('sheetName') sheetName?:string,@Body('headerRow') headerRow?:string){return this.provisioning.scan(user.id,file,sheetName,headerRow);}

  @Post('import/preview')
  preview(@CurrentUser() user:{id:string},@Body() dto:PreviewStudentImportDto){return this.provisioning.preview(user.id,dto);}

  @Post('import/confirm')
  confirm(@CurrentUser() user:{id:string},@Body() dto:ConfirmStudentImportDto){return this.provisioning.confirm(user.id,dto.previewId);}

  @Get('me')
  @Roles(Role.STUDENT)
  findMine(@CurrentUser() user:{id:string}){return this.studentsService.findByUserId(user.id);}

  @Post(':id/reset-login')
  resetLogin(@Param('id') id:string){return this.provisioning.resetCredentials(id);}

  @Get()
  findAll(
    @Query('schoolId') schoolId?: string,
    @Query('grade') grade?: GradeLevel,
    @Query('enrollmentStatus') enrollmentStatus?: EnrollmentStatus,
  ) {
    return this.studentsService.findAll({ schoolId, grade, enrollmentStatus });
  }

  @Get(':id')
  findById(@Param('id') id: string) {
    return this.studentsService.findById(id);
  }

  @Patch(':id')
  @UseGuards(RolesGuard)
  @Roles(Role.ADMIN)
  update(@Param('id') id: string, @Body() dto: UpdatePlatformStudentDto) {
    return this.studentsService.update(id, dto);
  }

  @Get(':id/deletion-check')
  deletionCheck(@Param('id') id:string){return this.studentsService.deletionCheck(id);}
  @Delete(':id')
  deleteUnused(@Param('id') id:string){return this.studentsService.deleteUnused(id);}

  @Get(':id/performance')
  getPerformance(@Param('id') id: string) {
    return this.studentsService.getPerformance(id);
  }

  @Get(':id/submissions')
  getSubmissions(@Param('id') id: string) {
    return this.studentsService.getSubmissions(id);
  }
}
