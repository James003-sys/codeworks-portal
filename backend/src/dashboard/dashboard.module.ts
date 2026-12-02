import {safeLesson} from '../lessons/lesson-code';
import {schoolIdFor} from '../school-admin/school-scope';
import {Module,Controller,Get,UseGuards} from '@nestjs/common';
import {PrismaService} from '../prisma/prisma.service';
import {JwtAuthGuard} from '../auth/guards/jwt-auth.guard';
import {RolesGuard} from '../auth/guards/roles.guard';
import {Roles} from '../auth/decorators/roles.decorator';
import {Prisma,Role} from '@prisma/client';
import {CurrentUser} from '../auth/decorators/current-user.decorator';
import {NotFoundException} from '@nestjs/common';
@Controller('dashboard') @UseGuards(JwtAuthGuard,RolesGuard) @Roles(Role.ADMIN)
class DashboardController {
 constructor(private prisma:PrismaService){}
 @Get() async overview(){
  const now=new Date(),parts=new Intl.DateTimeFormat('en-CA',{timeZone:'Africa/Nairobi',year:'numeric',month:'2-digit',day:'2-digit'}).format(now),day=new Date(parts+'T00:00:00Z'),time=new Intl.DateTimeFormat('en-GB',{timeZone:'Africa/Nairobi',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).format(now);
  return this.prisma.$transaction(async tx=>{
   const [schools,tutors,students,schoolAdmins,pendingReports,pendingReviews,unassignedTutors,missingReports,upcoming,newStudents,reports,reviews,newSchools]=await Promise.all([
    tx.school.count({where:{activeStatus:'ACTIVE'}}),tx.tutor.count({where:{status:'ACTIVE',user:{isActive:true}}}),tx.student.count({where:{enrollmentStatus:'ACTIVE'}}),tx.user.count({where:{role:'SCHOOL_ADMIN',isActive:true,managedSchool:{activeStatus:'ACTIVE'}}}),
    tx.lessonReport.count({where:{status:'SUBMITTED'}}),tx.projectSubmission.count({where:{status:'SUBMITTED',review:null}}),
    tx.tutor.count({where:{status:'ACTIVE',user:{isActive:true},schoolAssignments:{none:{status:'ACTIVE',school:{activeStatus:'ACTIVE'}}}}}),
    tx.lessonSchedule.count({where:{school:{activeStatus:'ACTIVE'},hasReportSubmitted:false,status:{not:'CANCELLED'},OR:[{date:{lt:day}},{date:day,endTime:{lte:time}}]}}),
    tx.lessonSchedule.findMany({where:{school:{activeStatus:'ACTIVE'},status:{in:['SCHEDULED','IN_PROGRESS']},OR:[{date:{gt:day}},{date:day,endTime:{gt:time}}]},include:{school:{select:{name:true}},tutor:{select:{user:{select:{name:true}}}}},orderBy:[{date:'asc'},{startTime:'asc'}],take:6}),
    tx.student.findMany({select:{id:true,name:true,createdAt:true,school:{select:{name:true}}},orderBy:{createdAt:'desc'},take:6}),
    tx.lessonReport.findMany({select:{id:true,lessonTopic:true,submittedAt:true,status:true,tutor:{select:{user:{select:{name:true}}}}},orderBy:{submittedAt:'desc'},take:6}),
    tx.codeReview.findMany({select:{id:true,reviewDate:true,tutor:{select:{user:{select:{name:true}}}},submission:{select:{project:{select:{title:true}}}}},orderBy:{reviewDate:'desc'},take:6}),
    tx.school.findMany({select:{id:true,name:true,createdAt:true},orderBy:{createdAt:'desc'},take:6}),
   ]);
   const activity=[...newStudents.map(s=>({id:'student-'+s.id,title:s.name+' enrolled',detail:s.school.name,date:s.createdAt,url:'/admin/students'})),...reports.map(r=>({id:'report-'+r.id,title:'Report submitted: '+r.lessonTopic,detail:r.tutor.user.name,date:r.submittedAt,url:'/admin/reports'})),...reviews.map(r=>({id:'review-'+r.id,title:'Project reviewed: '+r.submission.project.title,detail:r.tutor.user.name,date:r.reviewDate,url:'/admin/projects'})),...newSchools.map(s=>({id:'school-'+s.id,title:'School added: '+s.name,detail:'School registration',date:s.createdAt,url:'/admin/schools'}))].sort((a,b)=>b.date.getTime()-a.date.getTime()||a.id.localeCompare(b.id)).slice(0,10);
   return {asOf:now,counts:{schools,tutors,students,schoolAdmins},attention:{pendingReports,pendingReviews,unassignedTutors,missingReports},upcoming:upcoming.map(safeLesson),activity};
  },{isolationLevel:'RepeatableRead'});
 }


 @Get('school') @Roles(Role.SCHOOL_ADMIN) async school(@CurrentUser() user:{managedSchoolId?:string|null}){
  const schoolId=schoolIdFor(user),now=new Date(),calendar=new Intl.DateTimeFormat('en-CA',{timeZone:'Africa/Nairobi',year:'numeric',month:'2-digit',day:'2-digit'}).format(now),day=new Date(calendar+'T00:00:00Z'),time=new Intl.DateTimeFormat('en-GB',{timeZone:'Africa/Nairobi',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).format(now);
  return this.prisma.$transaction(async tx=>{
   const school=await tx.school.findUnique({where:{id:schoolId},select:{id:true,name:true,gradesOffered:true,activeStatus:true}});if(!school)throw new NotFoundException('School not found.');
   const [students,tutors,lessonsToday,openProjects,missingReports,submittedReports,revisions,pendingReviews,upcoming,reports,submissions]=await Promise.all([
    tx.student.count({where:{schoolId,enrollmentStatus:'ACTIVE'}}),tx.tutor.count({where:{status:'ACTIVE',user:{isActive:true},schoolAssignments:{some:{schoolId,status:'ACTIVE'}}}}),
    tx.lessonSchedule.count({where:{schoolId,date:day,status:{not:'CANCELLED'}}}),tx.project.count({where:{schoolId,archived:false}}),
    tx.lessonSchedule.count({where:{schoolId,status:{not:'CANCELLED'},hasReportSubmitted:false,lessonReport:{is:null},OR:[{date:{lt:day}},{date:day,endTime:{lte:time}}]}}),
    tx.lessonReport.count({where:{schoolId,status:'SUBMITTED'}}),tx.lessonReport.count({where:{schoolId,status:'NEEDS_REVISION'}}),tx.projectSubmission.count({where:{schoolId,status:'SUBMITTED',review:null}}),
    tx.lessonSchedule.findMany({where:{schoolId,status:{in:['SCHEDULED','IN_PROGRESS']},OR:[{date:{gt:day}},{date:day,endTime:{gt:time}}]},select:{id:true,title:true,date:true,startTime:true,endTime:true,grade:true,tutor:{select:{user:{select:{name:true}}}}},orderBy:[{date:'asc'},{startTime:'asc'}],take:5}),
    tx.lessonReport.findMany({where:{schoolId},select:{id:true,lessonTopic:true,status:true,submittedAt:true,updatedAt:true,tutor:{select:{user:{select:{name:true}}}}},orderBy:{updatedAt:'desc'},take:5}),
    tx.projectSubmission.findMany({where:{schoolId},select:{id:true,submissionDate:true,attempt:true,project:{select:{title:true}},student:{select:{name:true}}},orderBy:{submissionDate:'desc'},take:5}),
   ]);
   return {asOf:now,school,counts:{students,tutors,lessonsToday,openProjects},attention:{missingReports,submittedReports,revisions,pendingReviews},upcoming,reports,submissions};
  },{isolationLevel:'RepeatableRead',timeout:30000});
 }
 @Get('student') @Roles(Role.STUDENT) async student(@CurrentUser() user:{id:string}){
  const now=new Date(),calendar=new Intl.DateTimeFormat('en-CA',{timeZone:'Africa/Nairobi',year:'numeric',month:'2-digit',day:'2-digit'}).format(now),day=new Date(calendar+'T00:00:00Z'),time=new Intl.DateTimeFormat('en-GB',{timeZone:'Africa/Nairobi',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).format(now);
  return this.prisma.$transaction(async tx=>{
   const me=await tx.student.findUnique({where:{userId:user.id},select:{id:true,schoolId:true,grade:true,enrollmentStatus:true,school:{select:{name:true,activeStatus:true}}}});if(!me)throw new NotFoundException('Student profile not found.');
   const enrolled=me.enrollmentStatus==='ACTIVE'&&me.school.activeStatus==='ACTIVE';
   const projects=await tx.project.findMany({where:{archived:false,schoolId:me.schoolId,grade:me.grade,school:{activeStatus:'ACTIVE'},OR:[{studentId:null},{studentId:me.id}]},select:{id:true,title:true,dueDate:true,isHomework:true},orderBy:[{dueDate:'asc'},{id:'asc'}]});
   const attempts=await tx.projectSubmission.findMany({where:{studentId:me.id},select:{id:true,projectId:true,attempt:true,submissionDate:true,project:{select:{title:true,archived:true}},review:{select:{status:true,totalScore:true,maxScore:true,generalComments:true,reviewDate:true}}},orderBy:{attempt:'desc'}});
   const latest=new Map<string,(typeof attempts)[number]>();for(const a of attempts)if(!latest.has(a.projectId))latest.set(a.projectId,a);
   const todo=enrolled?projects.filter(p=>!latest.has(p.id)||latest.get(p.id)?.review?.status==='CHANGES_REQUESTED'):[];
   const [upcoming,quizzes,drafts]=await Promise.all([
    enrolled?tx.lessonSchedule.findMany({where:{schoolId:me.schoolId,grade:me.grade,status:{in:['SCHEDULED','IN_PROGRESS']},OR:[{date:{gt:day}},{date:day,endTime:{gt:time}}]},select:{id:true,title:true,date:true,startTime:true,endTime:true,location:true,curriculumTopic:true},orderBy:[{date:'asc'},{startTime:'asc'}],take:3}):Promise.resolve([]),
    enrolled?tx.quiz.findMany({where:{schoolId:me.schoolId,grade:me.grade,published:true,closed:false,attempts:{none:{studentId:me.id}},OR:[{dueAt:null},{dueAt:{gte:now}}]},select:{id:true,title:true,topic:true,dueAt:true},orderBy:[{dueAt:'asc'},{createdAt:'desc'}]}):Promise.resolve([]),
    tx.sandboxDraft.findMany({where:{userId:user.id},select:{id:true,title:true,updatedAt:true},orderBy:{updatedAt:'desc'},take:3}),
   ]);
   return {asOf:now,school:me.school.name,grade:me.grade,enrollmentStatus:me.enrollmentStatus,counts:{todo:enrolled?projects.filter(p=>!latest.has(p.id)).length:0,awaiting:[...latest.values()].filter(a=>!a.review).length,corrections:[...latest.values()].filter(a=>a.review?.status==='CHANGES_REQUESTED').length,completed:[...latest.values()].filter(a=>a.review?.status==='APPROVED').length,quizzes:quizzes.length,overdue:todo.filter(p=>p.dueDate<now).length},upcoming,deadlines:todo.slice(0,5),quizzes:quizzes.slice(0,4),feedback:[...latest.values()].filter(a=>a.review).sort((a,b)=>b.review!.reviewDate.getTime()-a.review!.reviewDate.getTime()).slice(0,4),drafts};
  },{isolationLevel:'RepeatableRead',timeout:30000});
 }
 @Get('tutor') @Roles(Role.TUTOR) async tutor(@CurrentUser() user:{id:string}){
  const now=new Date(),calendar=new Intl.DateTimeFormat('en-CA',{timeZone:'Africa/Nairobi',year:'numeric',month:'2-digit',day:'2-digit'}).format(now),day=new Date(calendar+'T00:00:00Z'),time=new Intl.DateTimeFormat('en-GB',{timeZone:'Africa/Nairobi',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).format(now);
  return this.prisma.$transaction(async tx=>{
   const tutor=await tx.tutor.findUnique({where:{userId:user.id},select:{id:true,status:true,schoolAssignments:{where:{status:'ACTIVE',school:{activeStatus:'ACTIVE'}},select:{schoolId:true,grades:true}}}});
   if(!tutor)throw new NotFoundException('Tutor profile not found.');
   const assignments=tutor.status==='ACTIVE'?tutor.schoolAssignments:[];
   const roster:Prisma.StudentWhereInput={enrollmentStatus:'ACTIVE',OR:assignments.map(a=>({schoolId:a.schoolId,grade:{in:a.grades}}))};
   const ownLesson:Prisma.LessonScheduleWhereInput={tutorId:tutor.id,school:{activeStatus:'ACTIVE'},status:{not:'CANCELLED'}};
   const pending:Prisma.ProjectSubmissionWhereInput={project:{reviewTutorId:tutor.id},status:'SUBMITTED',review:null};
   const ended:Prisma.LessonScheduleWhereInput={...ownLesson,hasReportSubmitted:false,lessonReport:{is:null},AND:[{OR:[{sessionRequired:false},{actualEndedAt:{not:null}}]}],OR:[{date:{lt:day}},{date:day,endTime:{lte:time}}]};
   const [students,lessonsToday,missingReports,revisions,pendingReviews,openProjects,publishedQuizzes,upcoming,awaitingReports,reviewQueue,submissions,reports,quizAttempts]=await Promise.all([
    tx.student.count({where:roster}),
    tx.lessonSchedule.count({where:{...ownLesson,date:day}}),tx.lessonSchedule.count({where:ended}),
    tx.lessonReport.count({where:{tutorId:tutor.id,status:'NEEDS_REVISION'}}),tx.projectSubmission.count({where:pending}),
    tx.project.count({where:{reviewTutorId:tutor.id,archived:false,school:{activeStatus:'ACTIVE'}}}),
    tx.quiz.count({where:{tutorId:tutor.id,published:true,closed:false,school:{activeStatus:'ACTIVE'},OR:[{dueAt:null},{dueAt:{gt:now}}]}}),
    tx.lessonSchedule.findMany({where:{...ownLesson,status:{in:['SCHEDULED','IN_PROGRESS']},OR:[{date:{gt:day}},{date:day,endTime:{gt:time}}]},select:{id:true,title:true,date:true,startTime:true,endTime:true,grade:true,school:{select:{name:true}}},orderBy:[{date:'asc'},{startTime:'asc'},{id:'asc'}],take:5}),
    tx.lessonSchedule.findMany({where:ended,select:{id:true,title:true,date:true,grade:true,school:{select:{name:true}}},orderBy:[{date:'desc'},{startTime:'desc'},{id:'asc'}],take:4}),
    tx.projectSubmission.findMany({where:pending,select:{id:true,attempt:true,submissionDate:true,project:{select:{title:true}},student:{select:{name:true}}},orderBy:[{submissionDate:'asc'},{id:'asc'}],take:4}),
    tx.projectSubmission.findMany({where:{project:{reviewTutorId:tutor.id}},select:{id:true,submissionDate:true,project:{select:{title:true}},student:{select:{name:true}}},orderBy:[{submissionDate:'desc'},{id:'asc'}],take:6}),
    tx.lessonReport.findMany({where:{tutorId:tutor.id},select:{id:true,lessonId:true,status:true,lessonTopic:true,submittedAt:true,reviewedAt:true},orderBy:{updatedAt:'desc'},take:6}),
    tx.quizAttempt.findMany({where:{quiz:{tutorId:tutor.id}},select:{id:true,submittedAt:true,quiz:{select:{id:true,title:true}},student:{select:{name:true}}},orderBy:{submittedAt:'desc'},take:6}),
   ]);
   const activity=[...submissions.map(s=>({id:'submission-'+s.id,title:s.student.name+' submitted '+s.project.title,date:s.submissionDate,url:'/portal/projects?submissionId='+s.id+'&tab=submissions'})),...reports.map(r=>({id:'report-'+r.id,title:r.status==='APPROVED'?'Report approved: '+r.lessonTopic:r.status==='NEEDS_REVISION'?'Revision requested: '+r.lessonTopic:'Report submitted: '+r.lessonTopic,date:r.reviewedAt&&r.status!=='SUBMITTED'?r.reviewedAt:r.submittedAt,url:'/portal/reports?reportId='+r.id+'&tab=submitted'})),...quizAttempts.map(a=>({id:'quiz-'+a.id,title:a.student.name+' completed '+a.quiz.title,date:a.submittedAt,url:'/portal/quizzes?quizId='+a.quiz.id+'&tab=results'}))].sort((a,b)=>b.date.getTime()-a.date.getTime()||a.id.localeCompare(b.id)).slice(0,8);
   return {asOf:now,counts:{schools:new Set(assignments.map(a=>a.schoolId)).size,classes:new Set(assignments.flatMap(a=>a.grades.map(g=>a.schoolId+'|'+g))).size,students,lessonsToday,openProjects,publishedQuizzes},attention:{missingReports,revisions,pendingReviews},upcoming,awaitingReports,reviewQueue,activity};
  },{isolationLevel:'RepeatableRead',timeout:30000});
 }
}
@Module({controllers:[DashboardController]})
export class DashboardModule {}
