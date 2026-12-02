import { CreateTutorDto } from './dto/create-tutor.dto';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { ForbiddenException } from '@nestjs/common';
import {
  Controller,
  Get,
  Patch,
  Post,
  Delete,
  Param,
  Body,
  Query,
  UseGuards,
} from '@nestjs/common';
import { TutorsService } from './tutors.service';
import { TutorStatus, Role } from '@prisma/client';
import { UpdateTutorDto } from './dto/update-tutor.dto';
import { AssignSchoolDto } from './dto/assign-school.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';

@Controller('tutors')
@UseGuards(JwtAuthGuard)
export class TutorsController {
  constructor(private tutorsService: TutorsService) {}

  @Post()
  @UseGuards(RolesGuard)
  @Roles(Role.ADMIN)
  create(@Body() dto: CreateTutorDto) { return this.tutorsService.create(dto); }

  @Get('me')
  @UseGuards(RolesGuard)
  @Roles(Role.TUTOR)
  findMine(@CurrentUser() user: {id:string}) { return this.tutorsService.findMine(user.id); }

  @Get()
  @UseGuards(RolesGuard)
  @Roles(Role.ADMIN)
  findAll(@Query('status') status?: TutorStatus) {
    return this.tutorsService.findAll(status);
  }

  @Get(':id')
  @UseGuards(RolesGuard)
  @Roles(Role.ADMIN)
  findById(@Param('id') id: string) {
    return this.tutorsService.findById(id);
  }

  @Patch(':id')
  @UseGuards(RolesGuard)
  @Roles(Role.ADMIN, Role.TUTOR)
  async update(@Param('id') id: string, @Body() dto: UpdateTutorDto, @CurrentUser() user: {id:string;role:Role}) {
    if (user.role !== Role.ADMIN) {
      const tutor = await this.tutorsService.findById(id);
      if (tutor.userId !== user.id) throw new ForbiddenException('You can only update your own tutor profile.');
    }
    return this.tutorsService.update(id, dto);
  }

  @Post(':id/assign-school')
  @UseGuards(RolesGuard)
  @Roles(Role.ADMIN)
  assignToSchool(@Param('id') id: string, @Body() dto: AssignSchoolDto) {
    return this.tutorsService.assignToSchool(id, dto);
  }

  @Delete(':id/schools/:schoolId')
  @UseGuards(RolesGuard)
  @Roles(Role.ADMIN)
  removeFromSchool(@Param('id') id: string, @Param('schoolId') schoolId: string) {
    return this.tutorsService.removeFromSchool(id, schoolId);
  }

  @Get(':id/deletion-check') @UseGuards(RolesGuard) @Roles(Role.ADMIN)
  deletionCheck(@Param('id') id:string){return this.tutorsService.deletionCheck(id);}
  @Delete(':id') @UseGuards(RolesGuard) @Roles(Role.ADMIN)
  deleteUnused(@Param('id') id:string){return this.tutorsService.deleteUnused(id);}

  @Get(':id/assignments')
  @UseGuards(RolesGuard)
  @Roles(Role.ADMIN)
  getAssignments(@Param('id') id: string) {
    return this.tutorsService.getAssignments(id);
  }
}
