import {IsArray,ArrayMaxSize,IsEnum,IsInt,IsNotEmpty,IsOptional,IsString,IsUUID,Matches,Max,MaxLength,Min} from 'class-validator';
import {Transform,Type} from 'class-transformer';
import {GradeLevel,LessonStatus} from '@prisma/client';
const trim=({value}:{value:unknown})=>typeof value==='string'?value.trim().replace(/\s+/g,' '):value;
export class CreateLessonDto {
 @IsOptional() @IsArray() @ArrayMaxSize(30) @IsString({each:true}) @IsNotEmpty({each:true}) @MaxLength(500,{each:true}) learningObjectives?:string[];
 @Transform(trim) @IsString() @IsNotEmpty() @MaxLength(160) title:string;
 @IsUUID() schoolId:string;
 @IsUUID() tutorId:string;
 @IsEnum(GradeLevel) grade:GradeLevel;
 @Matches(/^\d{4}-\d{2}-\d{2}$/) date:string;
 @Matches(/^([01]\d|2[0-3]):[0-5]\d$/) startTime:string;
 @Matches(/^([01]\d|2[0-3]):[0-5]\d$/) endTime:string;
 @Transform(trim) @IsString() @IsNotEmpty() @MaxLength(120) location:string;
 @Transform(trim) @IsString() @IsNotEmpty() @MaxLength(500) curriculumTopic:string;
 @IsOptional() @IsInt() @Min(0) @Max(100000) expectedStudentCount?:number;
 @IsOptional() @IsString() @MaxLength(3000) notes?:string;
 @IsOptional() @IsEnum(LessonStatus) status?:LessonStatus;
}
export class LessonQueryDto {
 @IsOptional() @Matches(/^(true|false)$/) followUp?:string;
 @IsOptional() @IsUUID() schoolId?:string;
 @IsOptional() @IsUUID() tutorId?:string;
 @IsOptional() @IsEnum(GradeLevel) grade?:GradeLevel;
 @IsOptional() @IsEnum(LessonStatus) status?:LessonStatus;
 @IsOptional() @Matches(/^\d{4}-\d{2}-\d{2}$/) startDate?:string;
 @IsOptional() @Matches(/^\d{4}-\d{2}-\d{2}$/) endDate?:string;
 @Type(()=>Number) @IsInt() @Min(1) @Max(1000000) page:number=1;
 @Type(()=>Number) @IsInt() @Min(1) @Max(100) pageSize:number=20;
}
