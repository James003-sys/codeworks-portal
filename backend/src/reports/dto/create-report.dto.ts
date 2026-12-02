import {IsDateString,Matches,ArrayMaxSize,ArrayMinSize,ArrayUnique,IsArray,IsEnum,IsInt,IsNotEmpty,IsOptional,IsString,IsUUID,Max,MaxLength,Min,ValidateNested} from 'class-validator';
import {Transform,Type} from 'class-transformer';
import {AttendanceStatus,GradeLevel,ReportStatus} from '@prisma/client';
const trim=({value}:{value:unknown})=>typeof value==='string'?value.trim():value;
export class AttendanceItemDto {
 @IsUUID() studentId:string;
 @IsEnum(AttendanceStatus) status:AttendanceStatus;
 @IsOptional() @IsString() @MaxLength(500) notes?:string;
}
export class CreateReportDto {
 @IsUUID() lessonId:string;
 @Transform(trim) @IsString() @IsNotEmpty() @MaxLength(500) lessonTopic:string;
 @Transform(trim) @IsString() @IsNotEmpty() @MaxLength(5000) topicsCovered:string;
 @IsArray() @ArrayMinSize(1) @ArrayMaxSize(30) @IsString({each:true}) @IsNotEmpty({each:true}) @MaxLength(500,{each:true}) learningObjectives:string[];
 @IsArray() @ArrayMaxSize(5000) @ArrayUnique((item:AttendanceItemDto)=>item?.studentId) @ValidateNested({each:true}) @Type(()=>AttendanceItemDto) attendance:AttendanceItemDto[];
 @IsOptional() @IsString() @MaxLength(5000) generalNotes?:string;
 @IsOptional() @IsString() @MaxLength(3000) challenges?:string;
 @IsOptional() @IsString() @MaxLength(3000) nextSteps?:string;
}
export class PageQueryDto {
 @Type(()=>Number) @IsInt() @Min(1) @Max(1000000) page:number=1;
 @Type(()=>Number) @IsInt() @Min(1) @Max(100) pageSize:number=20;
}
export class ReportQueryDto extends PageQueryDto {
 @IsOptional() @IsDateString({strict:true}) @Matches(/^\d{4}-\d{2}-\d{2}$/) from?:string;
 @IsOptional() @IsDateString({strict:true}) @Matches(/^\d{4}-\d{2}-\d{2}$/) to?:string;
 @IsOptional() @IsEnum(ReportStatus) status?:ReportStatus;
 @IsOptional() @IsUUID() schoolId?:string;
 @IsOptional() @IsEnum(GradeLevel) grade?:GradeLevel;
}
export class ReviewReportDto {
 @IsOptional() @Transform(trim) @IsString() @MaxLength(3000) notes?:string;
}

export class AttendanceQueryDto extends PageQueryDto {
 @IsOptional() @IsEnum(AttendanceStatus) status?:AttendanceStatus;
 @IsOptional() @IsDateString({strict:true}) @Matches(/^\d{4}-\d{2}-\d{2}$/) from?:string;
 @IsOptional() @IsDateString({strict:true}) @Matches(/^\d{4}-\d{2}-\d{2}$/) to?:string;
}
