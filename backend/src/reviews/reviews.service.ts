import {Injectable} from '@nestjs/common';import {ProjectsService,ProjectViewer} from '../projects/projects.service';import {CreateReviewDto} from './dto/create-review.dto';import {SubmissionQueryDto} from '../projects/dto/project.dto';
@Injectable()
export class ReviewsService {
 constructor(private readonly projects:ProjectsService){}
 create(user:ProjectViewer,dto:CreateReviewDto){return this.projects.reviewSubmission(user,dto);}
 findAll(user:ProjectViewer,q:SubmissionQueryDto){return this.projects.findAllReviews(user,q);}
 findById(user:ProjectViewer,id:string){return this.projects.findReviewById(user,id);}
}
