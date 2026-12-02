import React, { useState } from 'react';
import {
  Users, School as SchoolIcon, Layers, Star, Plus,
  Sparkles, TrendingUp, CheckCircle, HelpCircle, X
} from 'lucide-react';
import {
  PieChart, Pie, Cell, ResponsiveContainer, Tooltip,
  LineChart, Line, XAxis, YAxis, CartesianGrid, Legend
} from 'recharts';

export const SmartBrainsDashboard: React.FC = () => {
  const [activeDonutView, setActiveDonutView] = useState<'students' | 'schools'>('students');
  const [showCodeModal, setShowCodeModal] = useState(false);
  const [generatedCode, setGeneratedCode] = useState('');
  const [selectedClass, setSelectedClass] = useState('Grade 8 Sun');
  const [selectedSchoolForCode, setSelectedSchoolForCode] = useState('Moi High School Kabarak');
  const [copiedCode, setCopiedCode] = useState(false);

  // Exact 5-Tier Palette: 547 Total Learners
  const studentPerformanceData = [
    { name: 'No Quiz Attempt Yet', value: 52, color: '#94A3B8' },
    { name: 'Below Expectation', value: 34, color: '#EF4444' },
    { name: 'Approaching Expectation', value: 86, color: '#F59E0B' },
    { name: 'Meets Expectation', value: 245, color: '#10B981' },
    { name: 'Exceeds Expectation', value: 130, color: '#2563EB' },
  ];

  // 4 Assigned Regional Partner Schools
  const schoolPerformanceData = [
    { name: 'Below Expectation', value: 0, color: '#EF4444' },
    { name: 'Approaching Expectation', value: 1, color: '#F59E0B' },
    { name: 'Meets Expectation', value: 2, color: '#10B981' },
    { name: 'Exceeds Expectation', value: 1, color: '#2563EB' },
  ];

  const weeklyTrajectory = [
    { week: 'W1', '2.0 Motor Car': 45, 'Android Lab': 50, CSS: 58, 'HTML 1': 65 },
    { week: 'W2', '2.0 Motor Car': 52, 'Android Lab': 55, CSS: 62, 'HTML 1': 70 },
    { week: 'W3', '2.0 Motor Car': 58, 'Android Lab': 60, CSS: 65, 'HTML 1': 74 },
    { week: 'W4', '2.0 Motor Car': 64, 'Android Lab': 62, CSS: 70, 'HTML 1': 78 },
    { week: 'W5', '2.0 Motor Car': 70, 'Android Lab': 68, CSS: 75, 'HTML 1': 82 },
    { week: 'W6', '2.0 Motor Car': 72, 'Android Lab': 74, CSS: 79, 'HTML 1': 85 },
    { week: 'W7', '2.0 Motor Car': 76, 'Android Lab': 78, CSS: 81, 'HTML 1': 88 },
    { week: 'W8', '2.0 Motor Car': 80, 'Android Lab': 82, CSS: 84, 'HTML 1': 90 },
    { week: 'W9', '2.0 Motor Car': 82, 'Android Lab': 85, CSS: 87, 'HTML 1': 92 },
    { week: 'W10', '2.0 Motor Car': 85, 'Android Lab': 88, CSS: 89, 'HTML 1': 94 },
  ];

  const handleGenerateCode = () => {
    const randomChars = Math.random().toString(36).substring(2, 6).toUpperCase();
    const prefix = selectedClass.replace(/[^a-zA-Z0-9]/g, '').slice(0, 5).toUpperCase();
    setGeneratedCode(`${prefix}-${randomChars}`);
    setCopiedCode(false);
    setShowCodeModal(true);
  };

  const handleCopyCode = () => {
    navigator.clipboard.writeText(generatedCode);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* ─── Clean Header without Emojis ────────────────────────────── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-200">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Welcome back, <span className="text-emerald-600">Dennis Kiprono</span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Regional teaching performance and partner school enrollment overview.
          </p>
        </div>

        {/* Generate Class Code Button */}
        <div>
          <button
            onClick={handleGenerateCode}
            className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-xs hover:shadow-emerald-600/20 transition flex items-center gap-2 cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5 text-emerald-200" />
            <span>Generate Class Code</span>
          </button>
        </div>
      </div>

      {/* ─── 4 Metric Cards ────────────────────────────────────────── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Students */}
        <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              Students
            </span>
            <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
              <Users className="w-4 h-4" />
            </div>
          </div>
          <div className="text-3xl font-black text-slate-900">547</div>
          <div className="text-[11px] text-emerald-600 font-bold mt-1 flex items-center gap-1">
            <TrendingUp className="w-3 h-3" /> +48 this term
          </div>
        </div>

        {/* Schools */}
        <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              Schools
            </span>
            <div className="w-8 h-8 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center">
              <SchoolIcon className="w-4 h-4" />
            </div>
          </div>
          <div className="text-3xl font-black text-slate-900">4</div>
          <div className="text-[11px] text-slate-500 font-medium mt-1">
            Assigned Regional Hubs
          </div>
        </div>

        {/* Classes */}
        <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              Classes
            </span>
            <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <Layers className="w-4 h-4" />
            </div>
          </div>
          <div className="text-3xl font-black text-slate-900">9</div>
          <div className="text-[11px] text-slate-500 font-medium mt-1">
            Active class streams
          </div>
        </div>

        {/* Overall Rating */}
        <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              Overall Rating
            </span>
            <div className="w-8 h-8 rounded-lg bg-amber-50 text-amber-500 flex items-center justify-center">
              <Star className="w-4 h-4 fill-current" />
            </div>
          </div>
          <div className="text-3xl font-black text-slate-900">
            3.9 <span className="text-sm font-normal text-slate-400">/ 4.0</span>
          </div>
          <div className="text-[11px] text-amber-700 font-bold mt-1">
            Exceeds regional benchmark
          </div>
        </div>
      </div>

      {/* ─── Charts Section ────────────────────────────────────────── */}
      <div className="grid lg:grid-cols-12 gap-6">
        {/* Performance Donut */}
        <div className="lg:col-span-5 p-6 rounded-2xl bg-white border border-slate-200 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-base font-bold text-slate-900">Overall Performance</h3>
                <p className="text-xs text-slate-500">Distribution per competency tier</p>
              </div>

              {/* View Toggle */}
              <div className="flex items-center bg-slate-100 p-0.5 rounded-lg text-xs font-bold border border-slate-200/60">
                <button
                  onClick={() => setActiveDonutView('students')}
                  className={`px-3 py-1 rounded-md transition cursor-pointer ${
                    activeDonutView === 'students'
                      ? 'bg-white text-emerald-800 shadow-xs ring-1 ring-emerald-500/20'
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  Students
                </button>
                <button
                  onClick={() => setActiveDonutView('schools')}
                  className={`px-3 py-1 rounded-md transition cursor-pointer ${
                    activeDonutView === 'schools'
                      ? 'bg-white text-emerald-800 shadow-xs ring-1 ring-emerald-500/20'
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  Schools
                </button>
              </div>
            </div>

            <div className="h-60 relative flex items-center justify-center">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#FFFFFF',
                      borderColor: '#E2E8F0',
                      borderRadius: '8px',
                      color: '#0F172A',
                      boxShadow: '0 4px 6px -1px rgba(0,0,0,0.07)',
                    }}
                  />
                  <Pie
                    data={activeDonutView === 'students' ? studentPerformanceData : schoolPerformanceData}
                    cx="50%"
                    cy="50%"
                    innerRadius={68}
                    outerRadius={92}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {(activeDonutView === 'students' ? studentPerformanceData : schoolPerformanceData).map(
                      (entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      )
                    )}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
              <div className="absolute text-center pointer-events-none">
                <span className="text-2xl font-black text-slate-900">
                  {activeDonutView === 'students' ? '547' : '4'}
                </span>
                <span className="block text-[10px] uppercase font-bold text-slate-400 tracking-wider">
                  Total {activeDonutView}
                </span>
              </div>
            </div>
          </div>

          <div className="mt-4 pt-4 border-t border-slate-100 grid grid-cols-2 gap-2 text-xs">
            {activeDonutView === 'students' ? (
              <>
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-slate-400" />
                  <span className="text-slate-600">No Quiz Yet (52)</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-red-500" />
                  <span className="text-slate-600">Below (34)</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
                  <span className="text-slate-600">Approaching (86)</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                  <span className="text-slate-600">Meets (245)</span>
                </div>
                <div className="flex items-center gap-2 col-span-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-blue-600" />
                  <span className="text-slate-600 font-semibold">Exceeds Expectation (130)</span>
                </div>
              </>
            ) : (
              <>
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-red-500" />
                  <span className="text-slate-600">Below (0)</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
                  <span className="text-slate-600">Approaching (1)</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                  <span className="text-slate-600">Meets (2)</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-blue-600" />
                  <span className="text-slate-600 font-semibold">Exceeds (1)</span>
                </div>
              </>
            )}
          </div>
        </div>

        {/* 10-Week Line Graph */}
        <div className="lg:col-span-7 p-6 rounded-2xl bg-white border border-slate-200 shadow-xs flex flex-col justify-between">
          <div className="mb-4">
            <h3 className="text-base font-bold text-slate-900">
              Weekly Course Trajectory (10-Week Progress)
            </h3>
            <p className="text-xs text-slate-500">
              Average weekly quiz scores (0%–100%) across active curriculum tracks
            </p>
          </div>

          <div className="h-68 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={weeklyTrajectory} margin={{ top: 10, right: 20, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" />
                <XAxis dataKey="week" stroke="#94A3B8" tick={{ fontSize: 11 }} />
                <YAxis domain={[0, 100]} stroke="#94A3B8" tick={{ fontSize: 11 }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#FFFFFF',
                    borderColor: '#E2E8F0',
                    borderRadius: '8px',
                    boxShadow: '0 4px 6px -1px rgba(0,0,0,0.07)',
                    fontSize: '11px',
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }} />
                <Line type="monotone" dataKey="HTML 1" stroke="#2563EB" strokeWidth={2.5} dot={{ r: 2.5 }} />
                <Line type="monotone" dataKey="CSS" stroke="#10B981" strokeWidth={2.5} dot={{ r: 2.5 }} />
                <Line type="monotone" dataKey="Android Lab" stroke="#8B5CF6" strokeWidth={2.5} dot={{ r: 2.5 }} />
                <Line type="monotone" dataKey="2.0 Motor Car" stroke="#F59E0B" strokeWidth={2.5} dot={{ r: 2.5 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* ─── Self-Registration Code Modal ───────────────────────────── */}
      {showCodeModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-md w-full p-6 relative shadow-xl">
            <button
              onClick={() => setShowCodeModal(false)}
              className="absolute top-4 right-4 p-1 rounded-lg text-slate-400 hover:text-slate-600"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center mb-3">
              <Sparkles className="w-5 h-5" />
            </div>

            <h3 className="text-base font-bold text-slate-900">Generate Student Self-Registration Code</h3>
            <p className="text-xs text-slate-500 mt-1">
              Creates a unique, verifiable registration token so learners can enroll directly into their class cohort without administrator intervention.
            </p>

            <div className="mt-4 space-y-3">
              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">Target School</label>
                <select
                  value={selectedSchoolForCode}
                  onChange={(e) => setSelectedSchoolForCode(e.target.value)}
                  className="w-full text-xs p-2 rounded-xl border border-slate-200 bg-slate-50 focus:outline-none"
                >
                  <option value="Moi High School Kabarak">Moi High School Kabarak</option>
                  <option value="Nakuru High School">Nakuru High School</option>
                  <option value="Menengai High School">Menengai High School</option>
                  <option value="Greensteds International School">Greensteds International School</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">Class Stream</label>
                <select
                  value={selectedClass}
                  onChange={(e) => setSelectedClass(e.target.value)}
                  className="w-full text-xs p-2 rounded-xl border border-slate-200 bg-slate-50 focus:outline-none"
                >
                  <option value="Grade 8 Sun">Grade 8 Sun (Computational Thinking)</option>
                  <option value="Grade 9 Innovators">Grade 9 Innovators (Web Layouts)</option>
                  <option value="Grade 10 Tech Titans">Grade 10 Tech Titans (JavaScript)</option>
                  <option value="Grade 8 Robotic Minds">Grade 8 Robotic Minds (Sensors)</option>
                </select>
              </div>
            </div>

            <div className="mt-4 p-4 rounded-xl bg-slate-50 border border-slate-200 text-center">
              <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block mb-1">
                Active Registration Code
              </span>
              <span className="text-2xl font-black font-mono text-slate-900 tracking-wider">
                {generatedCode}
              </span>
              <span className="block text-[10px] text-slate-500 mt-1">
                Valid for <strong>{selectedSchoolForCode}</strong> • {selectedClass}
              </span>
            </div>

            <div className="mt-5 flex items-center gap-2">
              <button
                type="button"
                onClick={handleCopyCode}
                className="flex-1 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs transition flex items-center justify-center gap-2 cursor-pointer shadow-xs"
              >
                {copiedCode ? (
                  <>
                    <CheckCircle className="w-4 h-4 text-emerald-400" />
                    <span>Copied to Clipboard!</span>
                  </>
                ) : (
                  <span>Copy Code & Share</span>
                )}
              </button>
              <button
                type="button"
                onClick={() => setShowCodeModal(false)}
                className="px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50 transition"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
