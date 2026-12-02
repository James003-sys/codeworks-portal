import {Injectable,BadRequestException,ConflictException,ForbiddenException,NotFoundException} from '@nestjs/common';
import {Prisma,Role,GradeLevel} from '@prisma/client';
import {PrismaService} from '../prisma/prisma.service';
import {DraftDto,QuizDto,QuizStatusDto,AnswersDto,LearningQuery} from './learning.dto';
export interface Viewer{id:string;role:Role;}
interface Question{prompt:string;options:string[];correctIndex:number;explanation:string;}
@Injectable()
export class LearningService {
 constructor(private prisma:PrismaService){}
 private async assignment(tx:Prisma.TransactionClient,u:Viewer,schoolId:string,grade:GradeLevel){
  if(u.role!==Role.TUTOR)throw new ForbiddenException();
  const a=await tx.tutorSchoolAssignment.findFirst({where:{schoolId,grades:{has:grade},status:'ACTIVE',tutor:{userId:u.id,status:'ACTIVE',user:{isActive:true}},school:{activeStatus:'ACTIVE',gradesOffered:{has:grade}}}});
  if(!a)throw new ForbiddenException('An active assignment to this school and grade is required.');return a;
 }
 private questions(value:unknown[]):Question[]{return value.map((v:any)=>{
  if(!v||typeof v!=='object'||Array.isArray(v)||Object.keys(v).some(k=>!['prompt','options','correctIndex','explanation'].includes(k))||typeof v.prompt!=='string'||!v.prompt.trim()||v.prompt.length>2000||!Array.isArray(v.options)||v.options.length<2||v.options.length>6||v.options.some((s:any)=>typeof s!=='string'||!s.trim()||s.length>1000)||new Set(v.options.map((s:string)=>s.trim())).size!==v.options.length||!Number.isInteger(v.correctIndex)||v.correctIndex<0||v.correctIndex>=v.options.length||typeof v.explanation!=='string'||v.explanation.length>3000)throw new BadRequestException('Each question needs a prompt, 2–6 distinct options, a valid correct answer and an explanation of at most 3000 characters.');
  return {prompt:v.prompt.trim(),options:v.options.map((s:string)=>s.trim()),correctIndex:v.correctIndex,explanation:v.explanation.trim()};
 });}
 async drafts(u:Viewer){return this.prisma.sandboxDraft.findMany({where:{userId:u.id},orderBy:{updatedAt:'desc'},take:100});}
 async saveDraft(u:Viewer,d:DraftDto,id?:string){
  if(u.role!==Role.STUDENT)throw new ForbiddenException();
  if(id){const result=await this.prisma.sandboxDraft.updateMany({where:{id,userId:u.id},data:d});if(!result.count)throw new NotFoundException('Draft not found.');return this.prisma.sandboxDraft.findUnique({where:{id}});}
  return this.prisma.$transaction(async tx=>{if(await tx.sandboxDraft.count({where:{userId:u.id}})>=100)throw new BadRequestException('Keep up to 100 drafts. Delete an unused draft first.');return tx.sandboxDraft.create({data:{...d,userId:u.id}});},{isolationLevel:'Serializable'});
 }
 async deleteDraft(u:Viewer,id:string){const result=await this.prisma.sandboxDraft.deleteMany({where:{id,userId:u.id}});if(!result.count)throw new NotFoundException('Draft not found.');return {deleted:true};}
 async createQuiz(u:Viewer,d:QuizDto){
  const questions=this.questions(d.questions);if(d.dueAt&&new Date(d.dueAt)<=new Date())throw new BadRequestException('Choose a future deadline.');
  return this.prisma.$transaction(async tx=>{const a=await this.assignment(tx,u,d.schoolId,d.grade);return tx.quiz.create({data:{title:d.title,topic:d.topic,schoolId:d.schoolId,grade:d.grade,tutorId:a.tutorId,questions:questions as unknown as Prisma.InputJsonValue,dueAt:d.dueAt?new Date(d.dueAt):null}});});
 }
 private async scope(u:Viewer):Promise<Prisma.QuizWhereInput>{
  if(u.role===Role.TUTOR)return {tutor:{userId:u.id}};
  if(u.role!==Role.STUDENT)throw new ForbiddenException();
  const s=await this.prisma.student.findUnique({where:{userId:u.id}});if(!s)throw new NotFoundException('Student profile not found.');
  return {OR:[{attempts:{some:{studentId:s.id}}},...(s.enrollmentStatus==='ACTIVE'?[{schoolId:s.schoolId,grade:s.grade,published:true,school:{activeStatus:'ACTIVE' as const}}]:[])]};
 }
 async quizzes(u:Viewer,q:LearningQuery){
  if(q.view&&u.role!==Role.STUDENT)throw new ForbiddenException();
  const now=new Date();const view:Prisma.QuizWhereInput=q.view==='completed'?{attempts:{some:{student:{userId:u.id}}}}:q.view?{attempts:{none:{student:{userId:u.id}}},...(q.view==='available'?{published:true,closed:false,OR:[{dueAt:null},{dueAt:{gte:now}}]}:{OR:[{closed:true},{dueAt:{lt:now}}]})}:{};
  const where:Prisma.QuizWhereInput={AND:[await this.scope(u),view]};const [rows,total]=await this.prisma.$transaction([this.prisma.quiz.findMany({where,select:{id:true,title:true,topic:true,school:{select:{name:true}},grade:true,published:true,closed:true,dueAt:true,_count:{select:{attempts:true}},attempts:u.role===Role.STUDENT?{where:{student:{userId:u.id}},select:{score:true,total:true,submittedAt:true}}:false},orderBy:{createdAt:'desc'},skip:(q.page-1)*q.pageSize,take:q.pageSize}),this.prisma.quiz.count({where})]);
  // Students must never receive class attempt counts.
  return {items:rows.map(row=>u.role===Role.STUDENT?{...row,_count:undefined}:row),total,page:q.page,pageSize:q.pageSize};
 }
 async results(u:Viewer){
  if(u.role!==Role.STUDENT)throw new ForbiddenException();
  const items=await this.prisma.quizAttempt.findMany({where:{student:{userId:u.id}},select:{id:true,score:true,total:true,submittedAt:true,quiz:{select:{id:true,title:true,topic:true,grade:true,school:{select:{name:true}}}}},orderBy:{submittedAt:'desc'}});
  const total=items.reduce((n,a)=>n+a.total,0),correct=items.reduce((n,a)=>n+a.score,0);return {items,summary:{completed:items.length,correct,total,percentage:total?Math.round(correct/total*10000)/100:null}};
 }
 async quiz(u:Viewer,id:string){
  const q=await this.prisma.quiz.findFirst({where:{AND:[{id},await this.scope(u)]},include:{school:{select:{name:true}},tutor:{select:{user:{select:{name:true}}}},attempts:u.role===Role.STUDENT?{where:{student:{userId:u.id}}}:{include:{student:{select:{name:true,admissionNumber:true}}}}}});
  if(!q)throw new NotFoundException('Quiz not found.');const questions=q.questions as unknown as Question[];
  return {...q,questions:u.role===Role.TUTOR||q.attempts.length?questions:questions.map(({prompt,options})=>({prompt,options}))};
 }
 async status(u:Viewer,id:string,d:QuizStatusDto){
  if(Object.values(d).some(v=>v===null))throw new BadRequestException('Status values cannot be null.');
  return this.prisma.$transaction(async tx=>{
   const q=await tx.quiz.findFirst({where:{id,tutor:{userId:u.id}}});if(!q)throw new NotFoundException('Quiz not found.');await this.assignment(tx,u,q.schoolId,q.grade);
   if(d.published===false&&q.published)throw new BadRequestException('Published questions are permanent. Close the quiz instead.');
   if((d.published||d.closed===false)&&q.dueAt&&q.dueAt<=new Date())throw new BadRequestException('This quiz deadline has passed. Create a new quiz.');
   const result=await tx.quiz.update({where:{id},data:d});
   if(d.published&&!q.published){const students=await tx.student.findMany({where:{schoolId:q.schoolId,grade:q.grade,enrollmentStatus:'ACTIVE',userId:{not:null}},select:{userId:true}});await tx.notification.createMany({data:students.map(s=>({targetUserId:s.userId!,title:'New topic quiz',message:q.title,type:'SYSTEM',actionUrl:'/student/quizzes'}))});}
   return result;
  },{isolationLevel:'Serializable'});
 }
 async submit(u:Viewer,id:string,d:AnswersDto){
  try{return await this.prisma.$transaction(async tx=>{
   const s=await tx.student.findUnique({where:{userId:u.id}});if(!s||s.enrollmentStatus!=='ACTIVE')throw new ForbiddenException('Active enrollment is required.');
   const q=await tx.quiz.findFirst({where:{id,schoolId:s.schoolId,grade:s.grade,published:true,school:{activeStatus:'ACTIVE'}}});if(!q)throw new NotFoundException('Quiz not found.');if(q.closed||(q.dueAt&&q.dueAt<new Date()))throw new ConflictException('This quiz is closed.');
   const questions=q.questions as unknown as Question[];if(d.answers.length!==questions.length||d.answers.some((a,i)=>a>=questions[i].options.length))throw new BadRequestException('Answer every question with a valid option.');
   const score=d.answers.reduce((n,a,i)=>n+(a===questions[i].correctIndex?1:0),0);
   const attempt=await tx.quizAttempt.create({data:{quizId:id,studentId:s.id,answers:d.answers,score,total:questions.length}});
   await tx.notification.create({data:{targetUserId:u.id,title:'Quiz result saved',message:q.title+': '+score+'/'+questions.length,type:'SYSTEM',actionUrl:'/student/quizzes'}});
   return attempt;
  },{isolationLevel:'Serializable'});}catch(e){if(['P2002','P2034'].includes((e as any).code))throw new ConflictException('This quiz was already submitted or changed. Refresh to see its current state.');throw e;}
 }
}
