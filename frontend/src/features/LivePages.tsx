import React from 'react';
import {Link} from 'react-router-dom';
import {useApp} from '../context/AppContext';
import {useAuth} from '../context/AuthContext';
import {PageHeader} from '../components/ui/PageHeader';
import {StatCard} from '../components/ui/StatCard';
export const DataBoundary: React.FC<{children:React.ReactNode}> = ({children}) => {
  const {dataLoading,dataError,refreshData}=useApp();
  if(dataLoading)return <p role="status" className="p-6">Loading records...</p>;
  if(dataError)return <div role="alert" className="p-6 text-red-700">{dataError}<button className="block underline mt-3" onClick={()=>void refreshData()}>Try again</button></div>;
  return <>{children}</>;
};
export const Unconnected: React.FC<{title:string}> = ({title}) => <div className="space-y-5"><PageHeader title={title} description="This section is not connected yet."/><div className="rounded-xl border border-surface-border bg-white p-8 text-content-muted">No records are displayed here until this workflow is connected.</div></div>;
export const LiveOverview:React.FC=()=>{
  const {currentUser,schools,tutors,students}=useApp();
  return <DataBoundary><div className="space-y-6"><PageHeader title={'Welcome, '+currentUser.name} description="Your portal records"/>
    {currentUser.role==='admin' ? <><div className="grid gap-4 sm:grid-cols-3"><StatCard title="Partner schools" value={schools.length}/><StatCard title="Tutors" value={tutors.length}/><StatCard title="Students" value={students.length}/></div><div className="rounded-xl border bg-white p-6"><h2 className="font-bold">Get started</h2><p className="my-3 text-content-muted">Add partner schools and onboard tutors. Enroll students individually or upload a school list.</p><Link className="font-semibold text-forest-700 underline" to="/admin/schools">Manage partner schools</Link></div></> : currentUser.role==='tutor' ? <><StatCard title="Assigned schools" value={schools.length}/><Link className="font-semibold text-forest-700 underline" to="/portal/schools">View my assigned schools</Link></> : <div className="rounded-xl border bg-white p-6 space-y-3"><p>Your student account is connected.</p><p>School: {students[0]?.schoolName || 'Not available'}</p><p>Grade: {students[0]?.grade || 'Not available'}</p><Link className="text-forest-700 underline" to="/student/settings">View my profile</Link></div>}
  </div></DataBoundary>;
};
export const LiveDirectory:React.FC<{kind:'tutors'|'students'}>=({kind})=>{
 const {tutors,students}=useApp(); const data=kind==='tutors'?tutors:students;
 return <DataBoundary><div className="space-y-5"><PageHeader title={kind==='tutors'?'Tutors':'Students'} description="Records saved in your database. Onboarding is the next workflow to connect."/>{data.length===0?<div className="rounded-xl border bg-white p-8 text-content-muted">No {kind} have been added yet.</div>:<div className="rounded-xl border bg-white divide-y">{data.map(row=><div key={row.id} className="p-4"><p className="font-semibold">{row.name}</p><p className="text-sm text-content-muted">{row.email}</p></div>)}</div>}</div></DataBoundary>;
};
export const AccountProfile:React.FC<{title?:string}>=({title='My account'})=>{
 const {user}=useAuth();const {students}=useApp();const student=students.find(s=>s.userId===user?.id);
 return <DataBoundary><div className="space-y-5"><PageHeader title={title}/><dl className="rounded-xl border bg-white p-6 grid sm:grid-cols-2 gap-3"><dt>Name</dt><dd>{user?.name}</dd><dt>Email</dt><dd>{user?.email||'Not provided'}</dd><dt>Role</dt><dd>{user?.role}</dd>{student&&<><dt>School</dt><dd>{student.schoolName}</dd><dt>Grade</dt><dd>{student.grade}</dd><dt>Admission number</dt><dd>{student.admissionNumber||'Not provided'}</dd><dt>Username</dt><dd>{student.username}</dd><dt>Primary tutor</dt><dd>{student.primaryTutorName||'Not assigned'}</dd><dt>Guardian</dt><dd>{student.guardianName||'Not provided'}</dd><dt>Guardian phone</dt><dd>{student.guardianPhone||'Not provided'}</dd></>}</dl></div></DataBoundary>;
};
