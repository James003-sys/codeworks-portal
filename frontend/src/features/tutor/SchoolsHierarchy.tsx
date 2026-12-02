import React, { useState } from 'react';
import {
  Search, ArrowLeft, School as SchoolIcon, Users,
  CheckCircle2, Star, BookOpen, UserCheck, ChevronRight, LayoutGrid, List
} from 'lucide-react';

interface SchoolData {
  id: string;
  name: string;
  code: string;
  logo: string;
  totalStudents: number;
  completedLessons: number;
  totalLessons: number;
  rating: number;
  mostEnrolledClass: string;
  classes: ClassData[];
}

interface ClassData {
  id: string;
  name: string;
  course: string;
  enrolled: number;
  completedLessons: number;
  totalLessons: number;
  averageScore: number;
  topStudent: string;
  studentsCompleted: number;
  roster: StudentRoster[];
}

interface StudentRoster {
  id: number;
  name: string;
  username: string;
  rating: 'Exceeds' | 'Meets' | 'Approaching' | 'Below' | 'No Quiz';
  progress: number;
}

export const SchoolsHierarchy: React.FC = () => {
  const [level, setLevel] = useState<'level1' | 'level2' | 'level3'>('level1');
  const [selectedSchool, setSelectedSchool] = useState<SchoolData | null>(null);
  const [selectedClass, setSelectedClass] = useState<ClassData | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [classViewMode, setClassViewMode] = useState<'card' | 'table'>('table');
  const [promotionRequested, setPromotionRequested] = useState(false);

  const sampleSchools: SchoolData[] = [
    {
      id: 'sch-1',
      name: 'Moi High School Kabarak',
      code: 'MHS',
      logo: 'https://images.unsplash.com/photo-1546410531-bb4caa6b424d?auto=format&fit=crop&w=120&q=80',
      totalStudents: 68,
      completedLessons: 96,
      totalLessons: 131,
      rating: 3.9,
      mostEnrolledClass: 'Grade 8 Sun',
      classes: [
        {
          id: 'cls-sun',
          name: 'Grade 8 Sun',
          course: 'Computational Thinking & Web Architecture',
          enrolled: 28,
          completedLessons: 16,
          totalLessons: 20,
          averageScore: 86.4,
          topStudent: 'Melissa Mwaura',
          studentsCompleted: 23,
          roster: [
            { id: 101, name: 'Melissa Mwaura', username: 'MHS-Melissa', rating: 'Exceeds', progress: 96 },
            { id: 102, name: 'Kevin Ochieng', username: 'MHS-Kevin', rating: 'Exceeds', progress: 92 },
            { id: 103, name: 'Brian Kipchoge', username: 'MHS-Brian', rating: 'Meets', progress: 85 },
            { id: 104, name: 'Mercy Akinyi', username: 'MHS-Mercy', rating: 'Approaching', progress: 74 },
          ],
        },
        {
          id: 'cls-1',
          name: 'Grade 9 - Innovators',
          course: 'HTML 1 & CSS Layouts',
          enrolled: 22,
          completedLessons: 18,
          totalLessons: 20,
          averageScore: 88.5,
          topStudent: 'Kevin Ochieng',
          studentsCompleted: 19,
          roster: [
            { id: 1, name: 'Kevin Ochieng', username: 'MHS-Kevin', rating: 'Exceeds', progress: 95 },
            { id: 2, name: 'Grace Wambui', username: 'MHS-Grace', rating: 'Exceeds', progress: 92 },
            { id: 3, name: 'Brian Kipchoge', username: 'MHS-Brian', rating: 'Meets', progress: 84 },
            { id: 4, name: 'Mercy Akinyi', username: 'MHS-Mercy', rating: 'Approaching', progress: 71 },
          ],
        },
        {
          id: 'cls-2',
          name: 'Grade 10 - Tech Titans',
          course: 'JavaScript & DOM Scripting',
          enrolled: 24,
          completedLessons: 14,
          totalLessons: 20,
          averageScore: 82.0,
          topStudent: 'Samuel Rotich',
          studentsCompleted: 16,
          roster: [
            { id: 1, name: 'Samuel Rotich', username: 'MHS-Samuel', rating: 'Meets', progress: 85 },
            { id: 2, name: 'Joy Nduta', username: 'MHS-Joy', rating: 'Approaching', progress: 68 },
          ],
        },
        {
          id: 'cls-3',
          name: 'Grade 8 - Robotic Minds',
          course: '2.0 Motor Car & Sensors',
          enrolled: 22,
          completedLessons: 12,
          totalLessons: 20,
          averageScore: 79.4,
          topStudent: 'Ian Kimani',
          studentsCompleted: 14,
          roster: [
            { id: 1, name: 'Ian Kimani', username: 'MHS-Ian', rating: 'Exceeds', progress: 90 },
            { id: 2, name: 'Diana Cherop', username: 'MHS-Diana', rating: 'Meets', progress: 78 },
          ],
        },
      ],
    },
    {
      id: 'sch-2',
      name: 'Nakuru High School',
      code: 'NHS',
      logo: 'https://images.unsplash.com/photo-1580582932707-520aed937b7b?auto=format&fit=crop&w=120&q=80',
      totalStudents: 84,
      completedLessons: 104,
      totalLessons: 131,
      rating: 3.8,
      mostEnrolledClass: 'Grade 10 - Senior Coders',
      classes: [],
    },
    {
      id: 'sch-3',
      name: 'Menengai High School',
      code: 'MNG',
      logo: 'https://images.unsplash.com/photo-1509062522246-3755977927d7?auto=format&fit=crop&w=120&q=80',
      totalStudents: 52,
      completedLessons: 78,
      totalLessons: 131,
      rating: 3.7,
      mostEnrolledClass: 'Grade 9 - Web Explorers',
      classes: [],
    },
    {
      id: 'sch-4',
      name: 'Greensteds International School',
      code: 'GIS',
      logo: 'https://images.unsplash.com/photo-1523050854058-8df90110c9f1?auto=format&fit=crop&w=120&q=80',
      totalStudents: 45,
      completedLessons: 112,
      totalLessons: 131,
      rating: 4.0,
      mostEnrolledClass: 'Grade 7 - Junior Scratch',
      classes: [],
    },
  ];

  const filteredSchools = sampleSchools.filter((s) =>
    s.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // ─────────────────────────────────────────────────────────────────────────────
  // LEVEL 1: Assigned Schools List
  // ─────────────────────────────────────────────────────────────────────────────
  if (level === 'level1') {
    return (
      <div className="space-y-6 max-w-7xl mx-auto">
        <div className="pb-4 border-b border-slate-200">
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">Assigned Schools</h1>
          <p className="text-xs text-slate-500 mt-1">
            Browse and manage all secondary institutions assigned to your instruction portfolio.
          </p>
        </div>

        <div className="relative max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search schools..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white border border-slate-200 text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:border-slate-800 transition shadow-xs"
          />
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {filteredSchools.map((school) => (
            <div
              key={school.id}
              onClick={() => {
                setSelectedSchool(school);
                setLevel('level2');
              }}
              className="p-5 rounded-2xl bg-white border border-slate-200 hover:border-slate-400 cursor-pointer transition shadow-xs hover:shadow-sm flex flex-col justify-between group"
            >
              <div>
                <div className="w-14 h-14 rounded-2xl overflow-hidden bg-slate-100 mb-4 border border-slate-200">
                  <img src={school.logo} alt={school.name} className="w-full h-full object-cover" />
                </div>
                <h3 className="font-bold text-slate-900 group-hover:text-emerald-700 transition text-base leading-snug">
                  {school.name}
                </h3>
                <span className="inline-block mt-1 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                  Code: {school.code}
                </span>
              </div>

              <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                <span>{school.totalStudents} Students</span>
                <span className="flex items-center text-slate-900 font-bold group-hover:translate-x-1 transition">
                  View <ChevronRight className="w-3.5 h-3.5 ml-1" />
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // ─────────────────────────────────────────────────────────────────────────────
  // LEVEL 2: School Overview
  // ─────────────────────────────────────────────────────────────────────────────
  if (level === 'level2' && selectedSchool) {
    return (
      <div className="space-y-6 max-w-7xl mx-auto">
        <button
          onClick={() => setLevel('level1')}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-slate-900 transition"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Schools</span>
        </button>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl overflow-hidden bg-slate-100 border border-slate-200 shrink-0">
              <img src={selectedSchool.logo} alt={selectedSchool.name} className="w-full h-full object-cover" />
            </div>
            <div>
              <h1 className="text-2xl font-black text-slate-900">{selectedSchool.name}</h1>
              <p className="text-xs text-slate-500">Institution Overview & Active Classes</p>
            </div>
          </div>

          <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl text-xs font-bold">
            <button
              onClick={() => setClassViewMode('table')}
              className={`p-1.5 rounded-lg ${classViewMode === 'table' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500'}`}
              title="Table View"
            >
              <List className="w-4 h-4" />
            </button>
            <button
              onClick={() => setClassViewMode('card')}
              className={`p-1.5 rounded-lg ${classViewMode === 'card' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500'}`}
              title="Card View"
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* 4 Clean School KPI Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="p-4 rounded-xl bg-white border border-slate-200 shadow-xs">
            <span className="text-[11px] font-bold text-slate-400 uppercase">Total Students</span>
            <div className="text-2xl font-black text-slate-900 mt-1">{selectedSchool.totalStudents}</div>
          </div>
          <div className="p-4 rounded-xl bg-white border border-slate-200 shadow-xs">
            <span className="text-[11px] font-bold text-slate-400 uppercase">Lessons Completed</span>
            <div className="text-2xl font-black text-slate-900 mt-1">
              {selectedSchool.completedLessons}{' '}
              <span className="text-sm font-normal text-slate-400">of {selectedSchool.totalLessons}</span>
            </div>
          </div>
          <div className="p-4 rounded-xl bg-white border border-slate-200 shadow-xs">
            <span className="text-[11px] font-bold text-slate-400 uppercase">Most Enrolled Class</span>
            <div className="text-base font-bold text-slate-800 mt-1 truncate">
              {selectedSchool.mostEnrolledClass}
            </div>
          </div>
          <div className="p-4 rounded-xl bg-white border border-slate-200 shadow-xs">
            <span className="text-[11px] font-bold text-slate-400 uppercase">Overall School Rating</span>
            <div className="text-2xl font-black text-amber-600 mt-1">
              {selectedSchool.rating} <span className="text-sm font-normal text-slate-400">/ 4.0</span>
            </div>
          </div>
        </div>

        {/* Class Statistics Section */}
        <div>
          <h2 className="text-base font-bold text-slate-900 mb-3">Class Statistics</h2>

          {classViewMode === 'table' ? (
            <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-xs">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50/75 text-slate-500 font-bold uppercase tracking-wider">
                    <th className="p-4">Class Name</th>
                    <th className="p-4">Course</th>
                    <th className="p-4">Enrolled</th>
                    <th className="p-4">Lessons Progress</th>
                    <th className="p-4">Avg Score</th>
                    <th className="p-4 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-700">
                  {selectedSchool.classes.map((cls) => {
                    const pct = Math.round((cls.completedLessons / cls.totalLessons) * 100);
                    return (
                      <tr key={cls.id} className="hover:bg-slate-50/60 transition">
                        <td className="p-4 font-bold text-slate-900">{cls.name}</td>
                        <td className="p-4 text-slate-600 font-medium">{cls.course}</td>
                        <td className="p-4">{cls.enrolled} Students</td>
                        <td className="p-4 w-48">
                          <div className="flex items-center gap-2">
                            <div className="flex-1 h-2 bg-slate-100 rounded-full overflow-hidden">
                              <div
                                className="h-full bg-emerald-500 rounded-full"
                                style={{ width: `${pct}%` }}
                              />
                            </div>
                            <span className="text-[11px] text-slate-500 font-semibold">{pct}%</span>
                          </div>
                        </td>
                        <td className="p-4 font-bold text-slate-900">{cls.averageScore}%</td>
                        <td className="p-4 text-right">
                          <button
                            onClick={() => {
                              setSelectedClass(cls);
                              setLevel('level3');
                            }}
                            className="px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs"
                          >
                            Open Class
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {selectedSchool.classes.map((cls) => (
                <div
                  key={cls.id}
                  onClick={() => {
                    setSelectedClass(cls);
                    setLevel('level3');
                  }}
                  className="p-5 rounded-2xl bg-white border border-slate-200 hover:border-slate-400 cursor-pointer transition shadow-xs"
                >
                  <h3 className="font-bold text-slate-900">{cls.name}</h3>
                  <p className="text-xs text-slate-500 mt-1">{cls.course}</p>
                  <div className="mt-4 flex justify-between text-xs text-slate-500">
                    <span>Enrolled: {cls.enrolled}</span>
                    <span className="font-bold text-slate-800">Score: {cls.averageScore}%</span>
                  </div>
                  <div className="mt-3 h-2 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-emerald-500 rounded-full"
                      style={{ width: `${(cls.completedLessons / cls.totalLessons) * 100}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  }

  // ─────────────────────────────────────────────────────────────────────────────
  // LEVEL 3: Class Detail
  // ─────────────────────────────────────────────────────────────────────────────
  if (level === 'level3' && selectedClass && selectedSchool) {
    return (
      <div className="space-y-6 max-w-7xl mx-auto">
        <button
          onClick={() => setLevel('level2')}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-slate-900 transition"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to {selectedSchool.name}</span>
        </button>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
          <div>
            <h1 className="text-2xl font-black text-slate-900">{selectedClass.name}</h1>
            <p className="text-xs text-slate-500 font-semibold mt-1">Course: {selectedClass.course}</p>
          </div>

          <button
            onClick={() => setPromotionRequested(true)}
            className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs transition flex items-center gap-2 self-start sm:self-auto"
          >
            <UserCheck className="w-3.5 h-3.5 text-emerald-400" />
            <span>{promotionRequested ? 'Promotion Requested ✓' : 'Request to Promote Students'}</span>
          </button>
        </div>

        {/* 4 Clean Metric Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="p-4 rounded-xl bg-white border border-slate-200 shadow-xs">
            <span className="text-[11px] font-bold text-slate-400 uppercase">Total Students</span>
            <div className="text-2xl font-black text-slate-900 mt-1">{selectedClass.enrolled}</div>
          </div>
          <div className="p-4 rounded-xl bg-white border border-slate-200 shadow-xs">
            <span className="text-[11px] font-bold text-slate-400 uppercase">Completed Course</span>
            <div className="text-2xl font-black text-emerald-600 mt-1">
              {selectedClass.studentsCompleted}
            </div>
          </div>
          <div className="p-4 rounded-xl bg-white border border-slate-200 shadow-xs">
            <span className="text-[11px] font-bold text-slate-400 uppercase">Top Student</span>
            <div className="text-base font-bold text-slate-800 mt-1 truncate">{selectedClass.topStudent}</div>
          </div>
          <div className="p-4 rounded-xl bg-white border border-slate-200 shadow-xs">
            <span className="text-[11px] font-bold text-slate-400 uppercase">Average Performance</span>
            <div className="mt-1">
              <span className="inline-block px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 font-bold text-xs">
                {selectedClass.averageScore}% (Meets)
              </span>
            </div>
          </div>
        </div>

        {/* Class Roster Table */}
        <div className="space-y-3">
          <h2 className="text-base font-bold text-slate-900">Enrolled Student Roster</h2>

          <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-xs">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/75 text-slate-500 font-bold uppercase tracking-wider">
                  <th className="p-4">#</th>
                  <th className="p-4">NAME</th>
                  <th className="p-4">USERNAME</th>
                  <th className="p-4">PERFORMANCE RATING</th>
                  <th className="p-4">PROGRESS</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {selectedClass.roster.map((student) => {
                  const ratingBadges = {
                    Exceeds: 'bg-blue-50 text-blue-700 border border-blue-200',
                    Meets: 'bg-emerald-50 text-emerald-700 border border-emerald-200',
                    Approaching: 'bg-amber-50 text-amber-700 border border-amber-200',
                    Below: 'bg-red-50 text-red-700 border border-red-200',
                    'No Quiz': 'bg-slate-100 text-slate-600 border border-slate-200',
                  };

                  return (
                    <tr key={student.id} className="hover:bg-slate-50/60 transition">
                      <td className="p-4 text-slate-400 font-mono">{student.id}</td>
                      <td className="p-4 font-bold text-slate-900">{student.name}</td>
                      <td className="p-4 font-mono text-slate-600">{student.username}</td>
                      <td className="p-4">
                        <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${ratingBadges[student.rating]}`}>
                          {student.rating}
                        </span>
                      </td>
                      <td className="p-4 font-bold text-slate-900">{student.progress}%</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  }

  return null;
};
