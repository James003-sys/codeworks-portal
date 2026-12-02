import {deletionCheck,deleteUnused} from '../common/record-deletion';
import { Injectable, NotFoundException, BadRequestException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { GradeLevel, EnrollmentStatus } from '@prisma/client';
import { UpdatePlatformStudentDto } from './dto/update-student.dto';

@Injectable()
export class StudentsService {
  constructor(private prisma: PrismaService) {}

  async findAll(filters?: { schoolId?: string; grade?: GradeLevel; enrollmentStatus?: EnrollmentStatus }) {
    return this.prisma.student.findMany({
      where: {
        schoolId: filters?.schoolId,
        grade: filters?.grade,
        enrollmentStatus: filters?.enrollmentStatus,
      },
      include: {
        user: { select: { id: true, name: true, email: true, phone: true, avatarUrl: true } },
        school: { select: { id: true, name: true, code: true } },
        primaryTutor: {
          include: {
            user: { select: { id: true, name: true, email: true } },
          },
        },
      },
    });
  }

  async findById(id: string) {
    const student = await this.prisma.student.findUnique({
      where: { id },
      include: {
        user: { select: { id: true, name: true, email: true, phone: true, avatarUrl: true } },
        school: true,
        primaryTutor: {
          include: {
            user: { select: { id: true, name: true, email: true } },
          },
        },
        performanceRecords: true,
        projectSubmissions: {
          include: { project: true, review: true },
        },
      },
    });

    if (!student) throw new NotFoundException(`Student with ID ${id} not found`);
    return student;
  }

  async findByUserId(userId: string) {
    const student = await this.prisma.student.findUnique({
      where: { userId },
      include: {
        user: {select:{id:true,name:true,email:true,phone:true,avatarUrl:true}},
        school: true,
        primaryTutor: {
          include: {
            user: { select: { id: true, name: true, email: true } },
          },
        },
      },
    });

    if (!student) throw new NotFoundException(`Student not found for user ${userId}`);
    return student;
  }

  async deletionCheck(id:string){return deletionCheck(this.prisma,'student',id);}
  async deleteUnused(id:string){return deleteUnused(this.prisma,'student',id);}
  async update(id:string,dto:UpdatePlatformStudentDto){
   if(Object.entries(dto).some(([key,value])=>value===null&&key!=='primaryTutorId'))throw new BadRequestException('Student fields cannot be null.');
   if(dto.name!==undefined){dto.name=dto.name.trim();if(!dto.name||dto.name.length>120)throw new BadRequestException('Enter a name of 1–120 characters.');}
   if(dto.admissionNumber!==undefined){dto.admissionNumber=dto.admissionNumber.trim().toUpperCase();if(!dto.admissionNumber||dto.admissionNumber.length>50)throw new BadRequestException('Enter an admission number of 1–50 characters.');}
   try{return await this.prisma.$transaction(async tx=>{
    const row=await tx.student.findUnique({where:{id},include:{school:true}});if(!row)throw new NotFoundException('Student not found.');
    const grade=dto.grade??row.grade;if(dto.grade&&!row.school.gradesOffered.includes(grade))throw new BadRequestException('Choose a grade offered by this school.');
    let tutorId=dto.primaryTutorId===undefined?row.primaryTutorId:dto.primaryTutorId||null;
    if(tutorId){const assigned=await tx.tutorSchoolAssignment.findFirst({where:{tutorId,schoolId:row.schoolId,status:'ACTIVE',grades:{has:grade},tutor:{status:'ACTIVE',user:{isActive:true}}}});if(!assigned){if(dto.primaryTutorId)throw new BadRequestException('Choose an active tutor assigned to this school and grade.');if(dto.grade)tutorId=null;}}
    const saved=await tx.student.update({where:{id},data:{...dto,primaryTutorId:tutorId},include:{user:{select:{id:true,name:true,email:true,phone:true,avatarUrl:true}},school:true}});
    if(dto.name&&row.userId){await tx.user.update({where:{id:row.userId},data:{name:dto.name}});if(saved.user)saved.user.name=dto.name;}
    return saved;
   },{isolationLevel:'Serializable'});}catch(e){if((e as any).code==='P2002')throw new ConflictException('This admission number is already used in the school.');if((e as any).code==='P2034')throw new ConflictException('Student details changed. Refresh and try again.');throw e;}
  }

  async getPerformance(studentId: string) {
    return this.prisma.performanceRecord.findMany({
      where: { studentId },
      orderBy: { createdAt: 'desc' },
    });
  }

  async getSubmissions(studentId: string) {
    return this.prisma.projectSubmission.findMany({
      where: { studentId },
      include: {
        project: true,
        review: {
          include: { criteriaScores: true, inlineComments: true },
        },
      },
      orderBy: { submissionDate: 'desc' },
    });
  }
}
