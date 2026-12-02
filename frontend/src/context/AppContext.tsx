import { useAuth } from './AuthContext';
import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import {
  User,
  UserRole,
  School,
  Tutor,
  Student,
  LessonSchedule,
  LessonReport,
  PerformanceRecord,
  TutorRating,
  Project,
  ProjectSubmission,
  CodeReview,
  AppNotification,
  ActivityLog,
} from '../types';
import { apiRequest } from '../services/apiClient';

interface AppContextType {
  dataLoading: boolean;
  dataError: string;
  refreshData: () => Promise<void>;

  currentUser: User;
  currentRole: UserRole;
  switchRole: (role: UserRole) => void;
  users: User[];
  schools: School[];
  tutors: Tutor[];
  students: Student[];
  schedules: LessonSchedule[];
  reports: LessonReport[];
  performanceRecords: PerformanceRecord[];
  tutorRatings: TutorRating[];
  projects: Project[];
  submissions: ProjectSubmission[];
  notifications: AppNotification[];
  activityLogs: ActivityLog[];

  // Mutations
  addTutor: (tutor: Omit<Tutor, 'id' | 'totalLessonsDelivered' | 'rating' | 'hireDate'>) => void;
  updateTutor: (id: string, updates: Partial<Tutor>) => void;
  deactivateTutor: (id: string) => void;

  addSchool: (school: Omit<School, 'id' | 'createdAt' | 'enrolledStudentsCount'>) => Promise<void>;
  updateSchool: (id: string, updates: Partial<School>) => Promise<void>;

  addStudent: (student: Omit<Student, 'id' | 'enrollmentDate' | 'overallProgress' | 'attendanceRate' | 'completedProjectsCount'>) => void;
  updateStudent: (id: string, updates: Partial<Student>) => void;
  updateStudentStatus: (id: string, status: Student['enrollmentStatus']) => void;

  addSchedule: (lesson: Omit<LessonSchedule, 'id' | 'hasReportSubmitted'>) => { success: boolean; conflictMessage?: string };
  updateSchedule: (id: string, updates: Partial<LessonSchedule>) => void;
  deleteSchedule: (id: string) => void;

  submitLessonReport: (report: Omit<LessonReport, 'id' | 'submittedAt'>) => void;
  updateLessonReport: (id: string, updates: Partial<LessonReport>) => void;

  submitProjectCode: (projectId: string, codeContent: string, notes?: string, liveDemoUrl?: string) => void;
  reviewSubmission: (submissionId: string, review: Omit<CodeReview, 'id' | 'submissionId' | 'reviewDate' | 'tutorId' | 'tutorName'>) => void;

  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
}


