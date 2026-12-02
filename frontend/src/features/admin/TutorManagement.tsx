import {RowActions} from '../../components/ui/RowActions';
import {RecordDeleteDialog} from '../../components/ui/RecordDeleteDialog';
import {Dialog} from '../../components/ui/Dialog';
import {useSearchParams} from 'react-router-dom';
import {FilterPanel} from '../../components/ui/FilterPanel';
import React,{useState} from 'react';
import {useApp} from '../../context/AppContext';
import {apiRequest} from '../../services/apiClient';
import {DataBoundary} from '../LivePages';
import {PageHeader} from '../../components/ui/PageHeader';
import {Button} from '../../components/ui/Button';
import {Input} from '../../components/ui/Input';
import {Select} from '../../components/ui/Select';
import {FormField} from '../../components/ui/FormField';
import type {Tutor} from '../../types';
const emptyForm={name:'',email:'',phone:'',password:'',bio:'',specialties:''};
export const TutorManagement:React.FC=()=>{
 const [deleteId,setDeleteId]=useState('');
 const {tutors,schools,refreshData}=useApp();
 const [params]=useSearchParams();const [unassigned,setUnassigned]=useState(params.get('unassigned')==='true'),[page,setPage]=useState(1),[viewId,setViewId]=useState('');const viewTutor=tutors.find(t=>t.id===viewId);
 const [form,setForm]=useState(emptyForm);
 const [showCreate,setShowCreate]=useState(params.get('create')==='true');
 const [assignmentTutor,setAssignmentTutor]=useState<Tutor|null>(null);
 const [schoolId,setSchoolId]=useState('');
 const [grades,setGrades]=useState<string[]>([]);
 const [search,setSearch]=useState('');
 const [busy,setBusy]=useState(false);
 const [error,setError]=useState('');
 const [success,setSuccess]=useState('');
 const selectedSchool=schools.find(s=>s.id===schoolId);
 const availableSchools=schools.filter(s=>s.activeStatus==='active');
 const reset=()=>{setForm(emptyForm);setSchoolId('');setGrades([]);setError('');};
 const create=async(e:React.FormEvent)=>{
  e.preventDefault();if(busy)return;setError('');setSuccess('');
  const specialties=[...new Set(form.specialties.split(',').map(s=>s.trim()).filter(Boolean))];
  if(!specialties.length){setError('Enter at least one specialty.');return;}
  if(schoolId&&!grades.length){setError('Select at least one grade for this school.');return;}
  if(new TextEncoder().encode(form.password).length>72){setError('Password must be at most 72 bytes.');return;}
  setBusy(true);
  try {
    await apiRequest('/tutors',{method:'POST',body:JSON.stringify({...form,specialties,...(schoolId?{schoolId,grades:grades.map(g=>g.toUpperCase().replace(' ','_'))}:{})})});
    setShowCreate(false);reset();setSuccess('Tutor account created. Share the email and password with the tutor; no email has been sent.');
    await refreshData();
  }catch(err){setError(err instanceof Error?err.message:'Unable to create tutor.');}
  finally{setBusy(false);}
 };
 const assign=async(e:React.FormEvent)=>{
  e.preventDefault();if(busy||!assignmentTutor)return;setError('');setSuccess('');
  if(!schoolId||!grades.length){setError('Choose a school and at least one grade.');return;}
  setBusy(true);
  try{
   await apiRequest('/tutors/'+assignmentTutor.id+'/assign-school',{method:'POST',body:JSON.stringify({schoolId,grades:grades.map(g=>g.toUpperCase().replace(' ','_')),subjectFocus:assignmentTutor.specialties})});
   setAssignmentTutor(null);setSchoolId('');setGrades([]);setSuccess('School assignment saved.');await refreshData();
  }catch(err){setError(err instanceof Error?err.message:'Unable to save assignment.');}finally{setBusy(false);}
 };
 const remove=async(tutorId:string,assignedSchoolId:string)=>{
  if(busy)return;setBusy(true);setError('');setSuccess('');
  try{await apiRequest('/tutors/'+tutorId+'/schools/'+assignedSchoolId,{method:'DELETE'});setSuccess('School assignment removed.');await refreshData();}
  catch(err){setError(err instanceof Error?err.message:'Unable to remove assignment.');}finally{setBusy(false);}
 };
 const schoolFields=<>
  <FormField label={showCreate?'School (optional)':'School'}><Select disabled={busy} value={schoolId} onChange={e=>{setSchoolId(e.target.value);setGrades([]);}}><option value="">{showCreate?'Assign later':'Choose a school'}</option>{availableSchools.map(s=><option key={s.id} value={s.id}>{s.name}</option>)}</Select></FormField>
  {selectedSchool&&<fieldset className="space-y-2"><legend className="text-sm font-semibold">Grades taught at {selectedSchool.name}</legend>{selectedSchool.gradesOffered.length===0?<p>No grades have been configured for this school.</p>:<div className="flex flex-wrap gap-4">{selectedSchool.gradesOffered.map(g=><label key={g} className="flex gap-2 items-center text-sm"><input type="checkbox" disabled={busy} checked={grades.includes(g)} onChange={e=>setGrades(old=>e.target.checked?[...old,g]:old.filter(x=>x!==g))}/>{g}</label>)}</div>}</fieldset>}
 </>;
 const filtered=tutors.filter(t=>(t.name+' '+t.email+' '+t.specialties.join(' ')).toLowerCase().includes(search.toLowerCase())&&(!unassigned||(t.status==='active'&&!t.assignedSchools.some(a=>a.status==='active'&&schools.some(s=>s.id===a.schoolId&&s.activeStatus==='active')))));const pages=Math.max(1,Math.ceil(filtered.length/15));const rows=filtered.slice((Math.min(page,pages)-1)*15,Math.min(page,pages)*15);
 return <DataBoundary><div className="space-y-6">
  <PageHeader title="Tutors" actions={<Button disabled={busy} onClick={()=>{reset();setSuccess('');setAssignmentTutor(null);setShowCreate(true);}}>Add tutor</Button>}/>
  {success&&<p role="status" className="p-3 rounded-lg bg-emerald-50 text-emerald-800">{success}</p>}
  {error&&<p role="alert" className="p-3 rounded-lg bg-red-50 text-red-700">{error}</p>}
  <Dialog isOpen={showCreate} onClose={()=>{if(!busy){setShowCreate(false);reset();}}} title="Add tutor" size="lg">{error&&<p role="alert" className="text-red-800">{error}</p>}<form onSubmit={create} className="space-y-4 rounded-xl border bg-white p-5">

   <div className="grid gap-4 sm:grid-cols-2">
    <FormField label="Full name" required><Input required maxLength={120} autoComplete="name" value={form.name} onChange={e=>setForm({...form,name:e.target.value})}/></FormField>
    <FormField label="Email" required><Input required type="email" autoComplete="off" value={form.email} onChange={e=>setForm({...form,email:e.target.value})}/></FormField>
    <FormField label="Phone"><Input type="tel" maxLength={40} value={form.phone} onChange={e=>setForm({...form,phone:e.target.value})}/></FormField>
    <FormField label="Password (at least 10 characters)" required><Input required type="password" minLength={10} maxLength={72} autoComplete="new-password" value={form.password} onChange={e=>setForm({...form,password:e.target.value})}/></FormField>
   </div>
   <FormField label="Specialties (comma-separated)" required><Input required value={form.specialties} onChange={e=>setForm({...form,specialties:e.target.value})}/></FormField>
   <FormField label="Biography"><textarea maxLength={2000} className="w-full rounded-md border p-2 text-sm" value={form.bio} onChange={e=>setForm({...form,bio:e.target.value})}/></FormField>
   {schoolFields}
   <div className="flex gap-3"><Button type="submit" isLoading={busy}>Create tutor</Button><Button type="button" variant="outline" disabled={busy} onClick={()=>{setShowCreate(false);reset();}}>Cancel</Button></div>
  </form></Dialog>
  {assignmentTutor&&<Dialog isOpen onClose={()=>{if(!busy){setAssignmentTutor(null);reset();}}} title={'Assign school: '+assignmentTutor.name} size="lg">{error&&<p role="alert" className="text-red-800">{error}</p>}<form onSubmit={assign} className="space-y-4 rounded-xl border bg-white p-5"><h2 className="font-bold">Assign school: {assignmentTutor.name}</h2>{schoolFields}<div className="flex gap-3"><Button type="submit" isLoading={busy}>Save assignment</Button><Button type="button" variant="outline" disabled={busy} onClick={()=>{setAssignmentTutor(null);reset();}}>Cancel</Button></div></form></Dialog>}
  <FilterPanel><div className="flex flex-wrap gap-4 items-end"><FormField label="Search tutors"><Input value={search} onChange={e=>{setSearch(e.target.value);setPage(1);}}/></FormField><label className="flex gap-2 pb-2 text-sm"><input type="checkbox" checked={unassigned} onChange={e=>{setUnassigned(e.target.checked);setPage(1);}}/>Unassigned active tutors only</label></div></FilterPanel>
  <div className="overflow-x-auto rounded-xl border bg-white"><table className="w-full text-left text-sm"><thead className="bg-surface-subtle"><tr>{['Tutor','Specialties','Assigned schools','Status','Actions'].map(h=><th key={h} className="px-4 py-3 font-semibold">{h}</th>)}</tr></thead><tbody>{rows.map(t=><tr key={t.id} className="border-t align-top"><td className="px-4 py-3"><p className="font-semibold">{t.name}</p><p className="text-xs text-content-muted">{t.email}</p></td><td className="px-4 py-3 max-w-48"><p className="line-clamp-2" title={t.specialties.join(', ')}>{t.specialties.join(', ')||'—'}</p></td><td className="px-4 py-3"><p className="max-w-64 line-clamp-2">{t.assignedSchools.filter(a=>a.status==='active').map(a=>a.schoolName).join(', ')||'Not assigned'}</p></td><td className="px-4 py-3 capitalize">{t.status.replaceAll('-',' ')}</td><td className="px-4 py-3"><RowActions label={'Actions for '+t.name} disabled={busy} items={[{label:'View details',onSelect:()=>setViewId(t.id)},{label:'Assign school',onSelect:()=>{reset();setViewId('');setAssignmentTutor(t);}},{label:'Delete',danger:true,onSelect:()=>setDeleteId(t.id)}]}/></td></tr>)}{!rows.length&&<tr><td colSpan={5} className="p-6 text-content-muted">No tutors match your filters.</td></tr>}</tbody></table></div>
  <div className="flex items-center justify-between text-sm"><span>{filtered.length} tutors</span>{pages>1&&<div className="flex items-center gap-3"><Button size="sm" variant="outline" disabled={page<=1} onClick={()=>setPage(p=>p-1)}>Previous</Button><span>{Math.min(page,pages)} / {pages}</span><Button size="sm" variant="outline" disabled={page>=pages} onClick={()=>setPage(p=>p+1)}>Next</Button></div>}</div>
  <Dialog isOpen={!!viewTutor} onClose={()=>{if(!busy)setViewId('');}} title={viewTutor?.name||'Tutor details'} size="lg">{viewTutor&&<><p>{viewTutor.email} · {viewTutor.phone||'No phone'}</p><p className="text-sm">{viewTutor.specialties.join(', ')}</p>{viewTutor.bio&&<p className="whitespace-pre-wrap text-sm">{viewTutor.bio}</p>}<h3 className="font-semibold">School assignments</h3>{error&&<p role="alert" className="text-red-800">{error}</p>}{viewTutor.assignedSchools.length?viewTutor.assignedSchools.map(a=><div key={a.id} className="flex flex-wrap justify-between gap-3 rounded-lg border p-3 text-sm"><div><p className="font-semibold">{a.schoolName}</p><p>{a.grades.join(', ')}</p></div><Button size="sm" variant="ghost" disabled={busy} onClick={()=>void remove(viewTutor.id,a.schoolId)}>Remove assignment</Button></div>):<p className="text-sm text-content-muted">No school assignments.</p>}</>}</Dialog>
 {deleteId&&<RecordDeleteDialog key={deleteId} kind="tutor" id={deleteId} onClose={()=>setDeleteId('')} onComplete={async message=>{setDeleteId('');setSuccess(message);await refreshData();}}/>}
 </div></DataBoundary>;
};
export const TutorAssignedSchools:React.FC=()=>{const {tutors}=useApp();const assignments=tutors[0]?.assignedSchools||[];return <DataBoundary><div className="space-y-5"><PageHeader title="My assigned schools"/>{assignments.length?<div className="space-y-3">{assignments.filter(a=>a.status==='active').map(a=><article key={a.id} className="rounded-xl border bg-white p-5"><h2 className="font-bold">{a.schoolName}</h2><p className="text-sm mt-2">{a.grades.join(', ')}</p><p className="text-sm mt-2 text-content-muted">{a.subjectFocus.join(', ')}</p></article>)}</div>:<p className="rounded-xl border bg-white p-6 text-content-muted">No schools have been assigned to you yet.</p>}</div></DataBoundary>;};
