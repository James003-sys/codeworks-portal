import {ArrayMaxSize,IsArray,IsEnum,IsInt,IsNotEmpty,IsOptional,IsString,IsUUID,Max,MaxLength,Min} from 'class-validator';
import {Transform} from 'class-transformer';
import {ReviewStatus} from '@prisma/client';
export class CreateReviewDto {
 @IsUUID() submissionId:string;
 @IsEnum(ReviewStatus) status:ReviewStatus;
 @IsInt() @Min(0) @Max(100) totalScore:number;
 @Transform(({value})=>typeof value==='string'?value.trim():value) @IsString() @IsNotEmpty() @MaxLength(5000) generalComments:string;
 @IsOptional() @IsArray() @ArrayMaxSize(30) @IsString({each:true}) @MaxLength(1000,{each:true}) improvementSuggestions?:string[];
}
