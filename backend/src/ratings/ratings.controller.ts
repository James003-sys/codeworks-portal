import {RolesGuard} from '../auth/guards/roles.guard';
import {Roles} from '../auth/decorators/roles.decorator';
import {Role} from '@prisma/client';
import { Controller, Get, Post, Param, Body, Query, UseGuards } from '@nestjs/common';
import { RatingsService } from './ratings.service';
import { CreateRatingDto } from './dto/create-rating.dto';
import { RatingSource } from '@prisma/client';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('ratings')
@UseGuards(JwtAuthGuard,RolesGuard)
@Roles(Role.ADMIN,Role.TUTOR,Role.STUDENT,Role.PARENT)
export class RatingsController {
  constructor(private ratingsService: RatingsService) {}

  @Post()
  create(@Body() dto: CreateRatingDto) {
    return this.ratingsService.create(dto);
  }

  @Get()
  findAll(
    @Query('tutorId') tutorId?: string,
    @Query('schoolId') schoolId?: string,
    @Query('source') source?: RatingSource,
  ) {
    return this.ratingsService.findAll({ tutorId, schoolId, source });
  }

  @Get('tutor/:tutorId')
  findByTutorId(@Param('tutorId') tutorId: string) {
    return this.ratingsService.findByTutorId(tutorId);
  }
}
