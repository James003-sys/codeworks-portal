import {Body,Controller,Get,Param,ParseUUIDPipe,Patch,Post,Query,UseGuards} from '@nestjs/common';
import {Role} from '@prisma/client';
import {ReportsService,ReportViewer} from './reports.service';
import {AttendanceQueryDto,CreateReportDto,PageQueryDto,ReportQueryDto,ReviewReportDto} from './dto/create-report.dto';
import {JwtAuthGuard} from '../auth/guards/jwt-auth.guard';
import {RolesGuard} from '../auth/guards/roles.guard';
import {Roles} from '../auth/decorators/roles.decorator';
import {CurrentUser} from '../auth/decorators/current-user.decorator';
@Controller('reports')
@UseGuards(JwtAuthGuard,RolesGuard)
@Roles(Role.ADMIN,Role.TUTOR,Role.SCHOOL_ADMIN)
export class ReportsController {
 constructor(private readonly service:ReportsService){}
 @Post() @Roles(Role.TUTOR)
 create(@CurrentUser() user:ReportViewer,@Body() dto:CreateReportDto){return this.service.create(user,dto);}
 @Get()
 list(@CurrentUser() user:ReportViewer,@Query() q:ReportQueryDto){return this.service.findAll(user,q);}
 @Get('eligible-lessons') @Roles(Role.TUTOR)
 eligible(@CurrentUser() user:ReportViewer,@Query() q:PageQueryDto){return this.service.eligible(user,q);}
 @Get('lessons/:lessonId/roster') @Roles(Role.TUTOR)
 roster(@CurrentUser() user:ReportViewer,@Param('lessonId',ParseUUIDPipe) id:string){return this.service.lessonRoster(user,id);}
 @Get('attendance/me') @Roles(Role.STUDENT)
 attendance(@CurrentUser() user:ReportViewer,@Query() q:AttendanceQueryDto){return this.service.myAttendance(user,q);}
 @Get(':id')
 detail(@CurrentUser() user:ReportViewer,@Param('id',ParseUUIDPipe) id:string){return this.service.findById(user,id);}
 @Patch(':id') @Roles(Role.TUTOR)
 resubmit(@CurrentUser() user:ReportViewer,@Param('id',ParseUUIDPipe) id:string,@Body() dto:CreateReportDto){return this.service.update(user,id,dto);}
 @Patch(':id/approve') @Roles(Role.ADMIN)
 approve(@CurrentUser() user:ReportViewer,@Param('id',ParseUUIDPipe) id:string,@Body() dto:ReviewReportDto){return this.service.review(user,id,'approve',dto.notes);}
 @Patch(':id/request-revision') @Roles(Role.ADMIN)
 revise(@CurrentUser() user:ReportViewer,@Param('id',ParseUUIDPipe) id:string,@Body() dto:ReviewReportDto){return this.service.review(user,id,'revision',dto.notes);}
}
