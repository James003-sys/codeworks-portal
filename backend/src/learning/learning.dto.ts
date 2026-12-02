import {Matches,ArrayMaxSize,ArrayMinSize,IsArray,IsBoolean,IsDateString,IsEnum,IsInt,IsNotEmpty,IsOptional,IsString,IsUUID,MaxLength,Max,Min} from 'class-validator';
import {Transform,Type} from 'class-transformer';
import {GradeLevel} from '@prisma/client';
const trim=({value}:{value:unknown})=>typeof value==='string'?value.trim():value;
export class DraftDto {
 @Transform(trim) @IsString() @IsNotEmpty() @MaxLength(120) title:string;
 @IsString() @MaxLength(100000) html:string;
 @IsString() @MaxLength(100000) css:string;
 @IsString() @MaxLength(100000) js:string;
}
export class QuizDto {
 @Transform(trim) @IsString() @IsNotEmpty() @MaxLength(160) title:string;
 @Transform(trim) @IsString() @IsNotEmpty() @MaxLength(160) topic:string;
 @IsUUID() schoolId:string;
 @IsEnum(GradeLevel) grade:GradeLevel;
 @IsOptional() @IsDateString() dueAt?:string;
 @IsArray() @ArrayMinSize(1) @ArrayMaxSize(30) @Type(()=>Object) questions:unknown[];
}
export class QuizStatusDto {
 @IsOptional() @IsBoolean() published?:boolean;
 @IsOptional() @IsBoolean() closed?:boolean;
}
export class AnswersDto {
 @IsArray() @ArrayMinSize(1) @ArrayMaxSize(30) @IsInt({each:true}) @Min(0,{each:true}) @Max(5,{each:true}) answers:number[];
}
export class LearningQuery {
 @IsOptional() @Matches(/^(available|completed|closed)$/) view?:string;
 @Type(()=>Number) @IsInt() @Min(1) @Max(100000) page:number=1;
 @Type(()=>Number) @IsInt() @Min(1) @Max(50) pageSize:number=12;
}
