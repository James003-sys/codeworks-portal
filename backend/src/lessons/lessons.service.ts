import {newLessonCode,sealLessonCode,safeLesson} from './lesson-code';
import {sessionState} from './session-state';
import {schoolIdFor} from '../school-admin/school-scope';
import {BadRequestException,ConflictException,ForbiddenException,Injectable,NotFoundException} from '@nestjs/common';
import {PrismaService} from '../prisma/prisma.service';
import {GradeLevel,LessonStatus,Prisma,Role} from '@prisma/client';
import {CreateLessonDto,LessonQueryDto} from './dto/create-lesson.dto';
import {UpdateLessonDto} from './dto/update-lesson.dto';
export interface LessonViewer {id:string;role:Role;managedSchoolId?:string|null;}
const relations={lessonReport:{select:{id:true,status:true}},school:{select:{id:true,name:true,address:true}},tutor:{select:{id:true,userId:true,user:{select:{id:true,name:true}}}}} satisfies Prisma.LessonScheduleInclude;
@Injectable()
export class LessonsService {
 constructor(private readonly prisma:PrismaService){}
 private date(value:string):Date{
  if(!/^\d{4}-\d{2}-\d{2}$/.test(value))throw new BadRequestException('Use a date in YYYY-MM-DD format.');
  const date=new Date(value+'T00:00:00.000Z');
  if(!Number.isFinite(date.getTime())||date.toISOString().slice(0,10)!==value||Number(value.slice(0,4))<2000)throw new BadRequestException('Choose a valid calendar date from year 2000 onward.');return date;
 }
 private async transaction<T>(action:(tx:Prisma.TransactionClient)=>Promise<T>):Promise<T>{
  for(let attempt=0;attempt<3;attempt++){
   try{return await this.prisma.$transaction(action,{isolationLevel:Prisma.TransactionIsolationLevel.Serializable,maxWait:10000,timeout:20000});}
   catch(error){if((error as {code?:string}).code!=='P2034')throw error;if(attempt===2)throw new ConflictException('The timetable changed while saving. Please try again.');}
  }
  throw new ConflictException('Please try saving again.');
 }
 private async validate(tx:Prisma.TransactionClient,data:{date:Date;startTime:string;endTime:string;tutorId:string;schoolId:string;grade:GradeLevel;location:string;status:LessonStatus},excludeId?:string){
  if(!/^([01]\d|2[0-3]):[0-5]\d$/.test(data.startTime)||!/^([01]\d|2[0-3]):[0-5]\d$/.test(data.endTime)||data.endTime<=data.startTime)throw new BadRequestException('End time must be later than start time on the same day.');
  const school=await tx.school.findUnique({where:{id:data.schoolId},select:{activeStatus:true,gradesOffered:true}});
  if(!school)throw new NotFoundException('School not found.');
  const tutor=await tx.tutor.findUnique({where:{id:data.tutorId},select:{id:true}});
  if(!tutor)throw new NotFoundException('Tutor not found.');
  if(data.status===LessonStatus.CANCELLED)return;
  if(school.activeStatus!=='ACTIVE')throw new BadRequestException('Choose an active school.');
  if(!school.gradesOffered.includes(data.grade))throw new BadRequestException('Choose a grade offered by this school.');
  const assignment=await tx.tutorSchoolAssignment.findFirst({where:{tutorId:data.tutorId,schoolId:data.schoolId,status:'ACTIVE',tutor:{status:'ACTIVE',user:{isActive:true}}},select:{grades:true}});
  if(!assignment||!assignment.grades.includes(data.grade))throw new BadRequestException('Choose an active tutor assigned to this school and grade.');
  const conflict=await tx.lessonSchedule.findFirst({where:{
   ...(excludeId?{id:{not:excludeId}}:{}),date:data.date,status:{not:LessonStatus.CANCELLED},
   startTime:{lt:data.endTime},endTime:{gt:data.startTime},
   OR:[{tutorId:data.tutorId},{schoolId:data.schoolId,location:{equals:data.location,mode:'insensitive'}},{schoolId:data.schoolId,grade:data.grade}],
  }});
  if(conflict){const reason=conflict.tutorId===data.tutorId?'Tutor':conflict.schoolId===data.schoolId&&conflict.location.toLowerCase()===data.location.toLowerCase()?'Room':'School grade';throw new ConflictException(reason+' is already booked from '+conflict.startTime+' to '+conflict.endTime+'. Choose a different time or assignment.');}
 }
 async create(dto:CreateLessonDto){
  if(dto.status&&dto.status!==LessonStatus.SCHEDULED)throw new BadRequestException('New lessons must start as scheduled.');
  const date=this.date(dto.date);
  return this.transaction(async tx=>{
   const data={...dto,date,status:LessonStatus.SCHEDULED,location:dto.location.trim().replace(/\s+/g,' ')};
   await this.validate(tx,data);
   const count=dto.expectedStudentCount??await tx.student.count({where:{schoolId:dto.schoolId,grade:dto.grade,enrollmentStatus:'ACTIVE'}});
   const lesson=await tx.lessonSchedule.create({data:{...data,sessionRequired:true,learningObjectives:dto.learningObjectives?.map(x=>x.trim()).filter(Boolean)||[],expectedStudentCount:count},include:relations});const recipients=await tx.student.findMany({where:{schoolId:dto.schoolId,grade:dto.grade,enrollmentStatus:'ACTIVE',userId:{not:null}},select:{userId:true}});await tx.notification.createMany({data:recipients.map(s=>({targetUserId:s.userId!,title:'New scheduled lesson',message:lesson.title,type:'SCHEDULE',actionUrl:'/student/schedule'}))});return safeLesson(lesson);
  });
 }
 private async scope(user:LessonViewer):Promise<Prisma.LessonScheduleWhereInput>{
  if(user.role===Role.ADMIN)return {};if(user.role===Role.SCHOOL_ADMIN)return {schoolId:schoolIdFor(user)};
  if(user.role===Role.TUTOR)return {tutor:{userId:user.id}};
  if(user.role===Role.STUDENT){const student=await this.prisma.student.findUnique({where:{userId:user.id},select:{schoolId:true,grade:true,enrollmentStatus:true}});if(!student||student.enrollmentStatus!=='ACTIVE')return {id:{in:[]}};return {schoolId:student.schoolId,grade:student.grade};}
  throw new ForbiddenException('This account cannot access the timetable.');
 }
 async findAll(user:LessonViewer,filters:LessonQueryDto){
  const start=filters.startDate?this.date(filters.startDate):undefined,end=filters.endDate?this.date(filters.endDate):undefined;
  if(start&&end&&end<start)throw new BadRequestException('The end date must not be before the start date.');
  const now=new Date(),calendar=new Intl.DateTimeFormat('en-CA',{timeZone:'Africa/Nairobi',year:'numeric',month:'2-digit',day:'2-digit'}).format(now),time=new Intl.DateTimeFormat('en-GB',{timeZone:'Africa/Nairobi',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).format(now);
  const followUp:Prisma.LessonScheduleWhereInput=filters.followUp==='true'?{sessionRequired:true,actualStartedAt:null,status:'SCHEDULED',hasReportSubmitted:false,OR:[{date:{lt:new Date(calendar+'T00:00:00Z')}},{date:new Date(calendar+'T00:00:00Z'),endTime:{lte:time}}]}:{};
  const where:Prisma.LessonScheduleWhereInput={AND:[followUp,await this.scope(user),{
   schoolId:filters.schoolId,tutorId:filters.tutorId,grade:filters.grade,status:filters.status,
   date:{gte:start,lte:end},
  }]};
  const [items,total]=await this.prisma.$transaction([
   this.prisma.lessonSchedule.findMany({where,include:relations,orderBy:[{date:'asc'},{startTime:'asc'},{id:'asc'}],skip:(filters.page-1)*filters.pageSize,take:filters.pageSize}),
   this.prisma.lessonSchedule.count({where}),
  ]);
  return {items:items.map(l=>({...safeLesson(l),...(user.role===Role.STUDENT?{notes:null,curriculumTopic:'',learningObjectives:[],selectedProjectIds:[],selectedQuizIds:[]}:{}),session:sessionState(l)})),total,page:filters.page,pageSize:filters.pageSize,serverNow:new Date()};
 }
 async findById(user:LessonViewer,id:string){
  const lesson=await this.prisma.lessonSchedule.findFirst({where:{AND:[{id},await this.scope(user)]},include:relations});
  if(!lesson)throw new NotFoundException('Lesson not found.');return {...safeLesson(lesson),...(user.role===Role.STUDENT?{notes:null,curriculumTopic:'',learningObjectives:[],selectedProjectIds:[],selectedQuizIds:[]}:{}),session:sessionState(lesson),serverNow:new Date()};
 }
 async update(id:string,dto:UpdateLessonDto){
  for(const [key,value]of Object.entries(dto))if(value===null)throw new BadRequestException(key+' cannot be null.');
  dto=Object.fromEntries(Object.entries(dto).filter(([,value])=>value!==undefined)) as UpdateLessonDto;
  if(dto.status&&dto.status!==LessonStatus.SCHEDULED&&dto.status!==LessonStatus.CANCELLED)throw new BadRequestException('Use scheduled or cancelled status. Lesson completion will be handled through reporting.');
  return this.transaction(async tx=>{
   const existing=await tx.lessonSchedule.findUnique({where:{id}});if(!existing)throw new NotFoundException('Lesson not found.');
   if(existing.actualStartedAt)throw new ConflictException('A started lesson cannot be rescheduled or cancelled. Finish and report it instead.');
   if(existing.hasReportSubmitted)throw new ConflictException('Lessons with submitted reports cannot be rescheduled or cancelled.');
   const next={...existing,...dto,date:dto.date?this.date(dto.date):existing.date,location:(dto.location??existing.location).trim().replace(/\s+/g,' ')};
   await this.validate(tx,next,id);
   const changedCohort=next.schoolId!==existing.schoolId||next.grade!==existing.grade;
   const count=dto.expectedStudentCount??(changedCohort?await tx.student.count({where:{schoolId:next.schoolId,grade:next.grade,enrollmentStatus:'ACTIVE'}}):existing.expectedStudentCount);
   return safeLesson(await tx.lessonSchedule.update({where:{id},data:{...dto,date:next.date,location:next.location,expectedStudentCount:count},include:relations}));
  });
 }

 private async assigned(tx:Prisma.TransactionClient,id:string,user:LessonViewer){
  if(user.role!==Role.TUTOR)throw new ForbiddenException();
  const lesson=await tx.lessonSchedule.findFirst({where:{id,tutor:{userId:user.id}},include:relations});if(!lesson)throw new NotFoundException('Lesson not found.');
  const assignment=await tx.tutorSchoolAssignment.findFirst({where:{schoolId:lesson.schoolId,tutorId:lesson.tutorId,status:'ACTIVE',grades:{has:lesson.grade},school:{activeStatus:'ACTIVE'},tutor:{status:'ACTIVE',user:{isActive:true}}}});if(!assignment)throw new ForbiddenException('An active assignment to this school and grade is required.');return lesson;
 }
 async nextSession(user:LessonViewer){
  const now=new Date();const lessons=await this.prisma.lessonSchedule.findMany({where:{tutor:{userId:user.id,status:'ACTIVE'},school:{activeStatus:'ACTIVE'},status:{in:['SCHEDULED','IN_PROGRESS']},hasReportSubmitted:false},include:relations,orderBy:[{date:'asc'},{startTime:'asc'}]});
  const live=lessons.find(l=>l.actualStartedAt&&!l.actualEndedAt);const next=live||lessons.find(l=>sessionState(l,now).scheduledEndAt>now);return {serverNow:now,lesson:next?{...safeLesson(next),session:sessionState(next,now)}:null,notStarted:lessons.filter(l=>!l.actualStartedAt&&l.sessionRequired&&sessionState(l,now).scheduledEndAt<=now).length};
 }
 async workspace(user:LessonViewer,id:string){
  return this.transaction(async tx=>{const lesson=await this.assigned(tx,id,user);const [students,projects,quizzes]=await Promise.all([
   tx.student.findMany({where:{schoolId:lesson.schoolId,grade:lesson.grade,enrollmentStatus:'ACTIVE'},select:{id:true,name:true,admissionNumber:true},orderBy:{name:'asc'}}),
   tx.project.findMany({where:{schoolId:lesson.schoolId,grade:lesson.grade,reviewTutorId:lesson.tutorId,archived:false,studentId:null},select:{id:true,title:true,dueDate:true},orderBy:{dueDate:'asc'},take:20}),
   tx.quiz.findMany({where:{schoolId:lesson.schoolId,grade:lesson.grade,tutorId:lesson.tutorId},select:{id:true,title:true,published:true,closed:true},orderBy:{createdAt:'desc'},take:20}),
  ]);return {lesson:{...safeLesson(lesson),session:sessionState(lesson)},students,projects,quizzes,serverNow:new Date()};});
 }
 async start(user:LessonViewer,id:string){
  return this.transaction(async tx=>{const lesson=await this.assigned(tx,id,user),now=new Date();if(!sessionState(lesson,now).canStart)throw new ConflictException('Start is available only during the scheduled lesson window, before a session or report has been recorded.');
   const ongoing=await tx.lessonSchedule.findFirst({where:{tutorId:lesson.tutorId,id:{not:id},actualStartedAt:{not:null},actualEndedAt:null,status:'IN_PROGRESS'}});if(ongoing)throw new ConflictException('Finish your previous lesson before starting another.');
   const changed=await tx.lessonSchedule.update({where:{id},data:{actualStartedAt:now,status:'IN_PROGRESS',sessionRequired:true,accessCodeCipher:sealLessonCode(newLessonCode(),id)},include:relations});return {...safeLesson(changed),session:sessionState(changed,now),serverNow:now};});
 }
 async finish(user:LessonViewer,id:string){
  return this.transaction(async tx=>{const lesson=await this.assigned(tx,id,user),now=new Date();if(!sessionState(lesson,now).canFinish)throw new ConflictException('Finish is available after the scheduled end, for a started lesson that has not already been finished.');
   const changed=await tx.lessonSchedule.update({where:{id},data:{actualEndedAt:now,status:'COMPLETED',accessCodeCipher:null},include:relations});return {...changed,session:sessionState(changed,now),serverNow:now};});
 }
 async delete(id:string){
  return this.transaction(async tx=>{const lesson=await tx.lessonSchedule.findUnique({where:{id},include:{lessonReport:{select:{id:true}}}});if(!lesson)throw new NotFoundException('Lesson not found.');if(lesson.actualStartedAt)throw new ConflictException('A started lesson cannot be deleted. Its session history must be preserved.');if(lesson.lessonReport||lesson.hasReportSubmitted)throw new ConflictException('A lesson with a report cannot be deleted.');return safeLesson(await tx.lessonSchedule.delete({where:{id}}));});
 }
}
