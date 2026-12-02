import {schoolIdFor} from '../school-admin/school-scope';
import {BadRequestException,ConflictException,ForbiddenException,Injectable,NotFoundException} from '@nestjs/common';
import {AttendanceStatus,LessonStatus,Prisma,ReportStatus,Role} from '@prisma/client';
import {PrismaService} from '../prisma/prisma.service';
import {AttendanceQueryDto,CreateReportDto,PageQueryDto,ReportQueryDto} from './dto/create-report.dto';
export interface ReportViewer {id:string;role:Role;managedSchoolId?:string|null;}
const person={id:true,name:true,admissionNumber:true,username:true} as const;
const lessonRelations={school:{select:{id:true,name:true,activeStatus:true}},tutor:{select:{id:true,userId:true,user:{select:{name:true}}}}} satisfies Prisma.LessonScheduleInclude;
const details={school:{select:{id:true,name:true}},tutor:{select:{id:true,user:{select:{name:true}}}},lesson:{select:{id:true,title:true,date:true,startTime:true,endTime:true,location:true}},attendanceRecords:{select:{id:true,studentId:true,status:true,notes:true,student:{select:person}},orderBy:{student:{name:'asc' as const}}}} satisfies Prisma.LessonReportInclude;
@Injectable()
export class ReportsService {
 constructor(private readonly prisma:PrismaService){}
 private async transaction<T>(action:(tx:Prisma.TransactionClient)=>Promise<T>):Promise<T>{
  for(let i=0;i<3;i++){try{return await this.prisma.$transaction(action,{isolationLevel:Prisma.TransactionIsolationLevel.Serializable,timeout:30000,maxWait:10000});}catch(e){const code=(e as {code?:string}).code;if(code==='P2002')throw new ConflictException('This lesson already has a report. Refresh the report list.');if(code!=='P2034')throw e;if(i===2)throw new ConflictException('The report changed while saving. Refresh and try again.');}}throw new ConflictException('Please try again.');
 }
 private ended(lesson:{date:Date;endTime:string;status:LessonStatus}){
  if(lesson.status===LessonStatus.CANCELLED)throw new BadRequestException('Cancelled lessons cannot have attendance or reports.');
  if(Date.parse(lesson.date.toISOString().slice(0,10)+'T'+lesson.endTime+':00+03:00')>Date.now())throw new BadRequestException('Attendance and reports can be submitted after the lesson ends in East Africa Time.');
 }
 private async ownLesson(tx:Prisma.TransactionClient|PrismaService,user:ReportViewer,id:string){
  if(user.role!==Role.TUTOR)throw new ForbiddenException('Only the assigned tutor can submit a report.');
  const lesson=await tx.lessonSchedule.findFirst({where:{id,tutor:{userId:user.id}},include:lessonRelations});if(!lesson)throw new NotFoundException('Lesson not found.');if(lesson.school.activeStatus!=='ACTIVE')throw new BadRequestException('This school is inactive.');this.ended(lesson);if(lesson.sessionRequired&&(!lesson.actualStartedAt||!lesson.actualEndedAt))throw new BadRequestException('Start and finish this lesson before recording attendance and submitting its report.');return lesson;
 }
 private async roster(tx:Prisma.TransactionClient|PrismaService,lesson:{id:string;schoolId:string;grade:Prisma.LessonScheduleGetPayload<{}>['grade'];date:Date}){
  const report=await tx.lessonReport.findUnique({where:{lessonId:lesson.id},select:{id:true,status:true,attendanceRecords:{select:{student:{select:person}}}}});
  if(report)return {students:report.attendanceRecords.map(a=>a.student).sort((a,b)=>a.name.localeCompare(b.name)),report:{id:report.id,status:report.status}};
  const cutoff=new Date(lesson.date.toISOString().slice(0,10)+'T23:59:59.999+03:00');
  const students=await tx.student.findMany({where:{schoolId:lesson.schoolId,grade:lesson.grade,enrollmentStatus:'ACTIVE',enrollmentDate:{lte:cutoff}},select:person,orderBy:[{name:'asc'},{id:'asc'}]});
  return {students,report:null};
 }
 async lessonRoster(user:ReportViewer,id:string){const lesson=await this.ownLesson(this.prisma,user,id);const roster=await this.roster(this.prisma,lesson);return {lesson,...roster};}
 async eligible(user:ReportViewer,q:PageQueryDto){
  if(user.role!==Role.TUTOR)throw new ForbiddenException();
  const now=new Date(),day=new Intl.DateTimeFormat('en-CA',{timeZone:'Africa/Nairobi',year:'numeric',month:'2-digit',day:'2-digit'}).format(now),time=new Intl.DateTimeFormat('en-GB',{timeZone:'Africa/Nairobi',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).format(now),date=new Date(day+'T00:00:00Z');
  const where:Prisma.LessonScheduleWhereInput={tutor:{userId:user.id},status:{not:LessonStatus.CANCELLED},lessonReport:{is:null},hasReportSubmitted:false,AND:[{OR:[{sessionRequired:false},{actualEndedAt:{not:null}}]}],OR:[{date:{lt:date}},{date,endTime:{lte:time}}]};
  const [items,total]=await this.prisma.$transaction([this.prisma.lessonSchedule.findMany({where,include:lessonRelations,orderBy:[{date:'desc'},{startTime:'desc'}],skip:(q.page-1)*q.pageSize,take:q.pageSize}),this.prisma.lessonSchedule.count({where})]);return {items,total,page:q.page,pageSize:q.pageSize};
 }
 private data(dto:CreateReportDto){
  const learningObjectives=dto.learningObjectives.map(s=>s.trim()).filter(Boolean);if(!learningObjectives.length)throw new BadRequestException('Record at least one learning objective.');
  return {lessonTopic:dto.lessonTopic.trim(),topicsCovered:dto.topicsCovered.trim(),learningObjectives,generalNotes:dto.generalNotes?.trim()||'',challenges:dto.challenges?.trim()||'',nextSteps:dto.nextSteps?.trim()||''};
 }
 private checkRoster(expected:{id:string}[],attendance:CreateReportDto['attendance']){
  const actual=new Set(attendance.map(a=>a.studentId));if(expected.length!==attendance.length||actual.size!==attendance.length||expected.some(s=>!actual.has(s.id)))throw new ConflictException('The attendance list must contain every student on this lesson roster exactly once. Refresh the roster if it changed.');
 }
 async create(user:ReportViewer,dto:CreateReportDto){
  return this.transaction(async tx=>{
   const lesson=await this.ownLesson(tx,user,dto.lessonId);const roster=await this.roster(tx,lesson);if(roster.report||lesson.hasReportSubmitted)throw new ConflictException('This lesson already has a report. Open the existing report instead.');
   this.checkRoster(roster.students,dto.attendance);
   const report=await tx.lessonReport.create({data:{lessonId:lesson.id,schoolId:lesson.schoolId,tutorId:lesson.tutorId,grade:lesson.grade,date:lesson.date,...this.data(dto),status:ReportStatus.SUBMITTED,attendanceRecords:{create:dto.attendance.map(a=>({studentId:a.studentId,status:a.status,notes:a.notes?.trim()||null}))}},include:details});
   await tx.lessonSchedule.update({where:{id:lesson.id},data:{status:LessonStatus.COMPLETED,hasReportSubmitted:true}});return report;
  });
 }
 private scope(user:ReportViewer):Prisma.LessonReportWhereInput{if(user.role===Role.ADMIN)return {};if(user.role===Role.SCHOOL_ADMIN)return {schoolId:schoolIdFor(user)};if(user.role===Role.TUTOR)return {tutor:{userId:user.id}};throw new ForbiddenException();}
 async findAll(user:ReportViewer,q:ReportQueryDto){
  if(q.from&&q.to&&q.from>q.to)throw new BadRequestException('End date must be on or after start date.');
  const where:Prisma.LessonReportWhereInput={AND:[this.scope(user),{schoolId:q.schoolId,grade:q.grade,status:q.status,date:{gte:q.from?new Date(q.from+'T00:00:00Z'):undefined,lte:q.to?new Date(q.to+'T00:00:00Z'):undefined}}]};
  const [items,total]=await this.prisma.$transaction([this.prisma.lessonReport.findMany({where,include:{school:{select:{name:true}},tutor:{select:{user:{select:{name:true}}}},lesson:{select:{title:true}},attendanceRecords:{select:{status:true}}},orderBy:[{submittedAt:'desc'},{id:'desc'}],skip:(q.page-1)*q.pageSize,take:q.pageSize}),this.prisma.lessonReport.count({where})]);
  return {items:items.map(({attendanceRecords,...r})=>({...r,attendanceSummary:this.counts(attendanceRecords)})),total,page:q.page,pageSize:q.pageSize};
 }
 async findById(user:ReportViewer,id:string){const report=await this.prisma.lessonReport.findFirst({where:{AND:[{id},this.scope(user)]},include:details});if(!report)throw new NotFoundException('Report not found.');return report;}
 async update(user:ReportViewer,id:string,dto:CreateReportDto){
  if(user.role!==Role.TUTOR)throw new ForbiddenException();
  return this.transaction(async tx=>{
   const existing=await tx.lessonReport.findFirst({where:{id,tutor:{userId:user.id}},include:{attendanceRecords:{select:{studentId:true}}}});if(!existing)throw new NotFoundException('Report not found.');
   if(existing.status!==ReportStatus.NEEDS_REVISION)throw new ConflictException('Reports can only be edited after the admin requests a revision.');
   if(dto.lessonId!==existing.lessonId)throw new BadRequestException('A report cannot be moved to another lesson.');
   this.checkRoster(existing.attendanceRecords.map(a=>({id:a.studentId})),dto.attendance);
   return tx.lessonReport.update({where:{id},data:{...this.data(dto),status:ReportStatus.SUBMITTED,submittedAt:new Date(),attendanceRecords:{deleteMany:{},create:dto.attendance.map(a=>({studentId:a.studentId,status:a.status,notes:a.notes?.trim()||null}))}},include:details});
  });
 }
 private counts(records:{status:AttendanceStatus}[]){const counts={PRESENT:0,ABSENT:0,LATE:0,EXCUSED:0};for(const a of records)counts[a.status]++;return counts;}
 private async updateRate(tx:Prisma.TransactionClient,studentId:string){
  const records=await tx.attendanceRecord.findMany({where:{studentId,lessonReport:{status:ReportStatus.APPROVED}},select:{status:true}});const c=this.counts(records),denominator=c.PRESENT+c.LATE+c.ABSENT,rate=denominator?Math.round((c.PRESENT+c.LATE)/denominator*10000)/100:0;await tx.student.update({where:{id:studentId},data:{attendanceRate:rate}});
 }
 async review(user:ReportViewer,id:string,action:'approve'|'revision',notes?:string){
  if(user.role!==Role.ADMIN)throw new ForbiddenException();if(action==='revision'&&!notes?.trim())throw new BadRequestException('Explain what the tutor needs to revise.');
  return this.transaction(async tx=>{
   const report=await tx.lessonReport.findUnique({where:{id},include:{attendanceRecords:{select:{studentId:true}}}});if(!report)throw new NotFoundException('Report not found.');if(report.status!==ReportStatus.SUBMITTED)throw new ConflictException('Only a submitted report can be reviewed. Refresh the report list.');
   const updated=await tx.lessonReport.update({where:{id},data:{status:action==='approve'?ReportStatus.APPROVED:ReportStatus.NEEDS_REVISION,reviewNotes:notes?.trim()||'',reviewedAt:new Date(),reviewedById:user.id},include:details});
   if(action==='approve')for(const a of report.attendanceRecords){await this.updateRate(tx,a.studentId);const student=await tx.student.findUnique({where:{id:a.studentId},select:{userId:true}});if(student?.userId)await tx.notification.create({data:{targetUserId:student.userId,title:'Attendance updated',message:updated.lessonTopic,type:'REPORT',actionUrl:'/student/reports'}});}return updated;
  });
 }
 async myAttendance(user:ReportViewer,q:AttendanceQueryDto){
  if(user.role!==Role.STUDENT)throw new ForbiddenException();const student=await this.prisma.student.findUnique({where:{userId:user.id},select:{id:true}});if(!student)throw new NotFoundException('Student profile not found.');
  if(q.from&&q.to&&q.from>q.to)throw new BadRequestException('End date must be on or after start date.');
  const where:Prisma.AttendanceRecordWhereInput={studentId:student.id,status:q.status,lessonReport:{status:ReportStatus.APPROVED,date:{gte:q.from?new Date(q.from+'T00:00:00Z'):undefined,lte:q.to?new Date(q.to+'T00:00:00Z'):undefined}}};
  const [items,total,all]=await this.prisma.$transaction([
   this.prisma.attendanceRecord.findMany({where,select:{id:true,status:true,notes:true,lessonReport:{select:{lessonTopic:true,date:true,school:{select:{name:true}},tutor:{select:{user:{select:{name:true}}}},lesson:{select:{title:true,startTime:true,endTime:true}}}}},orderBy:[{lessonReport:{date:'desc'}},{id:'desc'}],skip:(q.page-1)*q.pageSize,take:q.pageSize}),
   this.prisma.attendanceRecord.count({where}),this.prisma.attendanceRecord.findMany({where,select:{status:true}}),
  ]);
  const summary=this.counts(all),denominator=summary.PRESENT+summary.LATE+summary.ABSENT;return {items,total,page:q.page,pageSize:q.pageSize,summary,attendanceRate:denominator?Math.round((summary.PRESENT+summary.LATE)/denominator*10000)/100:null};
 }
}
