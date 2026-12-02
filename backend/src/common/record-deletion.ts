import {ConflictException,NotFoundException} from '@nestjs/common';
import {Prisma} from '@prisma/client';
import {PrismaService} from '../prisma/prisma.service';
export type RecordKind='tutor'|'student';
const account={name:true,id:true,role:true,isActive:true,managedSchoolId:true,tutor:{select:{id:true}},student:{select:{id:true}},_count:{select:{activityLogs:true,notifications:true,sandboxDrafts:true,notificationReads:true}}} as const;
export async function deletionCheck(db:Prisma.TransactionClient,kind:RecordKind,id:string){
 let counts:Record<string,number>,name:string,user:Prisma.UserGetPayload<{select:typeof account}>|null,status:string;
 if(kind==='tutor'){
  const row=await db.tutor.findUnique({where:{id},include:{user:{select:account},_count:{select:{schoolAssignments:true,lessonSchedules:true,lessonReports:true,codeReviews:true,tutorRatings:true,students:true,assignedProjects:true,quizzes:true}}}});
  if(!row)throw new NotFoundException('Tutor not found.');name=row.user.name;user=row.user;status=row.status;
  counts={'School assignments':row._count.schoolAssignments,'Scheduled lessons':row._count.lessonSchedules,'Lesson reports':row._count.lessonReports,'Project reviews':row._count.codeReviews,'Tutor ratings':row._count.tutorRatings,'Assigned students':row._count.students,'Assigned projects':row._count.assignedProjects,'Quizzes':row._count.quizzes};
  if(user.role!=='TUTOR'||user.student||user.managedSchoolId)counts['Other account responsibilities']=1;
 }else{
  const row=await db.student.findUnique({where:{id},include:{user:{select:account},_count:{select:{attendanceRecords:true,lessonPerformances:true,performanceRecords:true,projectSubmissions:true,projects:true,homeAssignments:true,quizAttempts:true,lessonAccess:true}}}});
  if(!row)throw new NotFoundException('Student not found.');name=row.name;user=row.user;status=row.enrollmentStatus;
  counts={'Lesson access history':row._count.lessonAccess,'Attendance history':row._count.attendanceRecords,'Lesson performance':row._count.lessonPerformances,'Performance records':row._count.performanceRecords,'Project submissions':row._count.projectSubmissions,'Assigned personal projects':row._count.projects,'Home assignments':row._count.homeAssignments,'Quiz attempts':row._count.quizAttempts,'Class enrollment':row.classId?1:0};
  if(user&&(user.role!=='STUDENT'||user.tutor||user.managedSchoolId))counts['Other account responsibilities']=1;
 }
 if(user){counts['Account activity']=user._count.activityLogs;counts['Notifications']=user._count.notifications;counts['Saved code drafts']=user._count.sandboxDrafts;counts['Notification history']=user._count.notificationReads;}
 const reasons=Object.entries(counts).filter(([,count])=>count>0).map(([label,count])=>label+': '+count);
 return {id,name,status,userId:user?.id||null,isActive:user?.isActive??false,canDelete:reasons.length===0,reasons,counts};
}
export async function deleteUnused(prisma:PrismaService,kind:RecordKind,id:string){
 try{return await prisma.$transaction(async tx=>{const check=await deletionCheck(tx,kind,id);if(!check.canDelete)throw new ConflictException('This '+kind+' has linked records. '+(kind==='tutor'?'Deactivate sign-in':'Withdraw the student')+' instead to preserve history.');
  if(kind==='tutor')await tx.tutor.delete({where:{id}});else await tx.student.delete({where:{id}});
  if(check.userId)await tx.user.delete({where:{id:check.userId}});
  return {message:'Unused '+kind+' and its login deleted.'};
 },{isolationLevel:'Serializable'});}catch(e){const code=(e as {code?:string}).code;if(['P2003','P2034'].includes(code||''))throw new ConflictException('Linked records changed while deleting. Refresh and try again.');if(code==='P2025')throw new NotFoundException('Record no longer exists.');throw e;}
}
