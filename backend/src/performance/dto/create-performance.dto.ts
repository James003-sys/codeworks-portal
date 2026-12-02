import { IsEnum, IsNotEmpty, IsNumber, IsOptional, IsString, Max, Min } from 'class-validator';
import { GradeLevel } from '@prisma/client';

export class CreatePerformanceDto {
  @IsString()
  @IsNotEmpty()
  studentId: string;

  @IsString()
  @IsNotEmpty()
  schoolId: string;

  @IsEnum(GradeLevel)
  grade: GradeLevel;

  @IsString()
  @IsNotEmpty()
  period: string;

  @IsNumber()
  @Min(0)
  @Max(100)
  codingProficiency: number;

  @IsNumber()
  @Min(0)
  @Max(100)
  problemSolvingScore: number;

  @IsNumber()
  @Min(0)
  @Max(100)
  collaborationScore: number;

  @IsNumber()
  @Min(0)
  @Max(100)
  codeQualityScore: number;

  @IsNumber()
  @Min(0)
  @Max(100)
  attendanceRate: number;

  @IsOptional()
  @IsString()
  tutorFeedback?: string;
}
