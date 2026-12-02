import {IsEnum,IsInt,IsOptional,IsString,IsUUID,Max,MaxLength,Min} from 'class-validator';import {Type,Transform} from 'class-transformer';import {EnrollmentStatus,GradeLevel} from '@prisma/client';
export class PerformanceQueryDto {
 @Type(()=>Number) @IsInt() @Min(1) @Max(1000000) page:number=1;
 @Type(()=>Number) @IsInt() @Min(1) @Max(100) pageSize:number=20;
 @IsOptional() @IsUUID() schoolId?:string;
 @IsOptional() @IsEnum(GradeLevel) grade?:GradeLevel;
 @IsOptional() @IsEnum(EnrollmentStatus) enrollmentStatus?:EnrollmentStatus;
 @IsOptional() @Transform(({value})=>typeof value==='string'?value.trim():value) @IsString() @MaxLength(120) search?:string;
}
