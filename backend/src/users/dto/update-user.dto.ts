import {IsBoolean,IsEmail,IsEnum,IsInt,IsNotEmpty,IsOptional,IsString,Max,MaxLength,Min,MinLength,Matches} from 'class-validator';import {Transform,Type} from 'class-transformer';import {Role} from '@prisma/client';
export class UpdateUserDto {
 @Transform(({value})=>typeof value==='string'?value.trim():value) @IsString() @IsNotEmpty() @MaxLength(120) name:string;
 @IsOptional() @IsString() @MaxLength(40) phone?:string;
}
export class CurrentPasswordDto {@IsString() @IsNotEmpty() @MaxLength(200) currentPassword:string;}
export class ChangeEmailDto extends CurrentPasswordDto {
 @Transform(({value})=>typeof value==='string'?value.trim().toLowerCase():value) @IsEmail() email:string;
}
export class ChangePasswordDto extends CurrentPasswordDto {
 @IsString() @MinLength(10) @MaxLength(72) newPassword:string;
 @IsString() @MinLength(10) @MaxLength(72) confirmPassword:string;
}
export class AccountStatusDto extends CurrentPasswordDto {@Transform(({obj})=>obj.isActive) @IsBoolean() isActive:boolean;}
export class AccountsQueryDto {
 @Type(()=>Number) @IsInt() @Min(1) @Max(1000000) page:number=1;
 @Type(()=>Number) @IsInt() @Min(1) @Max(100) pageSize:number=20;
 @IsOptional() @IsEnum(Role) role?:Role;
 @IsOptional() @Matches(/^(true|false)$/) active?:string;
 @IsOptional() @Transform(({value})=>typeof value==='string'?value.trim():value) @IsString() @MaxLength(120) search?:string;
}
