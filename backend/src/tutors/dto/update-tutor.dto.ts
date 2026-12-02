import { IsArray, IsEnum, IsOptional, IsString } from 'class-validator';
import { TutorStatus } from '@prisma/client';

export class UpdateTutorDto {
  @IsOptional()
  @IsString()
  bio?: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  specialties?: string[];

  @IsOptional()
  @IsEnum(TutorStatus)
  status?: TutorStatus;
}
