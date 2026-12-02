import {Module,Controller,UseGuards,Get,Post,Patch,Delete,Body,Param,ParseUUIDPipe,Query} from '@nestjs/common';
import {Role} from '@prisma/client';
import {JwtAuthGuard} from '../auth/guards/jwt-auth.guard';
import {RolesGuard} from '../auth/guards/roles.guard';
import {Roles} from '../auth/decorators/roles.decorator';
import {CurrentUser} from '../auth/decorators/current-user.decorator';
import {LearningService,Viewer} from './learning.service';
import {DraftDto,QuizDto,QuizStatusDto,AnswersDto,LearningQuery} from './learning.dto';
@Controller('learning') @UseGuards(JwtAuthGuard,RolesGuard) @Roles(Role.STUDENT,Role.TUTOR)
class LearningController {
 constructor(private service:LearningService){}
 @Get('drafts') @Roles(Role.STUDENT) drafts(@CurrentUser() u:Viewer){return this.service.drafts(u);}
 @Post('drafts') @Roles(Role.STUDENT) createDraft(@CurrentUser() u:Viewer,@Body() d:DraftDto){return this.service.saveDraft(u,d);}
 @Patch('drafts/:id') @Roles(Role.STUDENT) saveDraft(@CurrentUser() u:Viewer,@Param('id',ParseUUIDPipe) id:string,@Body() d:DraftDto){return this.service.saveDraft(u,d,id);}
 @Delete('drafts/:id') @Roles(Role.STUDENT) deleteDraft(@CurrentUser() u:Viewer,@Param('id',ParseUUIDPipe) id:string){return this.service.deleteDraft(u,id);}
 @Get('results') @Roles(Role.STUDENT) results(@CurrentUser() u:Viewer){return this.service.results(u);}
 @Get('quizzes') quizzes(@CurrentUser() u:Viewer,@Query() q:LearningQuery){return this.service.quizzes(u,q);}
 @Post('quizzes') @Roles(Role.TUTOR) createQuiz(@CurrentUser() u:Viewer,@Body() d:QuizDto){return this.service.createQuiz(u,d);}
 @Get('quizzes/:id') quiz(@CurrentUser() u:Viewer,@Param('id',ParseUUIDPipe) id:string){return this.service.quiz(u,id);}
 @Patch('quizzes/:id') @Roles(Role.TUTOR) status(@CurrentUser() u:Viewer,@Param('id',ParseUUIDPipe) id:string,@Body() d:QuizStatusDto){return this.service.status(u,id,d);}
 @Post('quizzes/:id/attempts') @Roles(Role.STUDENT) submit(@CurrentUser() u:Viewer,@Param('id',ParseUUIDPipe) id:string,@Body() d:AnswersDto){return this.service.submit(u,id,d);}
}
@Module({controllers:[LearningController],providers:[LearningService]})
export class LearningModule {}
