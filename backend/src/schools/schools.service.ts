import { Injectable, NotFoundException, ConflictException, BadRequestException } from '@nestjs/common';
import { SchoolStatus,Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateSchoolDto } from './dto/create-school.dto';
import { UpdateSchoolDto } from './dto/update-school.dto';

@Injectable()
export class SchoolsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(data: CreateSchoolDto) {
    try { return await this.prisma.school.create({data}); }
    catch (error) {
      if ((error as {code?: string}).code === 'P2002') throw new ConflictException('A school with this code already exists.');
      throw error;
    }
  }

  async findAll(status?: SchoolStatus) {
    return this.prisma.school.findMany({
      where: status ? { activeStatus: status } : undefined,
      include: {
        _count: {
          select: { students:true,administrators:true,quizzes:true,classes:true,tutorAssignments:true,lessonSchedules:true,lessonReports:true,performanceRecords:true,tutorRatings:true,projectSubmissions:true,assignedProjects:true },
        },
        tutorAssignments: {
          where: { status: 'ACTIVE' },
          include: {
            tutor: {
              include: {
                user: {
                  select: {
                    id: true,
                    name: true,
                    email: true,
                    avatarUrl: true,
                  },
                },
              },
            },
          },
        },
      },
      orderBy: { name: 'asc' },
    });
  }

  async findById(id: string) {
    const school = await this.prisma.school.findUnique({
      where: { id },
      include: {
        students: {
          include: {
            user: {
              select: {
                id: true,
                name: true,
                email: true,
                avatarUrl: true,
              },
            },
          },
        },
        tutorAssignments: {
          include: {
            tutor: {
              include: {
                user: {
                  select: {
                    id: true,
                    name: true,
                    email: true,
                    avatarUrl: true,
                  },
                },
              },
            },
          },
        },
        lessonSchedules: true,
      },
    });

    if (!school) {
      throw new NotFoundException(`School with ID "${id}" not found`);
    }

    return school;
  }

  async update(id:string,data:UpdateSchoolDto){
    if(Object.values(data).some(v=>v===null))throw new BadRequestException('School fields cannot be null.');
    for(const key of ['name','code','address','contactPerson','contactPhone'] as const)if(data[key]!==undefined){const value=data[key]!.trim();if(!value)throw new BadRequestException(key+' is required.');data[key]=value;}
    if(data.contactEmail)data.contactEmail=data.contactEmail.trim().toLowerCase();
    if(data.gradesOffered){data.gradesOffered=[...new Set(data.gradesOffered)];if(!data.gradesOffered.length)throw new BadRequestException('Choose at least one grade.');}
    try{return await this.prisma.$transaction(async tx=>{
      const school=await tx.school.findUnique({where:{id}});if(!school)throw new NotFoundException('School not found.');
      if(data.gradesOffered){const removed=school.gradesOffered.filter(g=>!data.gradesOffered!.includes(g));if(removed.length){const used=await Promise.all([
        tx.student.count({where:{schoolId:id,enrollmentStatus:'ACTIVE',grade:{in:removed}}}),tx.tutorSchoolAssignment.count({where:{schoolId:id,status:'ACTIVE',grades:{hasSome:removed}}}),tx.lessonSchedule.count({where:{schoolId:id,grade:{in:removed},status:{in:['SCHEDULED','IN_PROGRESS']}}}),tx.project.count({where:{schoolId:id,grade:{in:removed},archived:false}}),tx.quiz.count({where:{schoolId:id,grade:{in:removed},published:true,closed:false}})
      ]);if(used.some(Boolean))throw new ConflictException('These grades are still used by students, tutor assignments, lessons, projects or quizzes. Resolve those records before removing the grades.');}}
      const updated=await tx.school.update({where:{id},data});
      if(data.activeStatus==='INACTIVE'&&school.activeStatus!=='INACTIVE')await tx.user.updateMany({where:{managedSchoolId:id,role:'SCHOOL_ADMIN'},data:{sessionVersion:{increment:1}}});
      return updated;
    },{isolationLevel:Prisma.TransactionIsolationLevel.Serializable});}catch(e){if((e as any).code==='P2002')throw new ConflictException('This school code is already in use.');if((e as any).code==='P2034')throw new ConflictException('School records changed. Refresh and try again.');throw e;}
  }
  async delete(id:string){
    try{return await this.prisma.$transaction(async tx=>{
      const school=await tx.school.findUnique({where:{id},include:{_count:{select:{administrators:true,quizzes:true,classes:true,tutorAssignments:true,students:true,lessonSchedules:true,lessonReports:true,performanceRecords:true,tutorRatings:true,projectSubmissions:true,assignedProjects:true}}}});
      if(!school)throw new NotFoundException('School not found.');
      if(Object.values(school._count).some(n=>n>0))throw new ConflictException('This school has linked records. Deactivate it instead; academic records cannot be deleted with a school.');
      await tx.school.delete({where:{id}});return {message:'Unused school deleted.'};
    },{isolationLevel:Prisma.TransactionIsolationLevel.Serializable});}catch(e){if(['P2003','P2034'].includes((e as any).code))throw new ConflictException('School records changed or are linked. Refresh and deactivate the school instead.');throw e;}
  }
}
