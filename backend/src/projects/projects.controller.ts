import {Body,Controller,Get,Param,ParseUUIDPipe,Patch,Post,Query,UseGuards} from '@nestjs/common';
import {Role} from '@prisma/client';
import {ProjectsService,ProjectViewer} from './projects.service';
import {CreateProjectDto,UpdateProjectDto,CreateSubmissionDto,ProjectQueryDto,SubmissionQueryDto} from './dto/project.dto';
import {JwtAuthGuard} from '../auth/guards/jwt-auth.guard';import {RolesGuard} from '../auth/guards/roles.guard';import {Roles} from '../auth/decorators/roles.decorator';import {CurrentUser} from '../auth/decorators/current-user.decorator';
@Controller('projects') @UseGuards(JwtAuthGuard,RolesGuard) @Roles(Role.ADMIN,Role.TUTOR,Role.STUDENT,Role.SCHOOL_ADMIN)
export class ProjectsController {
 constructor(private readonly service:ProjectsService){}
 @Post() @Roles(Role.ADMIN,Role.TUTOR)
 create(@CurrentUser() user:ProjectViewer,@Body() dto:CreateProjectDto){return this.service.createProject(user,dto);}
 @Get()
 list(@CurrentUser() user:ProjectViewer,@Query() q:ProjectQueryDto){return this.service.findAllProjects(user,q);}
 @Get('submissions')
 submissions(@CurrentUser() user:ProjectViewer,@Query() q:SubmissionQueryDto){return this.service.findAllSubmissions(user,q);}
 @Get('submissions/:id')
 submission(@CurrentUser() user:ProjectViewer,@Param('id',ParseUUIDPipe) id:string){return this.service.findSubmissionById(user,id);}
 @Post('submissions') @Roles(Role.STUDENT)
 submit(@CurrentUser() user:ProjectViewer,@Body() dto:CreateSubmissionDto){return this.service.createSubmission(user,dto);}
 @Get(':id')
 detail(@CurrentUser() user:ProjectViewer,@Param('id',ParseUUIDPipe) id:string){return this.service.findProjectById(user,id);}
 @Patch(':id') @Roles(Role.ADMIN,Role.TUTOR)
 update(@CurrentUser() user:ProjectViewer,@Param('id',ParseUUIDPipe) id:string,@Body() dto:UpdateProjectDto){return this.service.updateProject(user,id,dto);}
}
