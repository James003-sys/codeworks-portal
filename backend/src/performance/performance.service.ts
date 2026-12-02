import {schoolIdFor} from '../school-admin/school-scope';
import {ForbiddenException,Injectable,NotFoundException} from '@nestjs/common';import {AttendanceStatus,Prisma,Role} from '@prisma/client';import {PrismaService} from '../prisma/prisma.service';import {PerformanceQueryDto} from './dto/performance-query.dto';
export interface PerformanceViewer{id:string;role:Role;managedSchoolId?:string|null;}
const percent=(a:number,b:number)=>b?Math.round(a/b*10000)/100:null;
const person={id:true,userId:true,name:true,username:true,admissionNumber:true,schoolId:true,grade:true,enrollmentStatus:true,school:{select:{name:true}},primaryTutor:{select:{user:{select:{name:true}}}}} as const;
@Injectable()
export class PerformanceService {
 constructor(private readonly prisma:PrismaService){}
 private async scope(tx:Prisma.TransactionClient,user:PerformanceViewer):Promise<Prisma.StudentWhereInput>{
  if(user.role===Role.ADMIN)return {};if(user.role===Role.SCHOOL_ADMIN)return {schoolId:schoolIdFor(user)};
  if(user.role===Role.STUDENT)return {userId:user.id};
  if(user.role===Role.TUTOR){const tutor=await tx.tutor.findUnique({where:{userId:user.id},select:{status:true,schoolAssignments:{where:{status:'ACTIVE',school:{activeStatus:'ACTIVE'}},select:{schoolId:true,grades:true}}}});if(!tutor||tutor.status!=='ACTIVE'||!tutor.schoolAssignments.length)return {id:{in:[]}};return {OR:tutor.schoolAssignments.map(a=>({schoolId:a.schoolId,grade:{in:a.grades}}))};}
  throw new ForbiddenException();
 }
 private async dataset(tx:Prisma.TransactionClient,user:PerformanceViewer,q:PerformanceQueryDto,id?:string){
  const where:Prisma.StudentWhereInput={AND:[await this.scope(tx,user),{id,schoolId:q.schoolId,grade:q.grade,enrollmentStatus:q.enrollmentStatus,...(q.search?{OR:[{name:{contains:q.search,mode:'insensitive' as const}},{username:{contains:q.search,mode:'insensitive' as const}},{admissionNumber:{contains:q.search,mode:'insensitive' as const}}]}:{})}]};
  const asOf=new Date();
  const students=await tx.student.findMany({where,select:person,orderBy:[{name:'asc'},{id:'asc'}]});if(id&&!students.length)throw new NotFoundException('Student performance not found.');
  const cohorts=[...new Map(students.map(s=>[s.schoolId+'|'+s.grade,{schoolId:s.schoolId,grade:s.grade}])).values()];
  const ids=students.map(s=>s.id);
  const [attendance,submissions,projects]=ids.length?await Promise.all([
   tx.attendanceRecord.findMany({where:{studentId:{in:ids},lessonReport:{status:'APPROVED'}},select:{studentId:true,status:true,notes:true,lessonReport:{select:{schoolId:true,grade:true,date:true,lessonTopic:true,lesson:{select:{title:true}}}}},orderBy:{lessonReport:{date:'desc'}}}),
   tx.projectSubmission.findMany({where:{studentId:{in:ids}},select:{id:true,studentId:true,projectId:true,schoolId:true,grade:true,attempt:true,isLate:true,submissionDate:true,project:{select:{title:true,archived:true}},review:{select:{status:true,totalScore:true,maxScore:true,generalComments:true,improvementSuggestions:true,reviewDate:true,tutor:{select:{user:{select:{name:true}}}}}}},orderBy:[{attempt:'desc'},{submissionDate:'desc'},{id:'desc'}]}),
   tx.project.findMany({where:{archived:false,school:{activeStatus:'ACTIVE'},OR:cohorts},select:{id:true,title:true,schoolId:true,grade:true,studentId:true,dueDate:true}}),
  ]):[[],[],[]];
  const attendanceBy=new Map<string,typeof attendance>(),submissionsBy=new Map<string,typeof submissions>();
  for(const row of attendance){const a=attendanceBy.get(row.studentId)||[];a.push(row);attendanceBy.set(row.studentId,a);}
  for(const row of submissions){const a=submissionsBy.get(row.studentId)||[];a.push(row);submissionsBy.set(row.studentId,a);}
  const projectCohorts=new Map<string,typeof projects>();for(const p of projects){const key=p.schoolId+'|'+p.grade,a=projectCohorts.get(key)||[];a.push(p);projectCohorts.set(key,a);}
  const rows=students.map(s=>{
   const marks=(attendanceBy.get(s.id)||[]).filter(a=>a.lessonReport.schoolId===s.schoolId&&a.lessonReport.grade===s.grade);
   const counts={PRESENT:0,ABSENT:0,LATE:0,EXCUSED:0};for(const a of marks)counts[a.status]++;
   const latest=new Map<string,(typeof submissions)[number]>();for(const a of submissionsBy.get(s.id)||[]){if(a.schoolId===s.schoolId&&a.grade===s.grade&&!latest.has(a.projectId))latest.set(a.projectId,a);}
   const attempts=[...latest.values()],reviewed=attempts.filter(a=>a.review&&a.review.maxScore>0),scoreSum=reviewed.reduce((sum,a)=>sum+a.review!.totalScore/a.review!.maxScore*100,0);
   const assigned=s.enrollmentStatus==='ACTIVE'?(projectCohorts.get(s.schoolId+'|'+s.grade)||[]).filter(p=>!p.studentId||p.studentId===s.id):[];
   const notSubmitted=assigned.filter(p=>!latest.has(p.id)),overdue=notSubmitted.filter(p=>p.dueDate<asOf);
   return {id:s.id,name:s.name,username:s.username,admissionNumber:s.admissionNumber,schoolId:s.schoolId,schoolName:s.school.name,grade:s.grade,enrollmentStatus:s.enrollmentStatus,primaryTutorName:s.primaryTutor?.user.name||null,
    attendance:{...counts,total:marks.length,counted:counts.PRESENT+counts.ABSENT+counts.LATE,rate:percent(counts.PRESENT+counts.LATE,counts.PRESENT+counts.ABSENT+counts.LATE)},
    projects:{activeAssigned:assigned.length,notSubmitted:notSubmitted.length,overdue:overdue.length,submitted:attempts.length,reviewed:reviewed.length,average:reviewed.length?Math.round(scoreSum/reviewed.length*100)/100:null,completed:attempts.filter(a=>a.review?.status==='APPROVED').length,corrections:attempts.filter(a=>a.review?.status==='CHANGES_REQUESTED').length,awaitingReview:attempts.filter(a=>!a.review).length,scoreSum},
    ...(id?{history:{attendance:marks.slice(0,30).map(a=>({status:a.status,notes:a.notes,date:a.lessonReport.date,lessonTitle:a.lessonReport.lesson.title,topic:a.lessonReport.lessonTopic})),projectResults:attempts.map(a=>({submissionId:a.id,projectTitle:a.project.title,attempt:a.attempt,isLate:a.isLate,submittedAt:a.submissionDate,review:a.review})),outstandingProjects:notSubmitted.map(p=>({id:p.id,title:p.title,dueDate:p.dueDate,overdue:p.dueDate<asOf}))}}:{}),
   };
  });
  return rows;
 }
 private aggregate(rows:Awaited<ReturnType<PerformanceService['dataset']>>){
  const attendance={PRESENT:0,ABSENT:0,LATE:0,EXCUSED:0};let reviewed=0,score=0,completed=0,corrections=0,overdue=0,awaitingReview=0,withAttendance=0,withReviewed=0;
  for(const r of rows){for(const key of Object.keys(attendance) as AttendanceStatus[])attendance[key]+=r.attendance[key];reviewed+=r.projects.reviewed;score+=r.projects.scoreSum;completed+=r.projects.completed;corrections+=r.projects.corrections;overdue+=r.projects.overdue;awaitingReview+=r.projects.awaitingReview;if(r.attendance.counted)withAttendance++;if(r.projects.reviewed)withReviewed++;}
  return {students:rows.length,attendance:{...attendance,counted:attendance.PRESENT+attendance.ABSENT+attendance.LATE,rate:percent(attendance.PRESENT+attendance.LATE,attendance.PRESENT+attendance.ABSENT+attendance.LATE),studentsWithResults:withAttendance},projects:{reviewed,average:reviewed?Math.round(score/reviewed*100)/100:null,completed,corrections,overdue,awaitingReview,studentsWithResults:withReviewed}};
 }
 async list(user:PerformanceViewer,q:PerformanceQueryDto){
  return this.prisma.$transaction(async tx=>{const all=await this.dataset(tx,user,q);const grouped=new Map<string,typeof all>();for(const r of all){const k=r.schoolId+'|'+r.grade,a=grouped.get(k)||[];a.push(r);grouped.set(k,a);}
   const schoolGroups=new Map<string,typeof all>();for(const row of all){const rows=schoolGroups.get(row.schoolId)||[];rows.push(row);schoolGroups.set(row.schoolId,rows);}
   return {schools:[...schoolGroups.values()].map(rows=>({schoolId:rows[0].schoolId,schoolName:rows[0].schoolName,...this.aggregate(rows)})).sort((a,b)=>a.schoolName.localeCompare(b.schoolName)),items:all.slice((q.page-1)*q.pageSize,q.page*q.pageSize),total:all.length,page:q.page,pageSize:q.pageSize,summary:this.aggregate(all),groups:[...grouped.values()].map(rows=>({schoolId:rows[0].schoolId,schoolName:rows[0].schoolName,grade:rows[0].grade,...this.aggregate(rows)})).sort((a,b)=>a.schoolName.localeCompare(b.schoolName)||Number(a.grade.replace('GRADE_',''))-Number(b.grade.replace('GRADE_',''))),basis:'Current school and grade only. Attendance uses approved reports. Project scores use only each student’s latest attempt per project; attempts awaiting review have no score.'};
  },{isolationLevel:Prisma.TransactionIsolationLevel.RepeatableRead,timeout:30000});
 }
 async detail(user:PerformanceViewer,id:string){return this.prisma.$transaction(async tx=>{const q=new PerformanceQueryDto();return (await this.dataset(tx,user,q,id))[0];},{isolationLevel:Prisma.TransactionIsolationLevel.RepeatableRead,timeout:30000});}
 async mine(user:PerformanceViewer){const student=await this.prisma.student.findUnique({where:{userId:user.id},select:{id:true}});if(!student)throw new NotFoundException('Student profile not found.');return this.detail(user,student.id);}
}
