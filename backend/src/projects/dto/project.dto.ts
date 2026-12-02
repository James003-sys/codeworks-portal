import {ArrayMaxSize,ArrayMinSize,IsArray,IsBoolean,IsEnum,IsInt,IsNotEmpty,IsOptional,IsString,IsUUID,Matches,Max,MaxLength,Min} from 'class-validator';
import {Transform,Type} from 'class-transformer';
import {GradeLevel,SubmissionStatus} from '@prisma/client';
const trim=({value}:{value:unknown})=>typeof value==='string'?value.trim():value;
export class CreateProjectDto {
 @IsOptional() @IsBoolean() isHomework?:boolean;
 @Transform(trim) @IsString() @IsNotEmpty() @MaxLength(160) title:string;
 @IsUUID() schoolId:string;
 @IsUUID() reviewTutorId:string;
 @IsEnum(GradeLevel) grade:GradeLevel;
 @Transform(trim) @IsString() @IsNotEmpty() @MaxLength(200) course:string;
 @Transform(trim) @IsString() @IsNotEmpty() @MaxLength(5000) description:string;
 @IsArray() @ArrayMinSize(1) @ArrayMaxSize(50) @IsString({each:true}) @IsNotEmpty({each:true}) @MaxLength(1000,{each:true}) instructions:string[];
 @Matches(/^\d{4}-\d{2}-\d{2}$/) dueDate:string;
 @IsOptional() @Matches(/^([01]\d|2[0-3]):[0-5]\d$/) dueTime?:string;
 @IsOptional() @IsString() @MaxLength(100000) starterCode?:string;
}
export class UpdateProjectDto {
 @IsOptional() @IsBoolean() archived?:boolean;
 @IsOptional() @IsUUID() reviewTutorId?:string;
 @IsOptional() @Matches(/^\d{4}-\d{2}-\d{2}$/) dueDate?:string;
 @IsOptional() @Matches(/^([01]\d|2[0-3]):[0-5]\d$/) dueTime?:string;
}
export class CreateSubmissionDto {
 @IsUUID() projectId:string;
 @IsOptional() @IsString() @MaxLength(100000) codeContent?:string;
 @IsOptional() @IsString() @MaxLength(2000) liveDemoUrl?:string;
 @IsOptional() @IsString() @MaxLength(3000) notes?:string;
}
export class ProjectQueryDto {
 @IsOptional() @Matches(/^(todo|awaiting|corrections|completed)$/) studentView?:string;
 @IsOptional() @Matches(/^(true|false)$/) homework?:string;
 @Type(()=>Number) @IsInt() @Min(1) @Max(1000000) page:number=1;
 @Type(()=>Number) @IsInt() @Min(1) @Max(100) pageSize:number=10;
 @IsOptional() @IsUUID() schoolId?:string;
 @IsOptional() @IsEnum(GradeLevel) grade?:GradeLevel;
 @IsOptional() @Matches(/^(true|false)$/) archived?:string;
}
export class SubmissionQueryDto {
 @IsOptional() @Matches(/^(true|false)$/) homework?:string;
 @Type(()=>Number) @IsInt() @Min(1) @Max(1000000) page:number=1;
 @Type(()=>Number) @IsInt() @Min(1) @Max(100) pageSize:number=10;
 @IsOptional() @IsUUID() projectId?:string;
 @IsOptional() @IsEnum(SubmissionStatus) status?:SubmissionStatus;
}
