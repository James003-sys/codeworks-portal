import {Controller,Get,Param,ParseUUIDPipe,Query,UseGuards} from '@nestjs/common';import {Role} from '@prisma/client';import {PerformanceService,PerformanceViewer} from './performance.service';import {PerformanceQueryDto} from './dto/performance-query.dto';import {JwtAuthGuard} from '../auth/guards/jwt-auth.guard';import {RolesGuard} from '../auth/guards/roles.guard';import {Roles} from '../auth/decorators/roles.decorator';import {CurrentUser} from '../auth/decorators/current-user.decorator';
@Controller('performance') @UseGuards(JwtAuthGuard,RolesGuard) @Roles(Role.ADMIN,Role.TUTOR,Role.SCHOOL_ADMIN)
export class PerformanceController {
 constructor(private readonly service:PerformanceService){}
 @Get()
 list(@CurrentUser() user:PerformanceViewer,@Query() q:PerformanceQueryDto){return this.service.list(user,q);}
 @Get('me') @Roles(Role.STUDENT)
 mine(@CurrentUser() user:PerformanceViewer){return this.service.mine(user);}
 @Get('students/:id') @Roles(Role.ADMIN,Role.TUTOR,Role.STUDENT,Role.SCHOOL_ADMIN)
 detail(@CurrentUser() user:PerformanceViewer,@Param('id',ParseUUIDPipe) id:string){return this.service.detail(user,id);}
}
