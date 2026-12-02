import {IsArray,ArrayMaxSize,IsEnum,IsInt,IsNotEmpty,IsOptional,IsString,IsUUID,Matches,Max,MaxLength,Min} from 'class-validator';
import {Transform} from 'class-transformer';
import {GradeLevel,LessonStatus} from '@prisma/client';
const trim=({value}:{value:unknown})=>typeof value==='string'?value.trim().replace(/\s+/g,' '):value;
export class UpdateLessonDto {
 @IsOptional() @IsArray() @ArrayMaxSize(30) @IsString({each:true}) @IsNotEmpty({each:true}) @MaxLength(500,{each:true}) learningObjectives?:string[];
 @IsOptional() @Transform(trim) @IsString() @IsNotEmpty() @MaxLength(160) title?:string;
 @IsOptional() @IsUUID() schoolId?:string;
 @IsOptional() @IsUUID() tutorId?:string;
 @IsOptional() @IsEnum(GradeLevel) grade?:GradeLevel;
 @IsOptional() @Matches(/^\d{4}-\d{2}-\d{2}$/) date?:string;
 @IsOptional() @Matches(/^([01]\d|2[0-3]):[0-5]\d$/) startTime?:string;
 @IsOptional() @Matches(/^([01]\d|2[0-3]):[0-5]\d$/) endTime?:string;
 @IsOptional() @Transform(trim) @IsString() @IsNotEmpty() @MaxLength(120) location?:string;
 @IsOptional() @Transform(trim) @IsString() @IsNotEmpty() @MaxLength(500) curriculumTopic?:string;
 @IsOptional() @IsInt() @Min(0) @Max(100000) expectedStudentCount?:number;
 @IsOptional() @IsString() @MaxLength(3000) notes?:string;
 @IsOptional() @IsEnum(LessonStatus) status?:LessonStatus;
}
