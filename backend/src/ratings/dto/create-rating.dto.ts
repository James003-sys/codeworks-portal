import { IsEnum, IsNotEmpty, IsNumber, IsString, Max, Min } from 'class-validator';
import { FeedbackCategory, RatingSource } from '@prisma/client';

export class CreateRatingDto {
  @IsString()
  @IsNotEmpty()
  tutorId: string;

  @IsString()
  @IsNotEmpty()
  schoolId: string;

  @IsNumber()
  @Min(1)
  @Max(5)
  ratingScore: number;

  @IsEnum(FeedbackCategory)
  feedbackCategory: FeedbackCategory;

  @IsString()
  @IsNotEmpty()
  comment: string;

  @IsEnum(RatingSource)
  source: RatingSource;
}
