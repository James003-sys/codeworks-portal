export type PerformanceTier = 'NO_QUIZ_YET' | 'BELOW' | 'APPROACHING' | 'MEETS' | 'EXCEEDS';
export type ProjectCategory = 'ALL' | 'WEBSITES' | 'PHONE_APPS' | 'ROBOTICS' | 'AI';
export type ProjectStatus = 'NOT_STARTED' | 'IN_PROGRESS' | 'COMPLETED' | 'SUBMITTED' | 'REVIEWED';

export interface School {
  id: string;
  name: string;
  code: string;
  logoUrl?: string;
  address: string;
  contactPerson: string;
  contactEmail: string;
  contactPhone: string;
  totalStudents: number;
  rating: number; // e.g. 3.9 / 4.0
  completedLessonsCount: number;
  totalLessonsCount: number; // e.g. 131
}

export interface ClassItem {
  id: string;
  schoolId: string;
  className: string;
  courseName: string;
  enrolledCount: number;
  completedLessons: number;
  totalLessons: number;
  averageScore: number;
  registrationCode: string;
}

export interface Student {
  id: string;
  schoolId: string;
  schoolName?: string;
  classId: string;
  className?: string;
  name: string;
  gender: 'MALE' | 'FEMALE';
  username: string; // e.g. "MHS-Kevin"
  performanceRating: PerformanceTier;
  lastSeen: string;
  parentStatus: string;
  overallProgress: number; // percentage
}

export interface Project {
  id: string;
  studentId: string;
  studentName?: string;
  schoolName?: string;
  className?: string;
  title: string;
  category: ProjectCategory;
  course: string;
  topic: string;
  status: ProjectStatus;
  codeHtml: string;
  codeCss: string;
  codeJs: string;
  createdAt: string;
}

export interface HomeProjectAssignment {
  id: string;
  studentId: string;
  studentName: string;
  schoolName: string;
  className: string;
  projectId: string;
  title: string;
  deadline: string;
  status: ProjectStatus;
  evaluationScore?: number;
  evaluationFeedback?: string;
  codeHtml: string;
  codeCss: string;
  codeJs: string;
  guideContent?: string;
  hints?: string[];
}
