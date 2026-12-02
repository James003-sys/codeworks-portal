import {schoolIdFor} from '../school-admin/school-scope';
import {BadRequestException,ConflictException,ForbiddenException,Injectable,NotFoundException} from '@nestjs/common';
import {Prisma,Role,SubmissionStatus,ReviewStatus} from '@prisma/client';
import {PrismaService} from '../prisma/prisma.service';
import {CreateProjectDto,UpdateProjectDto,CreateSubmissionDto,ProjectQueryDto,SubmissionQueryDto} from './dto/project.dto';
import {CreateReviewDto} from '../reviews/dto/create-review.dto';
export interface ProjectViewer{id:string;role:Role;managedSchoolId?:string|null;}
const projectRelations={school:{select:{id:true,name:true}},reviewTutor:{select:{id:true,userId:true,user:{select:{name:true}}}}} satisfies Prisma.ProjectInclude;
const submissionRelations={project:{include:projectRelations},student:{select:{id:true,name:true,username:true,admissionNumber:true}},school:{select:{name:true}},review:{include:{tutor:{select:{user:{select:{name:true}}}}}}} satisfies Prisma.ProjectSubmissionInclude;
@Injectable()
export class ProjectsService {
 constructor(private readonly prisma:PrismaService){}
 private async tx<T>(fn:(tx:Prisma.TransactionClient)=>Promise<T>):Promise<T>{for(let i=0;i<3;i++){try{return await this.prisma.$transaction(fn,{isolationLevel:Prisma.TransactionIsolationLevel.Serializable,timeout:20000,maxWait:10000});}catch(e){const c=(e as {code?:string}).code;if(c==='P2002')throw new ConflictException('This work was already submitted or reviewed. Refresh to see the latest attempt.');if(c!=='P2034')throw e;if(i===2)throw new ConflictException('The project changed while saving. Refresh and try again.');}}throw new ConflictException();}
 private deadline(date:string,time='23:59'){
  const day=new Date(date+'T00:00:00Z');if(!Number.isFinite(day.getTime())||day.toISOString().slice(0,10)!==date||Number(date.slice(0,4))<2000)throw new BadRequestException('Choose a valid deadline date.');return new Date(date+'T'+time+':00+03:00');
 }
 private async assignment(tx:Prisma.TransactionClient,schoolId:string,tutorId:string,grade:Prisma.ProjectGetPayload<{}>['grade']){
  const school=await tx.school.findUnique({where:{id:schoolId},select:{activeStatus:true,gradesOffered:true}});if(!school)throw new NotFoundException('School not found.');if(school.activeStatus!=='ACTIVE'||!school.gradesOffered.includes(grade))throw new BadRequestException('Choose an active school and one of its offered grades.');
  const assigned=await tx.tutorSchoolAssignment.findFirst({where:{schoolId,tutorId,status:'ACTIVE',tutor:{status:'ACTIVE',user:{isActive:true}},grades:{has:grade}},select:{id:true}});if(!assigned)throw new BadRequestException('The responsible tutor must be active and assigned to this school and grade.');
 }
 private async projectScope(user:ProjectViewer):Promise<Prisma.ProjectWhereInput>{
  if(user.role===Role.ADMIN)return {};if(user.role===Role.SCHOOL_ADMIN)return {schoolId:schoolIdFor(user)};
  if(user.role===Role.TUTOR)return {reviewTutor:{userId:user.id}};
  if(user.role===Role.STUDENT){const student=await this.prisma.student.findUnique({where:{userId:user.id},select:{id:true,schoolId:true,grade:true,enrollmentStatus:true}});if(!student)return {id:{in:[]}};return {OR:[...(student.enrollmentStatus==='ACTIVE'?[{schoolId:student.schoolId,grade:student.grade,OR:[{studentId:null},{studentId:student.id}]}]:[]),{submissions:{some:{studentId:student.id}}}]};}
  throw new ForbiddenException();
 }
 private submissionScope(user:ProjectViewer):Prisma.ProjectSubmissionWhereInput{
  if(user.role===Role.ADMIN)return {};if(user.role===Role.SCHOOL_ADMIN)return {schoolId:schoolIdFor(user)};if(user.role===Role.TUTOR)return {project:{reviewTutor:{userId:user.id}}};if(user.role===Role.STUDENT)return {student:{userId:user.id}};throw new ForbiddenException();
 }
 async createProject(user:ProjectViewer,dto:CreateProjectDto){
  return this.tx(async tx=>{
   if(user.role!==Role.ADMIN&&user.role!==Role.TUTOR)throw new ForbiddenException();
   if(user.role===Role.TUTOR){const me=await tx.tutor.findUnique({where:{userId:user.id},select:{id:true}});if(me?.id!==dto.reviewTutorId)throw new ForbiddenException('Tutors can create projects only for their own assigned classes.');}
   await this.assignment(tx,dto.schoolId,dto.reviewTutorId,dto.grade);
   const instructions=dto.instructions.map(s=>s.trim()).filter(Boolean);if(!instructions.length)throw new BadRequestException('Enter at least one project instruction.');
   const created=await tx.project.create({data:{isHomework:dto.isHomework??false,title:dto.title,description:dto.description,schoolId:dto.schoolId,reviewTutorId:dto.reviewTutorId,grade:dto.grade,course:dto.course,instructions,dueDate:this.deadline(dto.dueDate,dto.dueTime||undefined),starterCode:dto.starterCode?.trim()||null,createdById:user.id},include:projectRelations});
   const recipients=await tx.student.findMany({where:{schoolId:dto.schoolId,grade:dto.grade,enrollmentStatus:'ACTIVE',userId:{not:null}},select:{userId:true}});await tx.notification.createMany({data:recipients.map(s=>({targetUserId:s.userId!,title:dto.isHomework?'New home project':'New project',message:dto.title,type:'SYSTEM',actionUrl:dto.isHomework?'/student/home-projects':'/student/projects'}))});return created;
  });
 }
 async findAllProjects(user:ProjectViewer,q:ProjectQueryDto){
  if(q.studentView&&user.role!==Role.STUDENT)throw new ForbiddenException();
  const attempts=user.role===Role.STUDENT?await this.prisma.projectSubmission.findMany({where:{student:{userId:user.id}},select:{id:true,projectId:true,attempt:true,review:{select:{status:true,totalScore:true,maxScore:true}}},orderBy:{attempt:'desc'}}):[];
  const latest=new Map<string,(typeof attempts)[number]>();for(const a of attempts)if(!latest.has(a.projectId))latest.set(a.projectId,a);
  const viewWhere:Prisma.ProjectWhereInput=q.studentView==='todo'?{archived:false,submissions:{none:{student:{userId:user.id}}},school:{activeStatus:'ACTIVE'}, }:q.studentView?{id:{in:[...latest.values()].filter(a=>q.studentView==='awaiting'?!a.review:q.studentView==='corrections'?a.review?.status==='CHANGES_REQUESTED':a.review?.status==='APPROVED').map(a=>a.projectId)}}:{};
  if(q.studentView==='todo'){const me=await this.prisma.student.findUnique({where:{userId:user.id}});Object.assign(viewWhere,me?.enrollmentStatus==='ACTIVE'?{schoolId:me.schoolId,grade:me.grade}:{id:{in:[]}});}
  const where:Prisma.ProjectWhereInput={AND:[viewWhere,await this.projectScope(user),{schoolId:q.schoolId,grade:q.grade,isHomework:q.homework===undefined?undefined:q.homework==='true',archived:q.archived===undefined?undefined:q.archived==='true'}]};
  const [items,total]=await this.prisma.$transaction([this.prisma.project.findMany({where,include:projectRelations,orderBy:[{createdAt:'desc'},{id:'desc'}],skip:(q.page-1)*q.pageSize,take:q.pageSize}),this.prisma.project.count({where})]);return {items:user.role===Role.STUDENT?items.map(item=>({...item,latestSubmission:latest.get(item.id)||null})):items,total,page:q.page,pageSize:q.pageSize};
 }
 async findProjectById(user:ProjectViewer,id:string){
  const project=await this.prisma.project.findFirst({where:{AND:[{id},await this.projectScope(user)]},include:projectRelations});if(!project)throw new NotFoundException('Project not found.');
  const latest=user.role===Role.STUDENT?await this.prisma.projectSubmission.findFirst({where:{projectId:id,student:{userId:user.id}},include:submissionRelations,orderBy:{attempt:'desc'}}):null;return {...project,latestSubmission:latest};
 }
 async updateProject(user:ProjectViewer,id:string,dto:UpdateProjectDto){
  for(const [key,v]of Object.entries(dto))if(v===null)throw new BadRequestException(key+' cannot be null.');
  return this.tx(async tx=>{
   const project=await tx.project.findFirst({where:{id,...(user.role===Role.TUTOR?{reviewTutor:{userId:user.id}}:{})}});if(!project)throw new NotFoundException('Project not found.');if(user.role!==Role.ADMIN&&user.role!==Role.TUTOR)throw new ForbiddenException();
   if(dto.reviewTutorId&&user.role!==Role.ADMIN&&dto.reviewTutorId!==project.reviewTutorId)throw new ForbiddenException('Only the platform admin can change the responsible tutor.');
   if(dto.dueTime&&!dto.dueDate)throw new BadRequestException('Provide a date when changing the deadline time.');
   if(dto.reviewTutorId||dto.archived===false||user.role===Role.TUTOR){if(!project.schoolId||!project.reviewTutorId)throw new BadRequestException('Project assignment is not configured.');await this.assignment(tx,project.schoolId,dto.reviewTutorId||project.reviewTutorId,project.grade);}
   return tx.project.update({where:{id},data:{archived:dto.archived,reviewTutorId:dto.reviewTutorId,dueDate:dto.dueDate?this.deadline(dto.dueDate,dto.dueTime||undefined):undefined},include:projectRelations});
  });
 }
 async createSubmission(user:ProjectViewer,dto:CreateSubmissionDto){
  if(user.role!==Role.STUDENT)throw new ForbiddenException();const code=dto.codeContent||'',link=dto.liveDemoUrl?.trim()||null;
  if(!code.trim()&&!link)throw new BadRequestException('Submit source code or a project link.');if(link){try{const url=new URL(link);if(!['http:','https:'].includes(url.protocol)||url.username||url.password)throw new Error();}catch{throw new BadRequestException('Use a valid http or https project link without embedded credentials.');}}
  return this.tx(async tx=>{
   const student=await tx.student.findUnique({where:{userId:user.id},select:{id:true,schoolId:true,grade:true,enrollmentStatus:true}});if(!student||student.enrollmentStatus!=='ACTIVE')throw new ForbiddenException('An active student enrollment is required.');
   const project=await tx.project.findFirst({where:{id:dto.projectId,schoolId:student.schoolId,grade:student.grade,OR:[{studentId:null},{studentId:student.id}]},include:{school:{select:{activeStatus:true}}}});if(!project)throw new NotFoundException('Project not found.');if(project.archived||project.school?.activeStatus!=='ACTIVE')throw new ConflictException('Submissions are closed for this project.');
   const latest=await tx.projectSubmission.findFirst({where:{projectId:project.id,studentId:student.id},include:{review:true},orderBy:{attempt:'desc'}});
   if(latest&&latest.review?.status!==ReviewStatus.CHANGES_REQUESTED)throw new ConflictException(latest.review?.status===ReviewStatus.APPROVED?'This project is already approved.':'Your latest attempt is awaiting review. You can resubmit after corrections are requested.');
   return tx.projectSubmission.create({data:{projectId:project.id,studentId:student.id,schoolId:student.schoolId,grade:student.grade,attempt:(latest?.attempt||0)+1,isLate:new Date()>project.dueDate,codeContent:code,liveDemoUrl:link,notes:dto.notes?.trim()||null,status:SubmissionStatus.SUBMITTED},include:submissionRelations});
  });
 }
 async findAllSubmissions(user:ProjectViewer,q:SubmissionQueryDto){
  const where:Prisma.ProjectSubmissionWhereInput={AND:[this.submissionScope(user),{projectId:q.projectId,status:q.status,project:q.homework===undefined?undefined:{isHomework:q.homework==='true'}}]};
  const [items,total]=await this.prisma.$transaction([this.prisma.projectSubmission.findMany({where,select:{id:true,projectId:true,studentId:true,attempt:true,isLate:true,status:true,submissionDate:true,project:{select:{title:true}},student:{select:{name:true,admissionNumber:true}},review:{select:{status:true,totalScore:true,maxScore:true}}},orderBy:[{submissionDate:'desc'},{id:'desc'}],skip:(q.page-1)*q.pageSize,take:q.pageSize}),this.prisma.projectSubmission.count({where})]);return {items,total,page:q.page,pageSize:q.pageSize};
 }
 async findSubmissionById(user:ProjectViewer,id:string){const sub=await this.prisma.projectSubmission.findFirst({where:{AND:[{id},this.submissionScope(user)]},include:submissionRelations});if(!sub)throw new NotFoundException('Submission not found.');const latest=await this.prisma.projectSubmission.findFirst({where:{projectId:sub.projectId,studentId:sub.studentId},select:{id:true},orderBy:{attempt:'desc'}});return {...sub,isLatest:sub.id===latest?.id};}
 async reviewSubmission(user:ProjectViewer,dto:CreateReviewDto){
  if(user.role!==Role.TUTOR)throw new ForbiddenException('Only the responsible tutor can grade this submission.');
  return this.tx(async tx=>{
   const submission=await tx.projectSubmission.findFirst({where:{id:dto.submissionId,project:{reviewTutor:{userId:user.id}}},include:{project:true,review:true}});if(!submission)throw new NotFoundException('Submission not found.');
   const project=submission.project;if(!project.schoolId||!project.reviewTutorId)throw new BadRequestException('Project assignment is not configured.');await this.assignment(tx,project.schoolId,project.reviewTutorId,project.grade);
   const latest=await tx.projectSubmission.findFirst({where:{projectId:project.id,studentId:submission.studentId},orderBy:{attempt:'desc'},select:{id:true}});if(submission.review||submission.status!==SubmissionStatus.SUBMITTED||latest?.id!==submission.id)throw new ConflictException('Only the latest unreviewed attempt can be graded.');
   const review=await tx.codeReview.create({data:{submissionId:submission.id,tutorId:project.reviewTutorId,status:dto.status,totalScore:dto.totalScore,maxScore:100,generalComments:dto.generalComments,improvementSuggestions:dto.improvementSuggestions?.map(s=>s.trim()).filter(Boolean)||[]},include:{tutor:{select:{user:{select:{name:true}}}}}});
   await tx.projectSubmission.update({where:{id:submission.id},data:{status:SubmissionStatus.REVIEWED}});
   const recipient=await tx.student.findUnique({where:{id:submission.studentId},select:{userId:true}});if(recipient?.userId)await tx.notification.create({data:{targetUserId:recipient.userId,title:'Project feedback available',message:project.title,type:'REVIEW',actionUrl:'/student/projects?tab=submissions'}});
   if(dto.status===ReviewStatus.APPROVED){const count=await tx.projectSubmission.count({where:{studentId:submission.studentId,review:{status:ReviewStatus.APPROVED}}});await tx.student.update({where:{id:submission.studentId},data:{completedProjectsCount:count}});}return review;
  });
 }
 async findAllReviews(user:ProjectViewer,q:SubmissionQueryDto){const where:Prisma.CodeReviewWhereInput={submission:{AND:[this.submissionScope(user),{projectId:q.projectId}]}};const [items,total]=await this.prisma.$transaction([this.prisma.codeReview.findMany({where,include:{tutor:{select:{user:{select:{name:true}}}},submission:{select:{id:true,attempt:true,project:{select:{title:true}},student:{select:{name:true}}}}},orderBy:{reviewDate:'desc'},skip:(q.page-1)*q.pageSize,take:q.pageSize}),this.prisma.codeReview.count({where})]);return {items,total,page:q.page,pageSize:q.pageSize};}
 async findReviewById(user:ProjectViewer,id:string){const review=await this.prisma.codeReview.findFirst({where:{id,submission:this.submissionScope(user)},include:{tutor:{select:{user:{select:{name:true}}}},submission:{select:{id:true,attempt:true,project:{select:{title:true}},student:{select:{name:true}}}}}});if(!review)throw new NotFoundException('Review not found.');return review;}
}
