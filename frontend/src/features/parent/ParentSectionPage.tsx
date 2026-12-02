import React, { useState, useEffect } from 'react';
import {
  Users, Search, CheckCircle2, Award, BookOpen, Star,
  ExternalLink, Mail, Phone, Calendar, ArrowRight, ShieldCheck, Terminal, LogOut
} from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';

export const ParentSectionPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const initialCode = searchParams.get('code') || 'MHS-Kevin';

  const [studentCode, setStudentCode] = useState(initialCode);
  const [searchedStudent, setSearchedStudent] = useState<any>({
    name: 'Kevin Ochieng',
    school: 'Moi High School Kabarak',
    class: 'Grade 9 - Innovators',
    course: 'Web Development Foundations & CSS',
    leadTutor: 'Dennis Kiprono',
    rating: 'Exceeds Expectation',
    progress: 92,
    attendanceRate: 94,
    completedProjects: 4,
    recentProject: 'Nakuru Eco-Tourism Portal',
    tutorRemark: 'Kevin consistently produces clean, valid HTML5 and CSS. His DOM manipulation logic in JavaScript is maturing nicely with strong algorithmic problem solving.',
    parentContact: 'Mary Ochieng (mary.ochieng@gmail.com)'
  });

  const studentsDatabase: Record<string, any> = {
    'MHS-Kevin': {
      name: 'Kevin Ochieng',
      school: 'Moi High School Kabarak',
      class: 'Grade 9 - Innovators',
      course: 'Web Development Foundations & CSS',
      leadTutor: 'Dennis Kiprono',
      rating: 'Exceeds Expectation',
      progress: 92,
      attendanceRate: 94,
      completedProjects: 4,
      recentProject: 'Nakuru Eco-Tourism Portal',
      tutorRemark: 'Kevin consistently produces clean, valid HTML5 and CSS. His DOM manipulation logic in JavaScript is maturing nicely with strong algorithmic problem solving.',
      parentContact: 'Mary Ochieng (mary.ochieng@gmail.com)'
    },
    'MHS-Melissa': {
      name: 'Melissa Mwaura',
      school: 'Moi High School Kabarak',
      class: 'Grade 8 Sun',
      course: 'Computational Thinking & Web Architecture',
      leadTutor: 'Dennis Kiprono',
      rating: 'Exceeds Expectation',
      progress: 96,
      attendanceRate: 98,
      completedProjects: 5,
      recentProject: 'Solar System Scientific Calculator',
      tutorRemark: 'Outstanding performance across weekly quiz checkpoints. Melissa has demonstrated remarkable autonomy in debugging JavaScript syntax.',
      parentContact: 'David Mwaura (david.mwaura@gmail.com)'
    },
    'NHS-Brian': {
      name: 'Brian Kipchoge',
      school: 'Nakuru High School',
      class: 'Grade 10 - Tech Titans',
      course: 'JavaScript & DOM Scripting',
      leadTutor: 'Dennis Kiprono',
      rating: 'Meets Expectation',
      progress: 84,
      attendanceRate: 90,
      completedProjects: 3,
      recentProject: 'Menengai Agri-Trade App',
      tutorRemark: 'Brian shows strong grasp of layout concepts and active participation in practical computer lab exercises.',
      parentContact: 'Joseph Kipchoge (j.kipchoge@gmail.com)'
    }
  };

  useEffect(() => {
    const code = searchParams.get('code');
    if (code && studentsDatabase[code]) {
      setStudentCode(code);
      setSearchedStudent(studentsDatabase[code]);
    }
  }, [searchParams]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const query = studentCode.trim();
    if (studentsDatabase[query]) {
      setSearchedStudent(studentsDatabase[query]);
    } else {
      alert(`Student with code "${query}" not found in current term register. Try "MHS-Kevin" or "MHS-Melissa".`);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-800 font-sans antialiased">
      {/* Header */}
      <header className="sticky top-0 z-30 bg-white border-b border-slate-200/80 shadow-xs px-4 sm:px-8 h-16 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-slate-900 flex items-center justify-center text-white font-bold text-sm">
            <Terminal className="w-4 h-4 text-emerald-400" />
          </div>
          <span className="font-black text-lg tracking-tight text-slate-900">
            CODE<span className="text-[#B8005A]">WORKS</span>
          </span>
          <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200">
            Parent Portal
          </span>
        </Link>

        <div className="flex items-center gap-3">
          <Link
            to="/parent/login"
            className="text-xs font-semibold px-3 py-1.5 rounded-lg text-rose-600 hover:text-rose-700 hover:bg-rose-50 border border-rose-200 transition flex items-center gap-1.5"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Switch Student / Log Out</span>
          </Link>
          <Link
            to="/"
            className="text-xs font-semibold px-3 py-1.5 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-100 border border-slate-200 transition"
          >
            Public Site
          </Link>
        </div>
      </header>

      {/* Hero Search Box */}
      <main className="max-w-4xl mx-auto px-4 py-8 sm:py-12 space-y-8">
        <div className="text-center space-y-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 border border-blue-200 text-blue-700 text-xs font-bold">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Verified Guardian Progress Access</span>
          </div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight">
            Track Your Child's Coding Journey
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 max-w-lg mx-auto">
            View live CBC competencies, completed web development projects, lab attendance, and instructor evaluation remarks.
          </p>
        </div>

        {/* Search Bar */}
        <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-sm">
          <form onSubmit={handleSearch} className="flex flex-col sm:flex-row items-center gap-3">
            <div className="relative flex-1 w-full">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={studentCode}
                onChange={(e) => setStudentCode(e.target.value)}
                placeholder="Enter Student Code (e.g. MHS-Kevin, MHS-Melissa, NHS-Brian)..."
                className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-900 focus:outline-none focus:border-slate-800"
              />
            </div>
            <button
              type="submit"
              className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-[#2F7BE6] hover:bg-[#2569c7] text-white font-bold text-xs shadow-xs transition"
            >
              Lookup Progress
            </button>
          </form>
          <div className="mt-2 text-right">
            <span className="text-[11px] text-slate-400">
              Try demo codes: <button onClick={() => setStudentCode('MHS-Kevin')} className="text-blue-600 underline font-semibold">MHS-Kevin</button> or <button onClick={() => setStudentCode('MHS-Melissa')} className="text-blue-600 underline font-semibold">MHS-Melissa</button>
            </span>
          </div>
        </div>

        {/* Student Progress Overview Card */}
        {searchedStudent && (
          <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-sm space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-100">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Enrolled Learner Profile
                </span>
                <h2 className="text-2xl font-black text-slate-900 tracking-tight mt-0.5">
                  {searchedStudent.name}
                </h2>
                <p className="text-xs text-slate-500">
                  {searchedStudent.school} • {searchedStudent.class}
                </p>
              </div>

              <div className="self-start sm:self-auto">
                <span className="px-3 py-1.5 rounded-full text-xs font-bold bg-blue-50 text-blue-700 border border-blue-200">
                  {searchedStudent.rating}
                </span>
              </div>
            </div>

            {/* Metrics */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-center">
                <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">Course Mastery</span>
                <span className="text-2xl font-black text-[#2F7BE6]">{searchedStudent.progress}%</span>
              </div>
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-center">
                <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">Attendance</span>
                <span className="text-2xl font-black text-emerald-600">{searchedStudent.attendanceRate}%</span>
              </div>
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-center">
                <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">Projects Completed</span>
                <span className="text-2xl font-black text-purple-600">{searchedStudent.completedProjects}</span>
              </div>
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-center">
                <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">Curriculum Track</span>
                <span className="text-xs font-bold text-slate-800 line-clamp-2 mt-1">Web Development</span>
              </div>
            </div>

            {/* Tutor Evaluation Remarks */}
            <div className="p-5 rounded-xl bg-emerald-50/60 border border-emerald-200/80 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-emerald-900 uppercase tracking-wider">
                  Lead Instructor Evaluation (Term 3 2026)
                </span>
                <span className="text-[11px] font-semibold text-emerald-700">
                  By: {searchedStudent.leadTutor}
                </span>
              </div>
              <p className="text-xs text-slate-700 leading-relaxed italic">
                "{searchedStudent.tutorRemark}"
              </p>
            </div>

            {/* Recent Project Showcase Link */}
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Recent Student Submission</span>
                <span className="text-sm font-bold text-slate-900">{searchedStudent.recentProject}</span>
              </div>
              <Link
                to="/portal/projects"
                target="_blank"
                className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs flex items-center gap-1.5 transition"
              >
                <span>View Live Web Demo</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};
