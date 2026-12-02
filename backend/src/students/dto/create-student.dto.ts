import {IsEmail,IsEnum,IsNotEmpty,IsObject,IsOptional,IsString,IsUUID,MaxLength,MinLength} from 'class-validator';
import {GradeLevel,Gender} from '@prisma/client';
export class CreateStudentDto {
  @IsString() @IsNotEmpty() @MaxLength(120) name: string;
  @IsString() @IsNotEmpty() @MaxLength(50) admissionNumber: string;
  @IsOptional() @IsString() @MaxLength(80) username?: string;
  @IsOptional() @IsEmail() email?: string;
  @IsOptional() @IsString() @MinLength(10) @MaxLength(72) password?: string;
  @IsUUID() schoolId: string;
  @IsEnum(GradeLevel) grade: GradeLevel;
  @IsOptional() @IsEnum(Gender) gender?: Gender;
  @IsOptional() @IsUUID() primaryTutorId?: string;
  @IsOptional() @IsString() @MaxLength(120) guardianName?: string;
  @IsOptional() @IsEmail() guardianEmail?: string;
  @IsOptional() @IsString() @MaxLength(40) guardianPhone?: string;
}
export class PreviewStudentImportDto {
  @IsUUID() uploadId: string;
  @IsUUID() schoolId: string;
  @IsOptional() @IsEnum(GradeLevel) defaultGrade?: GradeLevel;
  @IsOptional() @IsUUID() primaryTutorId?: string;
  @IsObject() mapping: Record<string,number>;
}
export class ConfirmStudentImportDto { @IsUUID() previewId: string; }
