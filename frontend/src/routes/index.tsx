import {StudentLesson} from '../features/student/StudentLesson';
import {LessonSession} from '../features/tutor/LessonSession';
import {StudentDashboard} from '../features/student/StudentDashboard';
import {TutorSchools} from '../features/tutor/TutorSchools';
import {TutorDashboard} from '../features/tutor/TutorDashboard';
import {AdminDashboard} from '../features/admin/AdminDashboard';
import {SchoolAdminManagement} from '../features/admin/SchoolAdminManagement';
import {SchoolOverview,SchoolDetails,SchoolTutors} from '../features/school/SchoolWorkspace';
import {TopicQuizzes} from '../features/TopicQuizzes';
import {StudentSandbox} from '../features/student/StudentSandbox';
import {StudentNotifications} from '../features/student/StudentNotifications';
import {TutorStudentDirectory} from '../features/tutor/TutorStudentDirectory';
import {AccountSettings} from '../features/AccountSettings';
import {PerformancePage} from '../features/PerformancePage';
import {ProjectWorkspace} from '../features/ProjectWorkspace';
import {LessonReports,StudentAttendance} from '../features/LessonReports';
import {LessonScheduling} from '../features/LessonScheduling';
import {StudentManagement} from '../features/admin/StudentManagement';
import {TutorManagement} from '../features/admin/TutorManagement';
import {Unconnected,DataBoundary} from '../features/LivePages';
import { useAuth, workspaceFor } from '../context/AuthContext';
import type { UserRole } from '../types';
import React from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';

// Public Marketing Website
import { PublicMarketingHome } from '../features/public/PublicMarketingHome';

// Dedicated Role-Specific Logins

// Unified Role Authentication Gateway
import { UnifiedPortalLogin } from '../features/auth/UnifiedPortalLogin';

// Smart Brains / Codeworks Tutor Portal Layout & Modules
import { PortalLayout } from '../components/layout/PortalLayout';

// Original App Shell (for Admin & Student workspaces)
import { AppShell } from '../components/layout/AppShell';

// Admin Pages
import { AdminSchools } from '../features/admin/AdminSchools';

// Tutor Pages

// Student Pages

const Protected: React.FC<{role: UserRole; children: React.ReactNode}> = ({role, children}) => {
  const {user, loading} = useAuth();
  const location=useLocation();
  if (loading) return <div role="status" className="p-8">Checking your session...</div>;
  if (!user) return <Navigate to="/login" replace />;
  if (user.role !== role) return <Navigate to={workspaceFor(user.role)} replace />;
  const accountPath=user.role==='school_admin'?'/school/settings':user.role==='admin'?'/admin/settings':user.role==='tutor'?'/portal/settings':'/student/settings';
  if(user.mustChangePassword&&location.pathname!==accountPath)return <Navigate to={accountPath} replace />;
  return <>{children}</>;
};

export const AppRoutes: React.FC = () => {
  return (
    <Routes>
      {/* ─── 1. Public Marketing Website & Dedicated Role Logins ──── */}
      <Route path="/" element={<PublicMarketingHome />} />

      {/* Parent Section */}
      <Route path="/parent" element={<Navigate to="/login?role=parent" replace />} />
      <Route path="/parent/login" element={<Navigate to="/login?role=parent" replace />} />

      {/* School Section */}

      <Route path="/school/login" element={<Navigate to="/login?role=school_admin" replace />} />

      {/* Student Section Login */}
      <Route path="/student/login" element={<Navigate to="/login?role=student" replace />} />

      {/* Tutor Section Login */}
      <Route path="/tutor/login" element={<Navigate to="/login?role=tutor" replace />} />

      {/* ─── 2. Unified Role-Based Authentication Gateway ────────────── */}
      <Route path="/login" element={<UnifiedPortalLogin />} />

      {/* ─── 3. Tutor Portal (Smart Brains Modules) ─────────────────── */}
      <Route path="/portal" element={<Protected role="tutor"><PortalLayout /></Protected>}>
        <Route index element={<Navigate to="/portal/dashboard" replace />} />
        <Route path="settings" element={<AccountSettings />} />
        <Route path="dashboard" element={<TutorDashboard />} />
        <Route path="lessons" element={<Navigate to="/portal/timetable" replace />} />
        <Route path="timetable" element={<LessonScheduling />} />
        <Route path="lessons/:id/session" element={<LessonSession />} />
        <Route path="form-links" element={<Navigate to="/portal/dashboard" replace />} />
        <Route path="schools" element={<TutorSchools />} />
        <Route path="students" element={<TutorStudentDirectory />} />
        <Route path="projects" element={<ProjectWorkspace />} />
        <Route path="home-projects" element={<Navigate to="/portal/projects" replace />} />
        <Route path="code-lab" element={<Unconnected title="Code interface" />} />
        <Route path="performance" element={<PerformancePage />} />
        <Route path="quizzes" element={<TopicQuizzes />} />
        <Route path="ratings" element={<Unconnected title="Faculty Ratings" />} />
        <Route path="reports" element={<LessonReports />} />
      </Route>

      <Route path="/school" element={<Protected role="school_admin"><AppShell /></Protected>}>
        <Route index element={<SchoolOverview />} />
        <Route path="details" element={<SchoolDetails />} />
        <Route path="tutors" element={<SchoolTutors />} />
        <Route path="students" element={<StudentManagement />} />
        <Route path="schedules" element={<LessonScheduling />} />
        <Route path="projects" element={<ProjectWorkspace />} />
        <Route path="performance" element={<PerformancePage />} />
        <Route path="reports" element={<LessonReports />} />
        <Route path="settings" element={<AccountSettings />} />
      </Route>
      {/* ─── 4. Admin Portal (Original Executive Suite) ─────────────── */}
      <Route path="/admin" element={<Protected role="admin"><AppShell /></Protected>}>
        <Route index element={<AdminDashboard />} />
        <Route path="school-admins" element={<SchoolAdminManagement />} />
        <Route path="tutors" element={<TutorManagement />} />
        <Route path="schools" element={<DataBoundary><AdminSchools /></DataBoundary>} />
        <Route path="students" element={<StudentManagement />} />
        <Route path="projects" element={<ProjectWorkspace />} />
        <Route path="schedules" element={<LessonScheduling />} />
        <Route path="performance" element={<PerformancePage />} />
        <Route path="reports" element={<LessonReports />} />
        <Route path="settings" element={<AccountSettings />} />
      </Route>

      {/* ─── 5. Student Portal (Original Learner Suite) ─────────────── */}
      <Route path="/student" element={<Protected role="student"><AppShell /></Protected>}>
        <Route index element={<StudentDashboard />} />
        <Route path="sandbox" element={<StudentSandbox />} />
        <Route path="quizzes" element={<TopicQuizzes />} />
        <Route path="home-projects" element={<ProjectWorkspace homeOnly />} />
        <Route path="performance" element={<PerformancePage />} />
        <Route path="reports" element={<StudentAttendance />} />
        <Route path="projects" element={<ProjectWorkspace />} />
        <Route path="schedule" element={<LessonScheduling />} />
        <Route path="lessons/:id" element={<StudentLesson />} />
        <Route path="code-reviews" element={<Navigate to="/student/projects?tab=submissions" replace />} />
        <Route path="notifications" element={<StudentNotifications />} />
        <Route path="settings" element={<AccountSettings />} />
        <Route path="profile" element={<Navigate to="/student/settings" replace />} />
      </Route>

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};
