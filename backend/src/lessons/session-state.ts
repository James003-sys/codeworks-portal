import {LessonStatus} from '@prisma/client';
export function sessionState(l:{date:Date;startTime:string;endTime:string;status:LessonStatus;actualStartedAt:Date|null;actualEndedAt:Date|null;hasReportSubmitted:boolean;sessionRequired:boolean;lessonReport?:{status:string}|null},now=new Date()){
 const start=new Date(l.date.toISOString().slice(0,10)+'T'+l.startTime+':00+03:00'),end=new Date(l.date.toISOString().slice(0,10)+'T'+l.endTime+':00+03:00');
 const report=l.lessonReport?.status;
 const phase=l.status==='CANCELLED'?'CANCELLED':report==='APPROVED'?'REPORT_APPROVED':report==='NEEDS_REVISION'?'REVISION_REQUIRED':l.hasReportSubmitted?'REPORT_AWAITING_REVIEW':l.actualEndedAt?'AWAITING_REPORT':l.actualStartedAt?(now>=end?'FINISH_REQUIRED':'IN_PROGRESS'):now>=end?'NOT_STARTED':now>=start?'DUE':'UPCOMING';
 return {phase,scheduledStartAt:start,scheduledEndAt:end,canStart:l.status==='SCHEDULED'&&!l.actualStartedAt&&!l.hasReportSubmitted&&now>=start&&now<end,canFinish:!!l.actualStartedAt&&!l.actualEndedAt&&!l.hasReportSubmitted&&now>=end&&l.status!=='CANCELLED',canReport:!l.hasReportSubmitted&&l.status!=='CANCELLED'&&now>=end&&(!l.sessionRequired||!!l.actualEndedAt),isLate:!!l.actualStartedAt&&l.actualStartedAt>start};
}