const AppContext = createContext<AppContextType | undefined>(undefined);
const gradeFromApi = (grade: string) => grade.replace('GRADE_', 'Grade ') as School['gradesOffered'][number];
const gradeToApi = (grade: string) => grade.toUpperCase().replace(' ', '_');
const schoolFromApi = (s: any): School => ({
  id: s.id, name: s.name, code: s.code, address: s.address,
  contactPerson: s.contactPerson, contactEmail: s.contactEmail, contactPhone: s.contactPhone,
  gradesOffered: s.gradesOffered.map(gradeFromApi), activeStatus: s.activeStatus.toLowerCase(),
  enrolledStudentsCount: s._count?.students ?? 0, linkedRecordsCount:s._count&&'administrators' in s._count?Object.values(s._count).reduce<number>((sum,value)=>sum+Number(value),0):undefined,
  assignedTutorIds: (s.tutorAssignments || []).map((a: any) => a.tutorId), createdAt: s.createdAt,
});
const tutorFromApi = (t: any): Tutor => ({...t, ...t.user, id: t.id,
  status: t.user.isActive===false?'inactive':t.status.toLowerCase(), assignedSchools: (t.schoolAssignments || []).map((a: any) => ({
    ...a, schoolName: a.school.name, grades: a.grades.map(gradeFromApi), status: a.status.toLowerCase(),
  })), rating: t.rating,
});
const studentFromApi = (s: any): Student => ({...s, name: s.user?.name || s.name,
  email: s.user?.email || '', schoolName: s.school?.name || '', grade: gradeFromApi(s.grade),
  enrollmentStatus: s.enrollmentStatus.toLowerCase(), primaryTutorName: s.primaryTutor?.user?.name || '',
});
export const AppProvider: React.FC<{children: React.ReactNode}> = ({children}) => {
  const {user} = useAuth();
  const requestVersion = useRef(0);
  const [schools, setSchools] = useState<School[]>([]);
  const [tutors, setTutors] = useState<Tutor[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [dataLoading, setDataLoading] = useState(false);
  const [dataError, setDataError] = useState('');
  // Discard legacy demo records; real records live only in PostgreSQL.
  useEffect(() => {
    ['cw_current_role','cw_schools','cw_tutors','cw_students','cw_schedules','cw_reports','cw_performance','cw_submissions']
      .forEach(key => localStorage.removeItem(key));
  }, []);
  const refreshData = async () => {
    const version = ++requestVersion.current;
    setDataError(''); setDataLoading(true);
    try {
      if (!user) { setSchools([]); setTutors([]); setStudents([]); setNotifications([]); return; }
      if (user.role === 'admin') {
        const [s,t,st] = await Promise.all([
          apiRequest<any[]>('/schools'), apiRequest<any[]>('/tutors'), apiRequest<any[]>('/students'),
        ]);
        if (version !== requestVersion.current) return;
        setSchools(s.map(schoolFromApi)); setTutors(t.map(tutorFromApi)); setStudents(st.map(studentFromApi));
       } else if(user.role==='school_admin'){
        const [s,t,st]=await Promise.all([apiRequest<any[]>('/school/schools'),apiRequest<any[]>('/school/tutors'),apiRequest<any[]>('/school/students')]);
        if(version!==requestVersion.current)return;
        setSchools(s.map(schoolFromApi));setTutors(t.map(tutorFromApi));setStudents(st.map(studentFromApi));
      } else if (user.role === 'tutor') {
        const t = await apiRequest<any>('/tutors/me');
        if (version !== requestVersion.current) return;
        setTutors([tutorFromApi(t)]);
        setSchools((t.schoolAssignments || []).filter((a:any)=>a.status==='ACTIVE').map((a:any)=>schoolFromApi(a.school)));
        setStudents([]);
      } else if (user.role === 'student') {
        const student = await apiRequest<any>('/students/me');
        if (version !== requestVersion.current) return;
        setStudents([studentFromApi(student)]);setSchools([]);setTutors([]);
      } else { setSchools([]); setTutors([]); setStudents([]); }
      const n = await apiRequest<any[]>('/notifications');
      if (version !== requestVersion.current) return;
      setNotifications(n.map(x => ({...x, targetRole: x.targetRole?.toLowerCase() || 'all', timestamp: x.createdAt, type: x.type.toLowerCase()})));
    } catch(err) { if (version === requestVersion.current) setDataError(err instanceof Error ? err.message : 'Unable to load records.'); }
    finally { if (version === requestVersion.current) setDataLoading(false); }
  };
  useEffect(() => { setSchools([]); setTutors([]); setStudents([]); setNotifications([]);
    void refreshData(); return()=>{++requestVersion.current;};
  }, [user?.id]);
  const schoolPayload = (s: Partial<School>) => ({
    name:s.name, code:s.code, address:s.address, contactPerson:s.contactPerson,
    contactEmail:s.contactEmail, contactPhone:s.contactPhone,
    gradesOffered:s.gradesOffered?.map(gradeToApi), activeStatus:s.activeStatus?.toUpperCase(),
  });
  const addSchool: AppContextType['addSchool'] = async data => {
    await apiRequest('/schools',{method:'POST',body:JSON.stringify(schoolPayload(data))});
    await refreshData();
  };
  const updateSchool: AppContextType['updateSchool'] = async (id,data) => {
    await apiRequest('/schools/'+encodeURIComponent(id),{method:'PATCH',body:JSON.stringify(schoolPayload(data))});
    await refreshData();
  };
  const unavailable = (): never => {throw new Error('This workflow is not connected yet.');};
  const markNotificationRead = async (id: string) => {
    try { await apiRequest('/notifications/'+encodeURIComponent(id)+'/read',{method:'PATCH'}); await refreshData(); }
    catch(err) {setDataError(err instanceof Error ? err.message : 'Unable to save.');}
  };
  const markAllNotificationsRead = async () => {
    try { await apiRequest('/notifications/read-all',{method:'PATCH'}); await refreshData(); }
    catch(err) {setDataError(err instanceof Error ? err.message : 'Unable to save.');}
  };
  const currentUser: User = user || {id:'',name:'',email:'',role:'admin',createdAt:''};
  return <AppContext.Provider value={{currentUser,currentRole:currentUser.role, switchRole:()=>{},
    users:user?[user]:[], schools,tutors,students,notifications,
    schedules:[],reports:[],performanceRecords:[],tutorRatings:[],projects:[],submissions:[],activityLogs:[],
    dataLoading,dataError,refreshData,addSchool,updateSchool,
    addTutor:unavailable,updateTutor:unavailable,deactivateTutor:unavailable,
    addStudent:unavailable,updateStudent:unavailable,updateStudentStatus:unavailable,
    addSchedule:unavailable,updateSchedule:unavailable,deleteSchedule:unavailable,
    submitLessonReport:unavailable,updateLessonReport:unavailable,submitProjectCode:unavailable,reviewSubmission:unavailable,
    markNotificationRead,markAllNotificationsRead,
  }}>{children}</AppContext.Provider>;
};
export function useApp(){ const context=useContext(AppContext); if(!context)throw new Error('AppProvider is required');return context; }
