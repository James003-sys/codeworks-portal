import {
  IsArray,
  IsEmail,
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
} from 'class-validator';
import { GradeLevel, SchoolStatus } from '@prisma/client';

export class CreateSchoolDto {
  @IsNotEmpty()
  @IsString()
  name: string;

  @IsNotEmpty()
  @IsString()
  code: string;

  @IsNotEmpty()
  @IsString()
  address: string;

  @IsNotEmpty()
  @IsString()
  contactPerson: string;

  @IsNotEmpty()
  @IsEmail()
  contactEmail: string;

  @IsNotEmpty()
  @IsString()
  contactPhone: string;

  @IsArray()
  @IsEnum(GradeLevel, { each: true })
  gradesOffered: GradeLevel[];

  @IsOptional()
  @IsEnum(SchoolStatus)
  activeStatus?: SchoolStatus;
}
