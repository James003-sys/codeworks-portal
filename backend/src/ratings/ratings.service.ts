import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { RatingSource } from '@prisma/client';
import { CreateRatingDto } from './dto/create-rating.dto';

@Injectable()
export class RatingsService {
  constructor(private prisma: PrismaService) {}

  async create(dto: CreateRatingDto) {
    const tutor = await this.prisma.tutor.findUnique({ where: { id: dto.tutorId } });
    if (!tutor) throw new NotFoundException(`Tutor with ID ${dto.tutorId} not found`);

    const rating = await this.prisma.tutorRating.create({
      data: dto,
      include: {
        tutor: { include: { user: { select: { id: true, name: true } } } },
        school: { select: { id: true, name: true } },
      },
    });

    const agg = await this.prisma.tutorRating.aggregate({
      where: { tutorId: dto.tutorId },
      _avg: { ratingScore: true },
    });

    if (agg._avg.ratingScore !== null) {
      await this.prisma.tutor.update({
        where: { id: dto.tutorId },
        data: { rating: Math.round(agg._avg.ratingScore * 10) / 10 },
      });
    }

    return rating;
  }

  async findAll(filters?: { tutorId?: string; schoolId?: string; source?: RatingSource }) {
    return this.prisma.tutorRating.findMany({
      where: {
        tutorId: filters?.tutorId,
        schoolId: filters?.schoolId,
        source: filters?.source,
      },
      include: {
        tutor: { include: { user: { select: { id: true, name: true } } } },
        school: { select: { id: true, name: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findByTutorId(tutorId: string) {
    return this.prisma.tutorRating.findMany({
      where: { tutorId },
      include: {
        school: { select: { id: true, name: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }
}
