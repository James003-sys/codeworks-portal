import {ArrayNotEmpty,ArrayUnique,IsArray,IsEmail,IsEnum,IsNotEmpty,IsOptional,IsString,IsUUID,MaxLength,MinLength} from 'class-validator';
import {Transform} from 'class-transformer';
import {GradeLevel} from '@prisma/client';
export class CreateTutorDto {
  @Transform(({value})=>typeof value==='string'?value.trim():value)
  @IsString() @IsNotEmpty() @MaxLength(120) name: string;
  @Transform(({value})=>typeof value==='string'?value.trim().toLowerCase():value)
  @IsEmail() email: string;
  @IsString() @MinLength(10) @MaxLength(72) password: string;
  @IsOptional() @IsString() @MaxLength(40) phone?: string;
  @IsOptional() @IsString() @MaxLength(2000) bio?: string;
  @IsArray() @ArrayNotEmpty() @ArrayUnique() @IsString({each:true}) @IsNotEmpty({each:true}) specialties: string[];
  @IsOptional() @IsUUID() schoolId?: string;
  @IsOptional() @IsArray() @ArrayUnique() @IsEnum(GradeLevel,{each:true}) grades?: GradeLevel[];
}
