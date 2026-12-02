import {LessonAccessService} from './lesson-access.service';
import {ArrayMaxSize,ArrayUnique,IsArray,IsUUID,Matches} from 'class-validator';
import {Transform} from 'class-transformer';
import {Equals} from 'class-validator';
import {Controller,Get,Post,Patch,Delete,Param,Body,Query,UseGuards,ParseUUIDPipe} from '@nestjs/common';
import {LessonsService,LessonViewer} from './lessons.service';
import {CreateLessonDto,LessonQueryDto} from './dto/create-lesson.dto';
import {UpdateLessonDto} from './dto/update-lesson.dto';
import {Role} from '@prisma/client';
import {JwtAuthGuard} from '../auth/guards/jwt-auth.guard';
import {RolesGuard} from '../auth/guards/roles.guard';
import {Roles} from '../auth/decorators/roles.decorator';
import {CurrentUser} from '../auth/decorators/current-user.decorator';
class JoinLessonDto {@Transform(({value})=>typeof value==='string'?value.replace(/[\s-]/g,'').toUpperCase():value) @Matches(/^[A-HJ-NP-Z2-9]{8}$/) code:string;}
class LessonActivitiesDto {@IsArray() @ArrayMaxSize(20) @ArrayUnique() @IsUUID(undefined,{each:true}) projectIds:string[];@IsArray() @ArrayMaxSize(20) @ArrayUnique() @IsUUID(undefined,{each:true}) quizIds:string[];}
class ConfirmSessionDto {@Equals(true) confirm:boolean;}
@Controller('lessons')
@UseGuards(JwtAuthGuard,RolesGuard)
@Roles(Role.ADMIN,Role.TUTOR,Role.STUDENT,Role.SCHOOL_ADMIN)
export class LessonsController {
 constructor(private readonly lessonsService:LessonsService,private readonly access:LessonAccessService){}
 @Post() @Roles(Role.ADMIN)
 create(@Body() dto:CreateLessonDto){return this.lessonsService.create(dto);}
 @Get()
 findAll(@CurrentUser() user:LessonViewer,@Query() query:LessonQueryDto){return this.lessonsService.findAll(user,query);}
 @Get('student/live') @Roles(Role.STUDENT) live(@CurrentUser() u:LessonViewer){return this.access.live(u);}
 @Get(':id/student-session') @Roles(Role.STUDENT) studentLesson(@CurrentUser() u:LessonViewer,@Param('id',ParseUUIDPipe) id:string){return this.access.lesson(u,id);}
 @Post(':id/join') @Roles(Role.STUDENT) join(@CurrentUser() u:LessonViewer,@Param('id',ParseUUIDPipe) id:string,@Body() d:JoinLessonDto){return this.access.join(u,id,d.code);}
 @Get(':id/access-code') @Roles(Role.TUTOR) accessCode(@CurrentUser() u:LessonViewer,@Param('id',ParseUUIDPipe) id:string){return this.access.code(u,id);}
 @Post(':id/access-code/rotate') @Roles(Role.TUTOR) rotate(@CurrentUser() u:LessonViewer,@Param('id',ParseUUIDPipe) id:string,@Body() d:ConfirmSessionDto){return this.access.code(u,id,true);}
 @Get(':id/joined') @Roles(Role.TUTOR) joined(@CurrentUser() u:LessonViewer,@Param('id',ParseUUIDPipe) id:string){return this.access.members(u,id);}
 @Patch(':id/activities') @Roles(Role.TUTOR) activities(@CurrentUser() u:LessonViewer,@Param('id',ParseUUIDPipe) id:string,@Body() d:LessonActivitiesDto){return this.access.activities(u,id,d.projectIds,d.quizIds);}
 @Get('session/next') @Roles(Role.TUTOR)
 next(@CurrentUser() user:LessonViewer){return this.lessonsService.nextSession(user);}
 @Get(':id/session') @Roles(Role.TUTOR)
 session(@CurrentUser() user:LessonViewer,@Param('id',ParseUUIDPipe) id:string){return this.lessonsService.workspace(user,id);}
 @Post(':id/start') @Roles(Role.TUTOR)
 start(@CurrentUser() user:LessonViewer,@Param('id',ParseUUIDPipe) id:string,@Body() dto:ConfirmSessionDto){return this.lessonsService.start(user,id);}
 @Post(':id/finish') @Roles(Role.TUTOR)
 finish(@CurrentUser() user:LessonViewer,@Param('id',ParseUUIDPipe) id:string,@Body() dto:ConfirmSessionDto){return this.lessonsService.finish(user,id);}
 @Get(':id')
 findById(@CurrentUser() user:LessonViewer,@Param('id',ParseUUIDPipe) id:string){return this.lessonsService.findById(user,id);}
 @Patch(':id') @Roles(Role.ADMIN)
 update(@Param('id',ParseUUIDPipe) id:string,@Body() dto:UpdateLessonDto){return this.lessonsService.update(id,dto);}
 @Delete(':id') @Roles(Role.ADMIN)
 delete(@Param('id',ParseUUIDPipe) id:string){return this.lessonsService.delete(id);}
}
