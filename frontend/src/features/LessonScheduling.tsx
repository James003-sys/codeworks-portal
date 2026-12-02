import {sessionLabel} from './tutor/LessonSession';
import {Dialog} from '../components/ui/Dialog';
import {RowActions} from '../components/ui/RowActions';
import {useNavigate} from 'react-router-dom';
import {useSearchParams} from 'react-router-dom';
import {FilterPanel} from '../components/ui/FilterPanel';
import {Link} from 'react-router-dom';
import React,{useEffect,useRef,useState} from 'react';
import {useApp} from '../context/AppContext';
import {useAuth} from '../context/AuthContext';
import {apiRequest} from '../services/apiClient';
import {DataBoundary} from './LivePages';
import {PageHeader} from '../components/ui/PageHeader';
import {Button} from '../components/ui/Button';
import {Input} from '../components/ui/Input';
import {Select} from '../components/ui/Select';
import {FormField} from '../components/ui/FormField';
interface Lesson {
 sessionRequired?:boolean;actualStartedAt?:string|null;actualEndedAt?:string|null;learningObjectives?:string[];session?:{phase:string;canReport:boolean;canStart:boolean;canFinish:boolean};
 id:string;title:string;schoolId:string;tutorId:string;grade:string;date:string;startTime:string;endTime:string;location:string;curriculumTopic:string;notes:string|null;status:string;expectedStudentCount:number;hasReportSubmitted:boolean;
 school:{id:string;name:string;address:string};tutor:{id:string;user:{id:string;name:string}};
}
interface LessonList {items:Lesson[];total:number;page:number;pageSize:number;}
const today=()=>new Intl.DateTimeFormat('en-CA',{timeZone:'Africa/Nairobi',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
const gradeLabel=(g:string)=>g.replace('GRADE_','Grade ');
const dateLabel=(d:string)=>{const [year,month,day]=d.slice(0,10).split('-');return day+'/'+month+'/'+year;};
const blank=()=>({title:'',schoolId:'',grade:'',tutorId:'',date:today(),startTime:'',endTime:'',location:'',curriculumTopic:'',notes:'',learningObjectives:''});
export const LessonScheduling:React.FC=()=>{
 const {user}=useAuth();const {schools,tutors}=useApp();const isAdmin=user?.role==='admin',isTutor=user?.role==='tutor',isStudent=user?.role==='student',isSchool=user?.role==='school_admin';const navigate=useNavigate();const [selectedLesson,setSelectedLesson]=useState<Lesson|null>(null);const [params]=useSearchParams();const [followUp,setFollowUp]=useState(params.get('followUp')==='true');
 const [filters,setFilters]=useState({schoolId:'',grade:'',status:'',startDate:params.get('followUp')==='true'?'':today(),endDate:''});const [page,setPage]=useState(1);
 const [list,setList]=useState<LessonList>({items:[],total:0,page:1,pageSize:20});const [loading,setLoading]=useState(false),[loadError,setLoadError]=useState('');
 const [busy,setBusy]=useState(false),[error,setError]=useState(''),[success,setSuccess]=useState('');
 const [formOpen,setFormOpen]=useState(isAdmin&&params.get('create')==='true'),[editingId,setEditingId]=useState(''),[form,setForm]=useState(blank);
 const [saved,setSaved]=useState<Lesson|null>(null),[cancelId,setCancelId]=useState('');
 const sequence=useRef(0);const formRef=useRef<HTMLElement|null>(null);
 const selectedSchool=schools.find(s=>s.id===form.schoolId);
 const availableTutors=tutors.filter(t=>t.status==='active'&&t.assignedSchools.some(a=>a.schoolId===form.schoolId&&a.status==='active'&&a.grades.includes(gradeLabel(form.grade) as any)));
 const gradeOptions=[...new Set((filters.schoolId?schools.filter(s=>s.id===filters.schoolId):schools).flatMap(s=>s.gradesOffered))];
 const load=async()=>{
  const version=++sequence.current;setLoading(true);setLoadError('');
  const params=new URLSearchParams({page:String(page),pageSize:'20'});if(followUp)params.set('followUp','true');for(const [key,value]of Object.entries(filters))if(value)params.set(key,value);
  try{const data=await apiRequest<LessonList>('/lessons?'+params);if(version===sequence.current)setList(data);}
  catch(err){if(version===sequence.current)setLoadError(err instanceof Error?err.message:'Unable to load lessons.');}
  finally{if(version===sequence.current)setLoading(false);}
 };
 useEffect(()=>{void load();return()=>{++sequence.current;};},[user?.id,filters.schoolId,filters.grade,filters.status,filters.startDate,filters.endDate,page,followUp]);
 useEffect(()=>{if(formOpen)formRef.current?.scrollIntoView({behavior:'smooth',block:'start'});},[formOpen,editingId]);
 const filter=(key:keyof typeof filters,value:string)=>{setFilters(old=>({...old,[key]:value,...(key==='schoolId'?{grade:''}:{})}));setPage(1);};
 const openNew=()=>{setForm(blank());setEditingId('');setFormOpen(true);setError('');setSuccess('');setCancelId('');};
 const edit=(lesson:Lesson)=>{setForm({title:lesson.title,schoolId:lesson.schoolId,grade:lesson.grade,tutorId:lesson.tutorId,date:lesson.date.slice(0,10),startTime:lesson.startTime,endTime:lesson.endTime,location:lesson.location,curriculumTopic:lesson.curriculumTopic,notes:lesson.notes||'',learningObjectives:(lesson.learningObjectives||[]).join('\n')});setEditingId(lesson.id);setFormOpen(true);setError('');setSuccess('');setCancelId('');};
 const save=async(e:React.FormEvent)=>{
  e.preventDefault();if(busy)return;setError('');setSuccess('');
  if(!form.schoolId||!form.grade||!form.tutorId){setError('Choose a school, grade and assigned tutor.');return;}
  if(form.endTime<=form.startTime){setError('End time must be later than start time on the same day.');return;}
  setBusy(true);
  try{
   const data=await apiRequest<Lesson>('/lessons'+(editingId?'/'+editingId:''),{method:editingId?'PATCH':'POST',body:JSON.stringify({...form,learningObjectives:form.learningObjectives.split('\n').map(s=>s.trim()).filter(Boolean)})});
   setSaved(data);setSuccess(editingId?'Lesson updated.':'Lesson scheduled.');setFormOpen(false);setEditingId('');setForm(blank());await load();
  }catch(err){setError(err instanceof Error?err.message:'Unable to save lesson.');}finally{setBusy(false);}
 };
 const changeStatus=async(lesson:Lesson,status:'CANCELLED'|'SCHEDULED')=>{
  if(busy)return;setBusy(true);setError('');setSuccess('');
  try{const data=await apiRequest<Lesson>('/lessons/'+lesson.id,{method:'PATCH',body:JSON.stringify({status})});setSaved(data);setSuccess(status==='CANCELLED'?'Lesson cancelled.':'Lesson restored to the timetable.');setCancelId('');await load();}
  catch(err){setError(err instanceof Error?err.message:'Unable to update lesson.');}finally{setBusy(false);}
 };
 const pages=Math.max(1,Math.ceil(list.total/list.pageSize));
 const reportReady=(l:Lesson)=>!l.hasReportSubmitted&&(!l.sessionRequired||!!l.actualEndedAt)&&l.status!=='CANCELLED'&&Date.parse(l.date.slice(0,10)+'T'+l.endTime+':00+03:00')<=Date.now();
 return <DataBoundary><div className="space-y-6">
  <PageHeader title={isAdmin?'Lesson scheduling':'My timetable'} actions={isAdmin?<Button disabled={busy} onClick={openNew}>Schedule lesson</Button>:undefined}/>
  {error&&<p role="alert" className="rounded-lg bg-red-50 p-4 text-red-800">{error}</p>}
  {success&&<p role="status" className="rounded-lg bg-emerald-50 p-4 text-emerald-800">{success}</p>}
  {saved&&isAdmin&&<div className="rounded-xl border border-emerald-200 bg-white p-4 space-y-2"><p className="font-bold">{saved.title} — {saved.status.toLowerCase()}</p><p className="text-sm">{saved.school.name} · {gradeLabel(saved.grade)} · {saved.tutor.user.name}</p><p className="text-sm">{dateLabel(saved.date)} · {saved.startTime}–{saved.endTime} EAT · {saved.location}</p><Button variant="ghost" size="sm" onClick={()=>setSaved(null)}>Dismiss saved lesson</Button></div>}
  {formOpen&&isAdmin&&<section ref={formRef} className="rounded-xl border bg-white p-5 space-y-4 scroll-mt-20"><h2 className="font-bold text-lg">{editingId?'Edit lesson':'Schedule a lesson'}</h2><form onSubmit={save} className="space-y-4">
   <FormField label="Lesson title" required><Input aria-label="Lesson title" required disabled={busy} maxLength={160} value={form.title} onChange={e=>setForm({...form,title:e.target.value})}/></FormField>
   <div className="grid gap-4 sm:grid-cols-3">
    <FormField label="School" required><Select aria-label="Lesson school" required disabled={busy} value={form.schoolId} onChange={e=>setForm({...form,schoolId:e.target.value,grade:'',tutorId:''})}><option value="">Choose a school</option>{schools.filter(s=>s.activeStatus==='active').map(s=><option key={s.id} value={s.id}>{s.name}</option>)}</Select></FormField>
    <FormField label="Grade" required><Select aria-label="Lesson grade" required disabled={busy||!selectedSchool} value={form.grade} onChange={e=>setForm({...form,grade:e.target.value,tutorId:''})}><option value="">Choose a grade</option>{selectedSchool?.gradesOffered.map(g=><option key={g} value={g.toUpperCase().replace(' ','_')}>{g}</option>)}</Select></FormField>
    <FormField label="Tutor" required><Select aria-label="Lesson tutor" required disabled={busy||!form.grade} value={form.tutorId} onChange={e=>setForm({...form,tutorId:e.target.value})}><option value="">Choose an assigned tutor</option>{availableTutors.map(t=><option key={t.id} value={t.id}>{t.name}</option>)}</Select></FormField>
   </div>
   {form.grade&&availableTutors.length===0&&<p className="text-sm text-amber-900">Assign an active tutor to this school and grade in Tutors before scheduling.</p>}
   <div className="grid gap-4 sm:grid-cols-3">
    <FormField label="Date" required><Input aria-label="Lesson date" type="date" required disabled={busy} value={form.date} onChange={e=>setForm({...form,date:e.target.value})}/></FormField>
    <FormField label="Start time (EAT)" required><Input aria-label="Lesson start time" type="time" required disabled={busy} value={form.startTime} onChange={e=>setForm({...form,startTime:e.target.value})}/></FormField>
    <FormField label="End time (EAT)" required><Input aria-label="Lesson end time" type="time" required disabled={busy} value={form.endTime} onChange={e=>setForm({...form,endTime:e.target.value})}/></FormField>
   </div>
   <FormField label="Room / location" required><Input aria-label="Lesson location" required disabled={busy} maxLength={120} value={form.location} onChange={e=>setForm({...form,location:e.target.value})}/></FormField>
   <FormField label="Curriculum topic" required><Input aria-label="Curriculum topic" required disabled={busy} maxLength={500} value={form.curriculumTopic} onChange={e=>setForm({...form,curriculumTopic:e.target.value})}/></FormField>
   <FormField label="Learning objectives (one per line)"><textarea aria-label="Scheduled learning objectives" className="w-full rounded-md border p-2 text-sm" rows={3} maxLength={15000} disabled={busy} value={form.learningObjectives} onChange={e=>setForm({...form,learningObjectives:e.target.value})}/></FormField>
   <FormField label="Lesson notes (visible on the timetable)"><textarea aria-label="Lesson notes" className="w-full rounded-md border p-2 text-sm" disabled={busy} maxLength={3000} value={form.notes} onChange={e=>setForm({...form,notes:e.target.value})}/></FormField>
   <p className="text-sm text-content-muted">Tutor, room and school-grade overlaps are checked when saving. Lessons must start and end on the same day. Enrolled student count is recorded automatically.</p>
   <div className="flex gap-3"><Button type="submit" isLoading={busy}>{editingId?'Save changes':'Schedule lesson'}</Button><Button type="button" variant="outline" disabled={busy} onClick={()=>{setFormOpen(false);setEditingId('');setError('');}}>Close form</Button></div>
  </form></section>}
  {user?.role!=='student'&&<label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={followUp} onChange={e=>{setFollowUp(e.target.checked);setFilters(f=>({...f,startDate:'',endDate:'',status:''}));setPage(1);}}/>Show lessons that ended without a recorded start</label>}
  <FilterPanel compact><section className="space-y-4"><h2 className="font-bold">{isAdmin?'School timetable':'My lessons'}</h2>
   <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
    {user?.role!=='student'&&<><FormField label="School filter"><Select aria-label="Filter lessons by school" disabled={busy} value={filters.schoolId} onChange={e=>filter('schoolId',e.target.value)}><option value="">{isAdmin?'All schools':'My assigned schools'}</option>{schools.map(s=><option key={s.id} value={s.id}>{s.name}</option>)}</Select></FormField><FormField label="Grade filter"><Select aria-label="Filter lessons by grade" disabled={busy} value={filters.grade} onChange={e=>filter('grade',e.target.value)}><option value="">All grades</option>{gradeOptions.map(g=><option key={g} value={g.toUpperCase().replace(' ','_')}>{g}</option>)}</Select></FormField></>}
    <FormField label="From date"><Input aria-label="Filter lessons from date" disabled={busy} type="date" value={filters.startDate} onChange={e=>filter('startDate',e.target.value)}/></FormField>
    <FormField label="To date"><Input aria-label="Filter lessons to date" disabled={busy} type="date" value={filters.endDate} onChange={e=>filter('endDate',e.target.value)}/></FormField>
    <FormField label="Status"><Select aria-label="Filter lessons by status" disabled={busy} value={filters.status} onChange={e=>filter('status',e.target.value)}><option value="">All statuses</option><option value="SCHEDULED">Scheduled</option><option value="CANCELLED">Cancelled</option><option value="COMPLETED">Completed</option><option value="IN_PROGRESS">In progress</option></Select></FormField>
   </div>
   <div className="flex flex-wrap gap-3"><Button size="sm" variant="outline" disabled={busy} onClick={()=>{setFilters({schoolId:'',grade:'',status:'',startDate:'',endDate:''});setPage(1);}}>All dates / clear filters</Button><Button size="sm" variant="outline" disabled={busy||loading} onClick={()=>void load()}>Refresh timetable</Button></div>
  </section></FilterPanel>
  {loading?<p role="status">Loading lessons...</p>:loadError?<div role="alert" className="rounded-lg bg-red-50 p-4 text-red-800">{loadError}<Button variant="outline" size="sm" onClick={()=>void load()}>Try again</Button></div>:<>
   <p className="text-sm text-content-muted">{list.total} lesson{list.total===1?'':'s'} match your filters.</p>
   {list.items.length===0?<p className="rounded-xl border bg-white p-6 text-content-muted">No lessons found. {isAdmin?'Schedule a lesson or adjust your filters.':'Your scheduled lessons will appear here.'}</p> :(isTutor||isStudent||isSchool)?<div className="overflow-x-auto rounded-xl border bg-white"><table className="w-full text-left text-sm"><thead className="bg-surface-subtle"><tr>{['Date / time (EAT)','Lesson','School / grade','Status','Actions'].map(h=><th key={h} className="p-3">{h}</th>)}</tr></thead><tbody>{list.items.map(l=><tr key={l.id} className="border-t"><td className="p-3 whitespace-nowrap">{dateLabel(l.date)}<span className="block text-xs text-content-muted">{l.startTime}–{l.endTime}</span></td><td className="p-3 font-semibold">{l.title}<span className="block text-xs font-normal text-content-muted">{l.curriculumTopic}</span></td><td className="p-3">{l.school.name}<span className="block text-xs">{gradeLabel(l.grade)}</span></td><td className="p-3"><span className="rounded-full bg-slate-100 px-2 py-1 text-xs">{l.session?sessionLabel(l.session.phase):l.status.toLowerCase().replaceAll('_',' ')}</span></td><td className="p-3"><RowActions label={'Actions for '+l.title} items={[{label:'View lesson',onSelect:()=>setSelectedLesson(l)},...(isStudent&&l.actualStartedAt&&!l.actualEndedAt?[{label:'Join / open lesson',onSelect:()=>navigate('/student/lessons/'+l.id)}]:[]),...(isTutor?[{label:l.session?.canStart?'Start lesson':l.actualStartedAt?'Resume lesson workspace':'Open lesson workspace',onSelect:()=>navigate('/portal/lessons/'+l.id+'/session')}]:[]),...(isTutor&&reportReady(l)?[{label:'Record attendance & report',onSelect:()=>navigate('/portal/reports?lessonId='+l.id)}]:[])]}/></td></tr>)}</tbody></table></div>:<div className="space-y-4">{list.items.map(lesson=><article key={lesson.id} className="rounded-xl border bg-white p-5 space-y-3">
    <div className="flex flex-wrap justify-between gap-3"><h3 className="font-bold text-lg">{lesson.title}</h3><span className={'rounded-full px-3 py-1 text-xs font-semibold '+(lesson.status==='CANCELLED'?'bg-red-50 text-red-800':'bg-emerald-50 text-emerald-800')}>{lesson.session?sessionLabel(lesson.session.phase):lesson.status.toLowerCase().replace('_',' ')}</span></div>
    <p className="font-semibold">{dateLabel(lesson.date)} · {lesson.startTime}–{lesson.endTime} EAT</p><p className="text-sm">{lesson.school.name} · {gradeLabel(lesson.grade)} · {lesson.location}</p><p className="text-sm">Tutor: {lesson.tutor.user.name}</p><p className="text-sm">Topic: {lesson.curriculumTopic}</p>{isAdmin&&<p className="text-xs text-content-muted">Students enrolled when scheduled: {lesson.expectedStudentCount}</p>}{lesson.notes&&<p className="text-sm whitespace-pre-wrap">{lesson.notes}</p>}
    {lesson.actualStartedAt&&<p className="text-xs text-content-muted">Actual start: {new Date(lesson.actualStartedAt).toLocaleString('en-KE',{timeZone:'Africa/Nairobi'})} EAT{lesson.actualEndedAt?' · Actual finish: '+new Date(lesson.actualEndedAt).toLocaleString('en-KE',{timeZone:'Africa/Nairobi'})+' EAT':''}</p>}
    {user?.role==='tutor'&&!lesson.hasReportSubmitted&&lesson.status!=='CANCELLED'&&Date.parse(lesson.date.slice(0,10)+'T'+lesson.endTime+':00+03:00')<=Date.now()&&<Link className="inline-block text-sm font-semibold text-forest-700 underline" to={'/portal/reports?lessonId='+lesson.id}>Record attendance & report</Link>}
    {isAdmin&&!lesson.hasReportSubmitted&&!lesson.actualStartedAt&&<div className="flex flex-wrap gap-3"><Button size="sm" variant="outline" disabled={busy} onClick={()=>edit(lesson)}>Edit lesson</Button>{lesson.status==='CANCELLED'?<Button size="sm" disabled={busy} onClick={()=>void changeStatus(lesson,'SCHEDULED')}>Restore lesson</Button>:cancelId===lesson.id?<><span className="text-sm self-center">Cancel this lesson?</span><Button size="sm" variant="danger" disabled={busy} onClick={()=>void changeStatus(lesson,'CANCELLED')}>Confirm cancellation</Button><Button size="sm" variant="ghost" disabled={busy} onClick={()=>setCancelId('')}>Keep lesson</Button></>:<Button size="sm" variant="ghost" disabled={busy} onClick={()=>setCancelId(lesson.id)}>Cancel lesson</Button>}</div>}
   </article>)}</div>}
   {pages>1&&<div className="flex items-center gap-3"><Button size="sm" variant="outline" disabled={page<=1||busy} onClick={()=>setPage(p=>p-1)}>Previous</Button><span className="text-sm">Page {page} of {pages}</span><Button size="sm" variant="outline" disabled={page>=pages||busy} onClick={()=>setPage(p=>p+1)}>Next</Button></div>}
  </>}
 {(isTutor||isStudent||isSchool)&&selectedLesson&&<Dialog isOpen title={selectedLesson.title} onClose={()=>setSelectedLesson(null)} size="lg" initialFocus="heading"><dl className="grid gap-4 sm:grid-cols-2 text-sm">{[['School',selectedLesson.school.name],['Grade',gradeLabel(selectedLesson.grade)],['Date',dateLabel(selectedLesson.date)],['Time (EAT)',selectedLesson.startTime+'–'+selectedLesson.endTime],['Location',selectedLesson.location],['Status',selectedLesson.status.toLowerCase().replaceAll('_',' ')],['Topic',selectedLesson.curriculumTopic||'Available through lesson access']].map(([k,v])=><div key={k}><dt className="text-content-muted">{k}</dt><dd className="font-semibold">{v}</dd></div>)}</dl>{selectedLesson.actualStartedAt&&<p className="mt-4 text-sm">Actual start: {new Date(selectedLesson.actualStartedAt).toLocaleString('en-KE',{timeZone:'Africa/Nairobi'})}{selectedLesson.actualEndedAt?' · Finish: '+new Date(selectedLesson.actualEndedAt).toLocaleString('en-KE',{timeZone:'Africa/Nairobi'}):''}</p>}{isStudent&&selectedLesson.actualStartedAt&&!selectedLesson.actualEndedAt&&<Link className="mt-4 inline-block font-semibold text-forest-700 underline" to={'/student/lessons/'+selectedLesson.id}>Join / open lesson</Link>}{isTutor&&<Link className="mt-4 inline-block font-semibold text-forest-700 underline" to={'/portal/lessons/'+selectedLesson.id+'/session'}>Open lesson workspace</Link>}{selectedLesson.notes&&<p className="mt-4 whitespace-pre-wrap text-sm">{selectedLesson.notes}</p>}{isTutor&&reportReady(selectedLesson)&&<Link className="mt-5 inline-block font-semibold text-forest-700 underline" to={'/portal/reports?lessonId='+selectedLesson.id}>Record attendance & report</Link>}</Dialog>}
 </div></DataBoundary>;
};
