import React,{useState} from 'react';
import {useAuth} from '../../context/AuthContext';
import {useApp} from '../../context/AppContext';
import {PageHeader} from '../../components/ui/PageHeader';
import {Dialog} from '../../components/ui/Dialog';
import {RowActions} from '../../components/ui/RowActions';
import {DataBoundary} from '../LivePages';
export const TutorSchools:React.FC=()=>{
 const {user}=useAuth();const {schools,tutors}=useApp();const [selected,setSelected]=useState('');
 const assignments=tutors.find(t=>t.userId===user?.id)?.assignedSchools.filter(a=>a.status==='active'&&schools.some(s=>s.id===a.schoolId&&s.activeStatus==='active'))||[];
 const assignment=assignments.find(a=>a.id===selected),school=schools.find(s=>s.id===assignment?.schoolId);
 return <DataBoundary><div className="space-y-5"><PageHeader title="My schools"/>{assignments.length?<div className="overflow-x-auto rounded-xl border bg-white"><table className="w-full text-left text-sm"><thead className="bg-surface-subtle"><tr>{['School','Assigned grades','Subject focus','Actions'].map(h=><th key={h} className="p-3">{h}</th>)}</tr></thead><tbody>{assignments.map(a=><tr key={a.id} className="border-t"><td className="p-3 font-semibold">{a.schoolName}</td><td className="p-3">{a.grades.join(', ')}</td><td className="p-3">{a.subjectFocus.join(', ')||'—'}</td><td className="p-3"><RowActions label={'Actions for '+a.schoolName} items={[{label:'View school',onSelect:()=>setSelected(a.id)}]}/></td></tr>)}</tbody></table></div>:<p className="rounded-xl border bg-white p-5 text-sm text-content-muted">No active school assignments.</p>}{assignment&&school&&<Dialog isOpen title={school.name} size="lg" initialFocus="heading" onClose={()=>setSelected('')}><dl className="grid gap-4 sm:grid-cols-2 text-sm">{[['School code',school.code],['Assigned grades',assignment.grades.join(', ')],['Subject focus',assignment.subjectFocus.join(', ')],['Address',school.address],['Contact',school.contactPerson],['Email',school.contactEmail],['Phone',school.contactPhone]].map(([k,v])=><div key={k}><dt className="text-content-muted">{k}</dt><dd className="font-semibold break-words">{v||'Not provided'}</dd></div>)}</dl></Dialog>}</div></DataBoundary>;
};
