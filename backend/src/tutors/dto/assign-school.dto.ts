import { IsArray, IsEnum, IsNotEmpty, IsOptional, IsString } from 'class-validator';
import { GradeLevel } from '@prisma/client';

export class AssignSchoolDto {
  @IsString()
  @IsNotEmpty()
  schoolId: string;

  @IsArray()
  @IsEnum(GradeLevel, { each: true })
  grades: GradeLevel[];

  @IsArray()
  @IsString({ each: true })
  subjectFocus: string[];
}
