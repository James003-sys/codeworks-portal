import {IsEmail,IsNotEmpty,IsString,IsUUID,MaxLength,MinLength} from 'class-validator';
import {Transform} from 'class-transformer';
const trim=({value}:{value:unknown})=>typeof value==='string'?value.trim():value;
export class CreateSchoolAdminDto {
 @Transform(trim) @IsString() @IsNotEmpty() @MaxLength(120) name:string;
 @Transform(({value})=>typeof value==='string'?value.trim().toLowerCase():value) @IsEmail() @MaxLength(254) email:string;
 @IsString() @MinLength(10) @MaxLength(72) password:string;
 @IsUUID() schoolId:string;
}
