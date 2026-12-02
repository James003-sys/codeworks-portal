import {Body,Controller,Get,Param,ParseUUIDPipe,Post,Query,UseGuards} from '@nestjs/common';import {Role} from '@prisma/client';
import {ReviewsService} from './reviews.service';import {CreateReviewDto} from './dto/create-review.dto';import {ProjectViewer} from '../projects/projects.service';import {SubmissionQueryDto} from '../projects/dto/project.dto';
import {JwtAuthGuard} from '../auth/guards/jwt-auth.guard';import {RolesGuard} from '../auth/guards/roles.guard';import {Roles} from '../auth/decorators/roles.decorator';import {CurrentUser} from '../auth/decorators/current-user.decorator';
@Controller('reviews') @UseGuards(JwtAuthGuard,RolesGuard) @Roles(Role.ADMIN,Role.TUTOR,Role.STUDENT)
export class ReviewsController {
 constructor(private readonly service:ReviewsService){}
 @Post() @Roles(Role.TUTOR)
 create(@CurrentUser() user:ProjectViewer,@Body() dto:CreateReviewDto){return this.service.create(user,dto);}
 @Get()
 list(@CurrentUser() user:ProjectViewer,@Query() q:SubmissionQueryDto){return this.service.findAll(user,q);}
 @Get(':id')
 detail(@CurrentUser() user:ProjectViewer,@Param('id',ParseUUIDPipe) id:string){return this.service.findById(user,id);}
}
