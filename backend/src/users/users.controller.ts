import {CreateSchoolAdminDto} from '../school-admin/create-school-admin.dto';
import {Body,Controller,Get,Param,ParseUUIDPipe,Patch,Post,Query,UseGuards} from '@nestjs/common';import {Role} from '@prisma/client';import {UsersService,AccountActor} from './users.service';import {UpdateUserDto,ChangeEmailDto,ChangePasswordDto,CurrentPasswordDto,AccountStatusDto,AccountsQueryDto} from './dto/update-user.dto';import {JwtAuthGuard} from '../auth/guards/jwt-auth.guard';import {RolesGuard} from '../auth/guards/roles.guard';import {Roles} from '../auth/decorators/roles.decorator';import {CurrentUser} from '../auth/decorators/current-user.decorator';
@Controller('users') @UseGuards(JwtAuthGuard,RolesGuard) @Roles(Role.ADMIN)
export class UsersController {
 constructor(private readonly service:UsersService){}
 @Post('school-admins') createSchoolAdmin(@CurrentUser() actor:AccountActor,@Body() dto:CreateSchoolAdminDto){return this.service.createSchoolAdmin(actor,dto);}
 @Get() list(@CurrentUser() actor:AccountActor,@Query() q:AccountsQueryDto){return this.service.findAll(actor,q);}
 @Get('me') @Roles(Role.ADMIN,Role.TUTOR,Role.STUDENT,Role.SCHOOL_ADMIN) mine(@CurrentUser() actor:AccountActor){return this.service.mine(actor);}
 @Patch('me') @Roles(Role.ADMIN,Role.TUTOR,Role.STUDENT,Role.SCHOOL_ADMIN) profile(@CurrentUser() actor:AccountActor,@Body() dto:UpdateUserDto){return this.service.profile(actor,dto);}
 @Patch('me/email') @Roles(Role.ADMIN,Role.TUTOR,Role.STUDENT,Role.SCHOOL_ADMIN) email(@CurrentUser() actor:AccountActor,@Body() dto:ChangeEmailDto){return this.service.email(actor,dto);}
 @Post('me/password') @Roles(Role.ADMIN,Role.TUTOR,Role.STUDENT,Role.SCHOOL_ADMIN) password(@CurrentUser() actor:AccountActor,@Body() dto:ChangePasswordDto){return this.service.password(actor,dto);}
 @Post('me/sign-out-all') @Roles(Role.ADMIN,Role.TUTOR,Role.STUDENT,Role.SCHOOL_ADMIN) signOut(@CurrentUser() actor:AccountActor,@Body() dto:CurrentPasswordDto){return this.service.signOutAll(actor,dto.currentPassword);}
 @Patch(':id/status') status(@CurrentUser() actor:AccountActor,@Param('id',ParseUUIDPipe) id:string,@Body() dto:AccountStatusDto){return this.service.status(actor,id,dto.isActive,dto.currentPassword);}
 @Post(':id/reset-password') reset(@CurrentUser() actor:AccountActor,@Param('id',ParseUUIDPipe) id:string,@Body() dto:CurrentPasswordDto){return this.service.reset(actor,id,dto.currentPassword);}
}
