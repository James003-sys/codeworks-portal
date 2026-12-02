import React, { useState } from 'react';
import { Search, RotateCcw, ExternalLink, Calendar, Globe, Smartphone, Cpu, Sparkles, Filter } from 'lucide-react';

type ProjectTab = 'All' | 'Websites' | 'Phone Apps' | 'Robotics' | 'AI';

interface ShowcaseProject {
  id: string;
  title: string;
  category: 'Websites' | 'Phone Apps' | 'Robotics' | 'AI';
  studentName: string;
  course: string;
  className: string;
  topic: string;
  date: string;
  status: 'In Progress' | 'Completed';
  previewHtml: string;
}

export const StudentProjectsShowcase: React.FC = () => {
  const [activeTab, setActiveTab] = useState<ProjectTab>('All');
  const [search, setSearch] = useState('');
  const [selectedSchool, setSelectedSchool] = useState('All');
  const [selectedClass, setSelectedClass] = useState('All');
  const [selectedCourse, setSelectedCourse] = useState('All');

  const projects: ShowcaseProject[] = [
    {
      id: 'proj-1',
      title: 'Nakuru Eco-Tourism Portal',
      category: 'Websites',
      studentName: 'Kevin Ochieng',
      course: 'HTML 1 & CSS Layouts',
      className: 'Grade 9 - Innovators',
      topic: 'Semantic Web & Grid Layouts',
      date: 'Nov 03, 2026',
      status: 'In Progress',
      previewHtml: `<div style="background:#F8FAFC; color:#0F172A; padding:24px; text-align:center; height:100%; font-family:sans-serif; display:flex; flex-direction:column; justify-content:center; border:1px solid #E2E8F0; border-radius:12px;">
        <h4 style="margin:0; font-size:16px; color:#1E293B; font-weight:bold;">Flamingo Sanctuary Guide</h4>
        <p style="font-size:12px; color:#64748B; margin:6px 0;">Lake Nakuru Conservation</p>
        <button style="background:#2563EB; color:white; border:none; padding:7px 14px; border-radius:6px; font-size:12px; font-weight:600; margin:10px auto 0 auto; cursor:pointer;">Explore Site</button>
      </div>`,
    },
    {
      id: 'proj-2',
      title: 'Smart Solar Irrigation Rover',
      category: 'Robotics',
      studentName: 'Grace Wambui',
      course: '2.0 Motor Car & Sensors',
      className: 'Grade 9 - Innovators',
      topic: 'Automated Soil Moisture Sensing',
      date: 'Nov 01, 2026',
      status: 'Completed',
      previewHtml: `<div style="background:#F0FDF4; color:#166534; padding:24px; text-align:center; height:100%; font-family:sans-serif; display:flex; flex-direction:column; justify-content:center; border:1px solid #BBF7D0; border-radius:12px;">
        <div style="font-size:24px; font-weight:bold;">68% Soil Moisture</div>
        <p style="font-size:12px; color:#15803D; margin:6px 0;">Solar Pump Controller Active</p>
      </div>`,
    },
    {
      id: 'proj-3',
      title: 'Menengai Agri-Trade App',
      category: 'Phone Apps',
      studentName: 'Brian Kipchoge',
      course: 'Android Lab',
      className: 'Grade 10 - Tech Titans',
      topic: 'Mobile Marketplace UI',
      date: 'Oct 28, 2026',
      status: 'Completed',
      previewHtml: `<div style="background:#FEFCE8; color:#854D0E; padding:24px; text-align:center; height:100%; font-family:sans-serif; display:flex; flex-direction:column; justify-content:center; border:1px solid #FEF08A; border-radius:12px;">
        <h4 style="margin:0; font-size:16px; font-weight:bold;">AgriTrade Farmers Hub</h4>
        <span style="font-size:12px; color:#A16207; display:block; margin-top:4px;">Nakuru Daily Market Rates</span>
      </div>`,
    },
    {
      id: 'proj-4',
      title: 'Kiswahili Story Generator',
      category: 'AI',
      studentName: 'Ian Kimani',
      course: 'Creative AI & Logic',
      className: 'Grade 8 - Robotic Minds',
      topic: 'Text Prompts & Decision Trees',
      date: 'Oct 24, 2026',
      status: 'In Progress',
      previewHtml: `<div style="background:#FDF4FF; color:#86198F; padding:24px; text-align:center; height:100%; font-family:sans-serif; display:flex; flex-direction:column; justify-content:center; border:1px solid #F5D0FE; border-radius:12px;">
        <div style="font-size:22px; font-weight:bold;">✨ Hadithi AI</div>
        <p style="font-size:12px; color:#A21CAF; margin-top:6px;">Kisa cha Sungura mwerevu...</p>
      </div>`,
    },
  ];

  const filtered = projects.filter((p) => {
    const matchesTab = activeTab === 'All' || p.category === activeTab;
    const matchesSearch =
      p.title.toLowerCase().includes(search.toLowerCase()) ||
      p.studentName.toLowerCase().includes(search.toLowerCase()) ||
      p.topic.toLowerCase().includes(search.toLowerCase());
    return matchesTab && matchesSearch;
  });

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* ─── Header ─────────────────────────────────────────────────── */}
      <div className="pb-4 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">Student Projects</h1>
          <p className="text-xs text-slate-500 mt-1">
            Browse live code artifacts and submitted coursework across classes.
          </p>
        </div>

        {/* Category Pill Tabs */}
        <div className="flex flex-wrap items-center gap-1.5 bg-slate-100 p-1 rounded-xl text-xs font-bold">
          {(['All', 'Websites', 'Phone Apps', 'Robotics', 'AI'] as ProjectTab[]).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-3 py-1.5 rounded-lg transition ${
                activeTab === tab
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {/* ─── Clean Filter Bar ───────────────────────────────────────── */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3 p-4 rounded-2xl bg-white border border-slate-200 shadow-xs">
        <div className="col-span-2 md:col-span-1 relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search projects..."
            className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-slate-800"
          />
        </div>

        <div>
          <select
            value={selectedSchool}
            onChange={(e) => setSelectedSchool(e.target.value)}
            className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-700 focus:outline-none focus:border-slate-800"
          >
            <option value="All">All Schools</option>
            <option value="MHS">Moi Kabarak</option>
            <option value="NHS">Nakuru High</option>
          </select>
        </div>

        <div>
          <select
            value={selectedClass}
            onChange={(e) => setSelectedClass(e.target.value)}
            className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-700 focus:outline-none focus:border-slate-800"
          >
            <option value="All">All Classes</option>
            <option value="G9">Grade 9</option>
            <option value="G10">Grade 10</option>
          </select>
        </div>

        <div>
          <select
            value={selectedCourse}
            onChange={(e) => setSelectedCourse(e.target.value)}
            className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-700 focus:outline-none focus:border-slate-800"
          >
            <option value="All">Course Track</option>
            <option value="HTML">HTML 1 & CSS</option>
            <option value="Robotics">2.0 Motor Car</option>
            <option value="Android">Android Lab</option>
          </select>
        </div>

        <div>
          <button
            onClick={() => {
              setSearch('');
              setSelectedSchool('All');
              setSelectedClass('All');
              setSelectedCourse('All');
              setActiveTab('All');
            }}
            className="w-full py-2 rounded-xl bg-slate-50 border border-slate-200 hover:bg-slate-100 text-slate-600 font-bold text-xs flex items-center justify-center gap-1.5 transition"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset</span>
          </button>
        </div>
      </div>

      {/* ─── Clean Card Grid ────────────────────────────────────────── */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {filtered.map((proj) => (
          <div
            key={proj.id}
            className="rounded-2xl bg-white border border-slate-200 overflow-hidden shadow-xs hover:shadow-sm transition flex flex-col justify-between group"
          >
            {/* Embedded Preview Frame */}
            <div className="h-44 w-full bg-slate-50 p-3 border-b border-slate-200/80 relative">
              <iframe
                title={proj.title}
                srcDoc={proj.previewHtml}
                className="w-full h-full border-none pointer-events-none rounded-lg"
              />
              <div className="absolute top-4 right-4">
                <span
                  className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                    proj.status === 'Completed'
                      ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                      : 'bg-amber-50 text-amber-700 border border-amber-200'
                  }`}
                >
                  {proj.status}
                </span>
              </div>
            </div>

            {/* Content Details */}
            <div className="p-5 space-y-3">
              <div className="flex items-center gap-1.5">
                <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 font-bold text-[10px]">
                  {proj.category}
                </span>
                <span className="text-[10px] text-slate-400 font-medium">Topic Project</span>
              </div>

              <div>
                <h3 className="font-bold text-slate-900 group-hover:text-blue-600 transition text-base leading-snug">
                  {proj.title}
                </h3>
                <p className="text-xs text-slate-500 mt-1">
                  Author: <strong className="text-slate-800">{proj.studentName}</strong> ({proj.className})
                </p>
              </div>

              <div className="text-[11px] text-slate-500 space-y-0.5 pt-2 border-t border-slate-100">
                <div>Topic: {proj.topic}</div>
                <div>Course: {proj.course}</div>
              </div>
            </div>

            <div className="px-5 pb-5 pt-0 flex items-center justify-between text-xs text-slate-400">
              <span className="flex items-center gap-1 text-[11px]">
                <Calendar className="w-3 h-3" /> {proj.date}
              </span>
              <button className="text-slate-900 hover:text-blue-600 font-bold text-xs flex items-center gap-1">
                <span>Evaluate</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
