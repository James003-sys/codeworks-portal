import {Dialog} from '../../components/ui/Dialog';
import {RowActions} from '../../components/ui/RowActions';
import {useNavigate} from 'react-router-dom';
import {FilterPanel} from '../../components/ui/FilterPanel';
import React, {useEffect, useState} from 'react';
import {Link} from 'react-router-dom';
import {useApp} from '../../context/AppContext';
import {apiRequest} from '../../services/apiClient';
import {DataBoundary} from '../LivePages';
import {PageHeader} from '../../components/ui/PageHeader';
import {Button} from '../../components/ui/Button';
import {Input} from '../../components/ui/Input';
import {Select} from '../../components/ui/Select';
import {FormField} from '../../components/ui/FormField';
interface StudentProfile {id:string;name:string;username:string;admissionNumber:string|null;schoolId:string;schoolName:string;grade:string;enrollmentStatus:string;primaryTutorName:string|null;}
interface Directory {items:StudentProfile[];total:number;pageSize:number;}
const label=(value:string)=>value.toLowerCase().replaceAll('_',' ').replace(/\b\w/g,c=>c.toUpperCase());
export const TutorStudentDirectory:React.FC=()=>{
 const {schools,tutors}=useApp();const navigate=useNavigate();
 const [filters,setFilters]=useState({schoolId:'',grade:'',enrollmentStatus:'ACTIVE',search:''});
 const [search,setSearch]=useState(''),[page,setPage]=useState(1),[revision,setRevision]=useState(0);
 const [data,setData]=useState<Directory|null>(null),[selected,setSelected]=useState<StudentProfile|null>(null);
 const [loading,setLoading]=useState(true),[error,setError]=useState('');
 const grades=[...new Set(tutors.flatMap(t=>t.assignedSchools.filter(a=>a.status==='active'&&(!filters.schoolId||a.schoolId===filters.schoolId)).flatMap(a=>a.grades)))].sort((a,b)=>Number(a.slice(6))-Number(b.slice(6)));
 // Reset request state when the server query changes.
 // eslint-disable-next-line react/set-state-in-effect
 useEffect(()=>{let active=true;setLoading(true);setError('');setSelected(null);setData(null);
  const query=new URLSearchParams({page:String(page),pageSize:'20'});
  for(const [key,value] of Object.entries(filters))if(value)query.set(key,value);
  // Reuse the server's assignment-scoped roster; this page displays identity fields only.
  void apiRequest<Directory>('/performance?'+query).then(result=>{if(active)setData(result);}).catch(err=>{if(active)setError(err instanceof Error?err.message:'Unable to load students.');}).finally(()=>{if(active)setLoading(false);});
  return()=>{active=false;};
 },[page,filters,revision]);
 const filter=(key:keyof typeof filters,value:string)=>{setFilters(f=>({...f,[key]:value,...(key==='schoolId'?{grade:''}:{})}));setPage(1);};
 return <DataBoundary><div className="space-y-6">
  <PageHeader title="Students" actions={<Button variant="outline" disabled={loading} onClick={()=>setRevision(v=>v+1)}>Refresh students</Button>}/>
  <FilterPanel><form className="space-y-4" onSubmit={e=>{e.preventDefault();filter('search',search.trim());}}>
   <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
    <FormField label="School"><Select value={filters.schoolId} onChange={e=>filter('schoolId',e.target.value)}><option value="">All assigned schools</option>{schools.map(s=><option key={s.id} value={s.id}>{s.name}</option>)}</Select></FormField>
    <FormField label="Grade"><Select value={filters.grade} onChange={e=>filter('grade',e.target.value)}><option value="">All assigned grades</option>{grades.map(g=><option key={g} value={g.toUpperCase().replace(' ','_')}>{g}</option>)}</Select></FormField>
    <FormField label="Enrollment"><Select value={filters.enrollmentStatus} onChange={e=>filter('enrollmentStatus',e.target.value)}><option value="">All enrollment statuses</option>{['ACTIVE','PAUSED','GRADUATED','WITHDRAWN'].map(s=><option key={s} value={s}>{label(s)}</option>)}</Select></FormField>
    <FormField label="Name, admission or username"><Input value={search} onChange={e=>setSearch(e.target.value)}/></FormField>
   </div><div className="flex gap-3"><Button type="submit" disabled={loading}>Search students</Button><Button type="button" variant="ghost" onClick={()=>{setFilters({schoolId:'',grade:'',enrollmentStatus:'ACTIVE',search:''});setSearch('');setPage(1);}}>Reset filters</Button></div>
  </form></FilterPanel>
  {error&&<p role="alert" className="rounded-lg bg-red-50 p-4 text-red-800">{error}</p>}
  {loading?<p role="status">Loading students...</p>:data&&<>
   <p className="text-sm text-content-muted">{data.total} students</p>
   {data.items.length?<div className="overflow-x-auto rounded-xl border bg-white"><table className="w-full text-left text-sm"><thead className="bg-surface-subtle"><tr>{['Student','Admission number','School / grade','Enrollment','Actions'].map(h=><th key={h} className="p-3">{h}</th>)}</tr></thead><tbody>{data.items.map(s=><tr key={s.id} className="border-t"><td className="p-3 font-semibold">{s.name}</td><td className="p-3">{s.admissionNumber||'Not provided'}</td><td className="p-3">{s.schoolName}<br/>{label(s.grade)}</td><td className="p-3">{label(s.enrollmentStatus)}</td><td className="p-3"><RowActions label={'Actions for '+s.name} items={[{label:'View profile',onSelect:()=>setSelected(s)},{label:'View performance',onSelect:()=>navigate('/portal/performance?studentId='+s.id)}]}/></td></tr>)}</tbody></table></div>:<p className="rounded-xl border bg-white p-6 text-content-muted">No students match these filters.</p>}
   {data.total>data.pageSize&&<div className="flex items-center gap-3"><Button variant="outline" disabled={page<=1} onClick={()=>setPage(p=>p-1)}>Previous</Button><span>Page {page} of {Math.ceil(data.total/data.pageSize)}</span><Button variant="outline" disabled={page*data.pageSize>=data.total} onClick={()=>setPage(p=>p+1)}>Next</Button></div>}
  </>}
  {selected&&<Dialog isOpen title="Student profile" onClose={()=>setSelected(null)} size="lg"><section className="rounded-xl border bg-white p-5 space-y-4" aria-label="Student profile"><div className="flex justify-between gap-3"><h2 className="text-xl font-bold">{selected.name}</h2><Button variant="ghost" onClick={()=>setSelected(null)}>Close profile</Button></div><dl className="grid gap-3 sm:grid-cols-2">{[['School',selected.schoolName],['Grade',label(selected.grade)],['Admission number',selected.admissionNumber||'Not provided'],['Username',selected.username],['Enrollment',label(selected.enrollmentStatus)],['Primary tutor',selected.primaryTutorName||'Not assigned']].map(([key,value])=><div key={key}><dt className="text-sm text-content-muted">{key}</dt><dd className="font-semibold">{value}</dd></div>)}</dl><Link className="inline-block text-sm font-semibold text-forest-700 underline" to={'/portal/performance?studentId='+selected.id}>View performance</Link></section></Dialog>}
 </div></DataBoundary>;
};
