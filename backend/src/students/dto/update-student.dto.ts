import { IsEnum, IsOptional, IsString } from 'class-validator';
import { GradeLevel, EnrollmentStatus } from '@prisma/client';

export class UpdateStudentDto {
  @IsOptional()
  @IsEnum(GradeLevel)
  grade?: GradeLevel;

  @IsOptional()
  @IsString()
  guardianName?: string;

  @IsOptional()
  @IsString()
  guardianEmail?: string;

  @IsOptional()
  @IsString()
  guardianPhone?: string;

  @IsOptional()
  @IsEnum(EnrollmentStatus)
  enrollmentStatus?: EnrollmentStatus;

  @IsOptional()
  @IsString()
  currentCourse?: string;

  @IsOptional()
  @IsString()
  primaryTutorId?: string;
}


export class UpdatePlatformStudentDto extends UpdateStudentDto {
 @IsOptional() @IsString() name?:string;
 @IsOptional() @IsString() admissionNumber?:string;
}
