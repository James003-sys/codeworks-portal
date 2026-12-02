import {deletionCheck,deleteUnused} from '../common/record-deletion';
import * as bcrypt from 'bcrypt';
import { CreateTutorDto } from './dto/create-tutor.dto';
import { Injectable, NotFoundException, BadRequestException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { TutorStatus } from '@prisma/client';
import { UpdateTutorDto } from './dto/update-tutor.dto';
import { AssignSchoolDto } from './dto/assign-school.dto';

@Injectable()
export class TutorsService {
  constructor(private prisma: PrismaService) {}

  async create(dto: CreateTutorDto) {
    if (Buffer.byteLength(dto.password, 'utf8') > 72) throw new BadRequestException('Password must be at most 72 bytes.');
    const specialties = [...new Set(dto.specialties.map(x=>x.trim()).filter(Boolean))];
    if (!specialties.length) throw new BadRequestException('At least one specialty is required.');
    if (!dto.schoolId && dto.grades?.length) throw new BadRequestException('Choose a school before selecting grades.');
    const password = await bcrypt.hash(dto.password, 10);
    try {
      const tutor = await this.prisma.$transaction(async tx => {
        if (dto.schoolId) {
          const school = await tx.school.findUnique({where:{id:dto.schoolId}});
          if (!school) throw new NotFoundException('School not found.');
          if (school.activeStatus !== 'ACTIVE') throw new BadRequestException('Choose an active school.');
          if (!dto.grades?.length || dto.grades.some(g=>!school.gradesOffered.includes(g))) throw new BadRequestException('Select at least one grade offered by this school.');
        }
        return tx.tutor.create({data:{
          user:{create:{name:dto.name,email:dto.email,password,role:'TUTOR',phone:dto.phone?.trim()}},
          bio:dto.bio?.trim(), specialties,
          schoolAssignments:dto.schoolId?{create:{schoolId:dto.schoolId,grades:dto.grades!,subjectFocus:specialties}}:undefined,
        }});
      });
      return this.findById(tutor.id);
    } catch(error) {
      if ((error as {code?:string}).code === 'P2002') throw new ConflictException('An account with this email already exists.');
      throw error;
    }
  }

  async findMine(userId: string) {
    const tutor = await this.prisma.tutor.findUnique({where:{userId}, select:{id:true}});
    if (!tutor) throw new NotFoundException('Tutor profile not found.');
    return this.findById(tutor.id);
  }

  async findAll(status?: TutorStatus) {
    return this.prisma.tutor.findMany({
      where: status ? { status } : undefined,
      include: {
        user: {
          select: { id: true, name: true, email: true, phone: true, avatarUrl: true, isActive: true },
        },
        schoolAssignments: {
          include: { school: true },
        },
      },
    });
  }

  async findById(id: string) {
    const tutor = await this.prisma.tutor.findUnique({
      where: { id },
      include: {
        user: {
          select: { id: true, name: true, email: true, phone: true, avatarUrl: true, isActive: true },
        },
        schoolAssignments: {
          include: { school: true },
        },
        lessonSchedules: {
          include: { school: true },
        },
        codeReviews: true,
        tutorRatings: true,
      },
    });

    if (!tutor) throw new NotFoundException(`Tutor with ID ${id} not found`);
    return tutor;
  }

  async findByUserId(userId: string) {
    const tutor = await this.prisma.tutor.findUnique({
      where: { userId },
      include: {
        user: {select:{id:true,name:true,email:true,phone:true,avatarUrl:true}},
        schoolAssignments: { include: { school: true } },
      },
    });

    if (!tutor) throw new NotFoundException(`Tutor not found for user ${userId}`);
    return tutor;
  }

  async update(id: string, dto: UpdateTutorDto) {
    await this.findById(id);
    return this.prisma.tutor.update({
      where: { id },
      data: dto,
      include: {
        user: {
          select: { id: true, name: true, email: true, phone: true, avatarUrl: true, isActive: true },
        },
      },
    });
  }

  async assignToSchool(tutorId: string, dto: AssignSchoolDto) {
    const tutor=await this.findById(tutorId);
    if(!tutor.user.isActive||tutor.status!=='ACTIVE')throw new BadRequestException('Choose an active tutor account.');
    const school = await this.prisma.school.findUnique({where:{id:dto.schoolId}});
    if (!school) throw new NotFoundException('School not found.');
    if (school.activeStatus !== 'ACTIVE') throw new BadRequestException('Choose an active school.');
    if (!dto.grades.length || dto.grades.some(g=>!school.gradesOffered.includes(g))) throw new BadRequestException('Select at least one grade offered by this school.');
    if (!dto.subjectFocus.length || dto.subjectFocus.some(s=>!s.trim())) throw new BadRequestException('At least one subject is required.');
    return this.prisma.tutorSchoolAssignment.upsert({
      where: {
        tutorId_schoolId: { tutorId, schoolId: dto.schoolId },
      },
      create: {
        tutorId,
        schoolId: dto.schoolId,
        grades: dto.grades,
        subjectFocus: dto.subjectFocus,
      },
      update: {
        grades: dto.grades,
        subjectFocus: dto.subjectFocus,
        status: 'ACTIVE',
      },
      include: { school: true },
    });
  }

  async removeFromSchool(tutorId: string, schoolId: string) {
    return this.prisma.tutorSchoolAssignment.delete({
      where: {
        tutorId_schoolId: { tutorId, schoolId },
      },
    });
  }

  async deletionCheck(id:string){return deletionCheck(this.prisma,'tutor',id);}
  async deleteUnused(id:string){return deleteUnused(this.prisma,'tutor',id);}
  async getAssignments(tutorId: string) {
    return this.prisma.tutorSchoolAssignment.findMany({
      where: { tutorId },
      include: { school: true },
    });
  }
}
