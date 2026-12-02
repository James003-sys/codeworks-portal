import {RowActions} from '../../components/ui/RowActions';
import {RecordDeleteDialog} from '../../components/ui/RecordDeleteDialog';
import {useSearchParams} from 'react-router-dom';
import {Dialog} from '../../components/ui/Dialog';
import {SchoolStudentEditor} from '../school/SchoolStudentEditor';
import {FilterPanel} from '../../components/ui/FilterPanel';
import React,{useEffect,useState} from 'react';
import {useApp} from '../../context/AppContext';
import {apiRequest} from '../../services/apiClient';
import {DataBoundary} from '../LivePages';
import {PageHeader} from '../../components/ui/PageHeader';
import {Button} from '../../components/ui/Button';
import {Input} from '../../components/ui/Input';
import {Select} from '../../components/ui/Select';
import {FormField} from '../../components/ui/FormField';
import type {Student} from '../../types';
const fieldLabels={name:'Student name',admissionNumber:'Admission number',username:'Username (optional)',grade:'Grade',email:'Student email (optional)',gender:'Gender (optional)',guardianName:'Guardian name (optional)',guardianEmail:'Guardian email (optional)',guardianPhone:'Guardian phone (optional)'};
type Field=keyof typeof fieldLabels;
interface Scan {uploadId:string;headers:string[];mapping:Partial<Record<Field,number>>;totalRows:number;sheetNames:string[];sheetName:string;}
interface Row {rowNumber:number;data:Record<Field,string>;errors:string[];warnings:string[];}
interface Preview {previewId:string;schoolName:string;totalRows:number;validRows:number;invalidRows:number;warningRows:number;rows:Row[];expiresAt:string;}
interface Credential {studentId:string;name:string;admissionNumber:string;username:string;email:string;password:string;}
interface Result {count:number;schoolName:string;credentials:Credential[];}
const blank={name:'',admissionNumber:'',username:'',email:'',password:'',gender:'',guardianName:'',guardianEmail:'',guardianPhone:''};
function downloadCsv(filename:string,rows:string[][]){
 const quote=(value:string)=>{let s=String(value??'');if(/^[=+@\-\t\r]/.test(s))s="'"+s;return '"'+s.replaceAll('"','""')+'"';};
 const blob=new Blob(['\uFEFF'+rows.map(row=>row.map(quote).join(',')).join('\r\n')],{type:'text/csv;charset=utf-8;'});
 const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=filename;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
}
export const StudentManagement:React.FC=()=>{
 const {students,schools,tutors,refreshData,currentRole}=useApp();
 const studentPath=currentRole==='school_admin'?'/school/students':'/students';
 const [directoryPage,setDirectoryPage]=useState(1);
 const [editing,setEditing]=useState(''),[editingBusy,setEditingBusy]=useState(false),[deleteId,setDeleteId]=useState(''),[resetConfirmed,setResetConfirmed]=useState(false);
 const editingStudent=students.find(s=>s.id===editing);
 const [params]=useSearchParams();
 const [mode,setMode]=useState<'directory'|'single'|'bulk'>(params.get('create')==='true'?'single':params.get('upload')==='true'?'bulk':'directory');
 const [schoolId,setSchoolId]=useState(''),[grade,setGrade]=useState(''),[tutorId,setTutorId]=useState('');
 const [form,setForm]=useState(blank);
 const [file,setFile]=useState<File|null>(null),[scan,setScan]=useState<Scan|null>(null),[headerRow,setHeaderRow]=useState(1),[scannedHeaderRow,setScannedHeaderRow]=useState(1);
 const [mapping,setMapping]=useState<Partial<Record<Field,number>>>({});
 const [preview,setPreview]=useState<Preview|null>(null),[confirmed,setConfirmed]=useState(false),[page,setPage]=useState(1),[errorsOnly,setErrorsOnly]=useState(false);
 const [result,setResult]=useState<Result|null>(null),[busy,setBusy]=useState(false),[error,setError]=useState(''),[success,setSuccess]=useState('');
 const [search,setSearch]=useState(''),[filterSchool,setFilterSchool]=useState(''),[resetId,setResetId]=useState('');
 const resetStudent=students.find(s=>s.id===resetId);
 // Use the assigned school by default in the school workspace.
 // eslint-disable-next-line react/set-state-in-effect
 useEffect(()=>{if(currentRole==='school_admin'&&schools[0])setSchoolId(schools[0].id);},[currentRole,schools]);
 const school=schools.find(s=>s.id===schoolId);
 const availableTutors=tutors.filter(t=>t.status==='active'&&t.assignedSchools.some(a=>a.schoolId===schoolId&&a.status==='active'&&(!grade||a.grades.includes(grade as any))));
 const invalidate=()=>{setPreview(null);setConfirmed(false);setPage(1);setError('');};
 const changeMode=(next:typeof mode)=>{setMode(next);setError('');setSuccess('');setForm(blank);setFile(null);setScan(null);setMapping({});invalidate();};
 const buildPreview=async(data:Scan,columns:Partial<Record<Field,number>>)=>{
  const review=await apiRequest<Preview>(studentPath+"/import/preview",{method:'POST',body:JSON.stringify({uploadId:data.uploadId,schoolId,mapping:columns,...(grade?{defaultGrade:grade.toUpperCase().replace(' ','_')} :{}),...(tutorId?{primaryTutorId:tutorId}:{})})});
  setPreview(review);setConfirmed(false);setPage(1);setErrorsOnly(false);
 };
 const readFile=async(selectedFile:File,sheetName?:string)=>{
  if(!schoolId){setError('Choose a school before uploading.');return;}
  if(selectedFile.size>5*1024*1024){setError('Choose a file smaller than 5 MB.');return;}
  if(!/\.(xlsx|csv)$/i.test(selectedFile.name)){setError('Use .xlsx or .csv. Save older .xls files as .xlsx first.');return;}
  setBusy(true);setError('');setSuccess('');setPreview(null);setScan(null);setConfirmed(false);
  try{
   const body=new FormData();body.append('file',selectedFile);body.append('headerRow',String(headerRow));if(sheetName)body.append('sheetName',sheetName);
   const data=await apiRequest<Scan>(studentPath+"/import/scan",{method:'POST',body});setScan(data);setMapping(data.mapping);setScannedHeaderRow(headerRow);
   if(data.mapping.name!==undefined&&data.mapping.admissionNumber!==undefined&&(data.mapping.grade!==undefined||grade))await buildPreview(data,data.mapping);
  }catch(err){setError(err instanceof Error?err.message:'Unable to read file.');}finally{setBusy(false);}
 };
 const refreshPreview=async()=>{if(!scan)return;setBusy(true);setError('');try{await buildPreview(scan,mapping);}catch(err){setError(err instanceof Error?err.message:'Unable to preview.');}finally{setBusy(false);}};
 const confirmImport=async()=>{
  if(!preview||!confirmed||preview.invalidRows||busy)return;setBusy(true);setError('');
  try{
   const saved=await apiRequest<Result>(studentPath+"/import/confirm",{method:'POST',body:JSON.stringify({previewId:preview.previewId})});
   setResult(saved);setSuccess(saved.count+' students added to '+saved.schoolName+'.');setPreview(null);setScan(null);setFile(null);setConfirmed(false);setMode('directory');await refreshData();
  }catch(err){setError(err instanceof Error?err.message:'Import failed.');}finally{setBusy(false);}
 };
 const createSingle=async(e:React.FormEvent)=>{
  e.preventDefault();if(busy)return;setError('');setSuccess('');
  if(!schoolId||!grade){setError('Choose a school and grade.');return;}
  if(form.password&&new TextEncoder().encode(form.password).length>72){setError('Password must be at most 72 bytes.');return;}
  setBusy(true);
  try{
   const payload:any={schoolId,grade:grade.toUpperCase().replace(' ','_'),name:form.name.trim(),admissionNumber:form.admissionNumber.trim()};
   for(const [key,value]of Object.entries(form))if(value.trim())payload[key]=key==='password'?value:value.trim();
   if(tutorId)payload.primaryTutorId=tutorId;
   const saved=await apiRequest<Result>(studentPath,{method:'POST',body:JSON.stringify(payload)});setResult(saved);setSuccess('Student account created.');setForm(blank);setMode('directory');await refreshData();
  }catch(err){setError(err instanceof Error?err.message:'Unable to add student.');}finally{setBusy(false);}
 };
 const resetLogin=async(student:Student)=>{
  if(resetId!==student.id){setResetId(student.id);return;}setBusy(true);setError('');
  try{const login=await apiRequest<{username:string;password:string}>(studentPath+"/"+student.id+'/reset-login',{method:'POST'});setResult({count:1,schoolName:student.schoolName,credentials:[{studentId:student.id,name:student.name,admissionNumber:student.admissionNumber||'',email:student.email,...login}]});setSuccess('New login password generated. The previous password no longer works.');setResetId('');}
  catch(err){setError(err instanceof Error?err.message:'Unable to reset login.');}finally{setBusy(false);}
 };
 const roster=students.filter(s=>(!filterSchool||s.schoolId===filterSchool)&&(s.name+' '+s.admissionNumber+' '+s.username+' '+s.email).toLowerCase().includes(search.toLowerCase()));
 useEffect(()=>{setDirectoryPage(1);},[search,filterSchool]);
 useEffect(()=>{setDirectoryPage(p=>Math.min(p,Math.max(1,Math.ceil(roster.length/20))));},[roster.length]);
 const visibleRoster=currentRole==='school_admin'?roster.slice((directoryPage-1)*20,directoryPage*20):roster;
 const rows=preview?.rows.filter(r=>!errorsOnly||r.errors.length)||[];const totalPages=Math.max(1,Math.ceil(rows.length/50));const shown=rows.slice((page-1)*50,page*50);
 const contextFields=<div className="grid gap-4 sm:grid-cols-3">
  <FormField label="School" required><Select disabled={busy} value={schoolId} onChange={e=>{setSchoolId(e.target.value);setGrade('');setTutorId('');invalidate();}}><option value="">Choose a school</option>{schools.filter(s=>s.activeStatus==='active').map(s=><option key={s.id} value={s.id}>{s.name}</option>)}</Select></FormField>
  <FormField label={mode==='bulk'?'Default grade (if not in file)':'Grade'} required={mode==='single'}><Select disabled={busy||!school} value={grade} onChange={e=>{setGrade(e.target.value);setTutorId('');invalidate();}}><option value="">{mode==='bulk'?'Use the grade column':'Choose a grade'}</option>{school?.gradesOffered.map(g=><option key={g} value={g}>{g}</option>)}</Select></FormField>
  <FormField label="Primary tutor (optional)"><Select disabled={busy||!school} value={tutorId} onChange={e=>{setTutorId(e.target.value);invalidate();}}><option value="">Assign later</option>{availableTutors.map(t=><option key={t.id} value={t.id}>{t.name}</option>)}</Select></FormField>
 </div>;
 return <DataBoundary><div className="space-y-6">
  <PageHeader title="Students" actions={<><Button disabled={busy} onClick={()=>changeMode('single')}>Add student</Button><Button variant="outline" disabled={busy} onClick={()=>changeMode('bulk')}>Upload students</Button></>}/>
  {(currentRole==='admin'||currentRole==='school_admin')&&editingStudent&&<Dialog isOpen onClose={()=>{if(!editingBusy)setEditing('');}} title="Edit student" size="lg"><SchoolStudentEditor key={editingStudent.id} student={editingStudent} onClose={()=>setEditing('')} onBusyChange={setEditingBusy}/></Dialog>}

  {error&&<p role="alert" className="rounded-lg bg-red-50 p-4 text-red-800 whitespace-pre-line">{error}</p>}
  {success&&<p role="status" className="rounded-lg bg-emerald-50 p-4 text-emerald-800">{success}</p>}
  {busy&&<p role="status" className="text-sm text-content-muted">{confirmed?'Creating student accounts. Large lists can take a few minutes; keep this page open.':'Processing your request...'}</p>}
  {result&&<section className="rounded-xl border border-emerald-200 bg-white p-5 space-y-4"><h2 className="font-bold">Student login details — {result.schoolName}</h2><p className="text-sm text-content-muted">Download these login details now and share them privately with the students. Passwords are not shown in the directory. No emails have been sent.</p><Button disabled={busy} onClick={()=>downloadCsv('student-logins.csv',[['School','Admission Number','Student Name','Username','Email','Password'],...result.credentials.map(c=>[result.schoolName,c.admissionNumber,c.name,c.username,c.email,c.password])])}>Download {result.count} login{result.count===1?'':'s'}</Button>{result.count===1&&<dl className="grid grid-cols-[auto_1fr] gap-2 text-sm"><dt>Username</dt><dd className="font-mono break-all">{result.credentials[0].username}</dd><dt>Password</dt><dd className="font-mono break-all">{result.credentials[0].password}</dd></dl>}<Button variant="ghost" disabled={busy} onClick={()=>setResult(null)}>Dismiss login details</Button></section>}
  <>
   <FilterPanel><div className="grid gap-4 sm:grid-cols-2"><FormField label="Filter by school"><Select value={filterSchool} onChange={e=>setFilterSchool(e.target.value)}><option value="">All schools</option>{schools.map(s=><option key={s.id} value={s.id}>{s.name}</option>)}</Select></FormField><FormField label="Search students"><Input value={search} onChange={e=>setSearch(e.target.value)}/></FormField></div></FilterPanel>
   {roster.length?<div className="overflow-x-auto rounded-xl border bg-white"><table className="w-full text-left text-sm"><thead className="bg-surface-subtle"><tr>{['Student','School / grade','Username','Tutor','Enrollment','Actions'].map(h=><th key={h} className="p-3">{h}</th>)}</tr></thead><tbody>{visibleRoster.map(s=><tr key={s.id} className="border-t"><td className="p-3"><div className="font-semibold">{s.name}</div><div className="text-xs text-content-muted">Admission: {s.admissionNumber||'Not provided'}</div></td><td className="p-3">{s.schoolName}<br/>{s.grade}</td><td className="p-3 font-mono">{s.username}</td><td className="p-3">{s.primaryTutorName||'Not assigned'}</td><td className="p-3"><span className="rounded-full bg-slate-100 px-2 py-1 text-xs">{s.enrollmentStatus}</span></td><td className="p-3"><RowActions label={'Actions for '+s.name} disabled={busy} items={[{label:'Edit student',onSelect:()=>{setEditingBusy(false);setEditing(s.id);}},{label:'Reset login',onSelect:()=>{setResetConfirmed(false);setResetId(s.id);}},...(currentRole==='admin'?[{label:'Delete',danger:true,onSelect:()=>setDeleteId(s.id)}]:[])]}/></td></tr>)}</tbody></table></div>:<p className="rounded-xl border bg-white p-6 text-content-muted">{students.length?'No students match these filters.':'No students have been enrolled yet.'}</p>}
  </>
  {currentRole==='school_admin'&&roster.length>20&&<div className="flex items-center gap-3"><Button size="sm" variant="outline" disabled={directoryPage<=1} onClick={()=>setDirectoryPage(p=>p-1)}>Previous</Button><span className="text-sm">Page {directoryPage} of {Math.ceil(roster.length/20)}</span><Button size="sm" variant="outline" disabled={directoryPage*20>=roster.length} onClick={()=>setDirectoryPage(p=>p+1)}>Next</Button></div>}
  <Dialog isOpen={mode==='single'} onClose={()=>{if(!busy)changeMode('directory');}} title="Add student" size="lg">{error&&<p role="alert" className="text-red-800">{error}</p>}<form onSubmit={createSingle} className="rounded-xl border bg-white p-5 space-y-5">{contextFields}<div className="grid gap-4 sm:grid-cols-2">
   <FormField label="Full name" required><Input disabled={busy} required maxLength={120} value={form.name} onChange={e=>setForm({...form,name:e.target.value})}/></FormField>
   <FormField label="Admission number" required><Input disabled={busy} required maxLength={50} value={form.admissionNumber} onChange={e=>setForm({...form,admissionNumber:e.target.value})}/></FormField>
   <FormField label="Username (optional; generated if blank)"><Input disabled={busy} maxLength={80} value={form.username} onChange={e=>setForm({...form,username:e.target.value})}/></FormField>
   <FormField label="Student email (optional)"><Input disabled={busy} type="email" value={form.email} onChange={e=>setForm({...form,email:e.target.value})}/></FormField>
   <FormField label="Gender (optional)"><Select disabled={busy} value={form.gender} onChange={e=>setForm({...form,gender:e.target.value})}><option value="">Not provided</option><option value="MALE">Male</option><option value="FEMALE">Female</option><option value="OTHER">Other</option></Select></FormField>
   <FormField label="Password (generated if blank)"><Input disabled={busy} type="password" autoComplete="new-password" minLength={10} maxLength={72} value={form.password} onChange={e=>setForm({...form,password:e.target.value})}/></FormField>
   <FormField label="Guardian name (optional)"><Input disabled={busy} maxLength={120} value={form.guardianName} onChange={e=>setForm({...form,guardianName:e.target.value})}/></FormField>
   <FormField label="Guardian email (optional)"><Input disabled={busy} type="email" value={form.guardianEmail} onChange={e=>setForm({...form,guardianEmail:e.target.value})}/></FormField>
   <FormField label="Guardian phone (optional)"><Input disabled={busy} type="tel" maxLength={40} value={form.guardianPhone} onChange={e=>setForm({...form,guardianPhone:e.target.value})}/></FormField>
  </div><Button type="submit" isLoading={busy}>Create student account</Button></form></Dialog>
  <Dialog isOpen={mode==='bulk'} onClose={()=>{if(!busy)changeMode('directory');}} title="Upload students" size="full">{error&&<p role="alert" className="text-red-800">{error}</p>}{busy&&<p role="status">Processing the student list…</p>}<section className="rounded-xl border bg-white p-5 space-y-5">
   <p className="text-sm text-content-muted">Upload up to 1,000 students in one .xlsx or UTF-8 CSV file (maximum 5 MB). Student name and admission number are required. Each row needs a grade, or choose a default grade above. Email and guardian details are optional. No accounts are created until you confirm the preview.</p>
   {contextFields}
   <div className="flex flex-wrap gap-4 items-end"><FormField label="Row containing column headings"><Input disabled={busy} type="number" min={1} max={25} value={headerRow} onChange={e=>{setHeaderRow(Number(e.target.value));invalidate();}}/></FormField><Button variant="outline" disabled={busy} onClick={()=>downloadCsv('student-upload-template.csv',[['Student Name','Admission Number','Grade','Student Email','Gender','Guardian Name','Guardian Email','Guardian Phone']])}>Download blank template</Button></div>
   <FormField label="Student list"><input disabled={busy||!school} className="block w-full text-sm" type="file" accept=".xlsx,.csv" onChange={e=>{const f=e.target.files?.[0]||null;setFile(f);setScan(null);invalidate();if(f)void readFile(f);}}/></FormField>
   {file&&<div className="flex gap-3 items-center"><span className="text-sm">{file.name}</span><Button size="sm" variant="outline" disabled={busy} onClick={()=>void readFile(file,scan?.sheetName==='CSV'?undefined:scan?.sheetName)}>Read file again</Button></div>}
   {scan&&<><p className="text-sm font-semibold">Read {scan.totalRows} student rows. Review the column matches below.</p>{scan.sheetNames.length>1&&<FormField label="Worksheet"><Select disabled={busy} value={scan.sheetName} onChange={e=>{invalidate();if(file)void readFile(file,e.target.value);}}>{scan.sheetNames.map(s=><option key={s}>{s}</option>)}</Select></FormField>}
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{(Object.keys(fieldLabels) as Field[]).map(field=><FormField key={field} label={fieldLabels[field]} required={field==='name'||field==='admissionNumber'}><Select disabled={busy} value={mapping[field]??''} onChange={e=>{const next={...mapping};if(e.target.value==='')delete next[field];else next[field]=Number(e.target.value);setMapping(next);invalidate();}}><option value="">{field==='grade'?'Use default grade / not mapped':'Not mapped'}</option>{scan.headers.map((h,i)=><option key={i} value={i}>{h||'Blank heading'} (column {i+1})</option>)}</Select></FormField>)}</div>
    <Button disabled={busy||headerRow!==scannedHeaderRow} onClick={()=>void refreshPreview()}>Preview student list</Button>{headerRow!==scannedHeaderRow&&<p className="text-sm text-amber-800">Read the file again to apply the changed heading row.</p>}
   </>}
   {preview&&<div className="space-y-4 border-t pt-5">
    <h3 className="text-lg font-bold">Review students for {preview.schoolName}</h3><p className="text-sm">{preview.totalRows} students • {preview.validRows} ready • {preview.invalidRows} with errors • {preview.warningRows} with warnings</p>
    {preview.invalidRows>0&&<p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-800">No students will be added while errors remain. Correct the file or column matches, then generate a fresh preview.</p>}
    {preview.warningRows>0&&<p className="rounded-lg bg-amber-50 p-3 text-sm text-amber-900">Review the warnings before confirming. Missing optional details are left blank.</p>}
    <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={errorsOnly} onChange={e=>{setErrorsOnly(e.target.checked);setPage(1);}}/>Show only rows with errors</label>
    <div className="overflow-x-auto rounded-lg border"><table className="w-full text-left text-xs"><thead className="bg-surface-subtle"><tr>{['File row','Student name','Admission','Username','Grade','Email / gender','Guardian','Checks'].map(h=><th key={h} className="p-3 whitespace-nowrap">{h}</th>)}</tr></thead><tbody>{shown.map(r=><tr key={r.rowNumber} className={'border-t '+(r.errors.length?'bg-red-50':'bg-white')}><td className="p-3">{r.rowNumber}</td><td className="p-3 min-w-36">{r.data.name}</td><td className="p-3">{r.data.admissionNumber}</td><td className="p-3 font-mono">{r.data.username}</td><td className="p-3 whitespace-nowrap">{r.data.grade.replace('GRADE_','Grade ')}</td><td className="p-3">{r.data.email||'No email'}<br/>{r.data.gender||'Gender not provided'}</td><td className="p-3 min-w-36">{r.data.guardianName||'Not provided'}<br/>{r.data.guardianPhone}<br/>{r.data.guardianEmail}</td><td className="p-3 min-w-64">{r.errors.map((m,i)=><p key={'e'+i} className="text-red-800">{m}</p>)}{r.warnings.map((m,i)=><p key={'w'+i} className="text-amber-900">{m}</p>)}{!r.errors.length&&!r.warnings.length&&<span className="text-emerald-800">Ready</span>}</td></tr>)}</tbody></table></div>
    <div className="flex items-center gap-3"><Button size="sm" variant="outline" disabled={page<=1||busy} onClick={()=>setPage(p=>p-1)}>Previous</Button><span className="text-sm">Page {page} of {totalPages}</span><Button size="sm" variant="outline" disabled={page>=totalPages||busy} onClick={()=>setPage(p=>p+1)}>Next</Button></div>
    <label className="flex gap-3 items-start text-sm"><input type="checkbox" className="mt-1" disabled={busy||preview.invalidRows>0} checked={confirmed} onChange={e=>setConfirmed(e.target.checked)}/><span>I have reviewed this list and its warnings, and confirm adding all {preview.totalRows} students to <strong>{preview.schoolName}</strong>.</span></label>
    <Button disabled={busy||!confirmed||preview.invalidRows>0} isLoading={busy} onClick={()=>void confirmImport()}>Confirm and add {preview.totalRows} students</Button><p className="text-xs text-content-muted">Previews expire after 20 minutes or if the backend restarts. A failed import adds no students.</p>
   </div>}
  </section></Dialog>
 {currentRole==='admin'&&deleteId&&<RecordDeleteDialog key={deleteId} kind="student" id={deleteId} onClose={()=>setDeleteId('')} onComplete={async message=>{setDeleteId('');setSuccess(message);await refreshData();}}/>}
 {(currentRole==='admin'||currentRole==='school_admin')&&resetStudent&&<Dialog isOpen onClose={()=>{if(!busy)setResetId('');}} title="Reset student login" size="md"><p>Reset the login password for <strong>{resetStudent.name}</strong>?</p><p className="text-sm text-content-muted">Existing sessions will end. Share the generated password privately; the student must change it at their next sign-in.</p>{error&&<p role="alert" className="text-red-800">{error}</p>}<label className="flex gap-3 text-sm"><input type="checkbox" disabled={busy} checked={resetConfirmed} onChange={e=>setResetConfirmed(e.target.checked)}/>I confirm this password reset.</label><Button disabled={busy||!resetConfirmed} onClick={()=>void resetLogin(resetStudent)}>Confirm reset login</Button></Dialog>}
 </div></DataBoundary>;
};
