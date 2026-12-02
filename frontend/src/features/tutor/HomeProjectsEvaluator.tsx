import React, { useState } from 'react';
import {
  Search, Eye, ArrowLeft, CheckCircle, Play,
  HelpCircle, BookOpen, Lightbulb, User, Check, Sparkles
} from 'lucide-react';

interface HomeProjectItem {
  id: string;
  projectTitle: string;
  studentName: string;
  className: string;
  schoolName: string;
  deadline: string;
  status: 'In Progress' | 'Not Started' | 'Completed';
  codeHtml: string;
  codeCss: string;
  codeJs: string;
  guide: string;
  hint: string;
}

export const HomeProjectsEvaluator: React.FC = () => {
  const [selectedProject, setSelectedProject] = useState<HomeProjectItem | null>(null);
  const [search, setSearch] = useState('');
  const [selectedSchool, setSelectedSchool] = useState('All');
  const [selectedStatus, setSelectedStatus] = useState('All');

  const [activeGuideTab, setActiveGuideTab] = useState<'Guide' | 'Begin' | 'Add' | 'Example' | 'Hint' | 'Teacher'>('Guide');
  const [activeCodeTab, setActiveCodeTab] = useState<'html' | 'css' | 'js'>('html');
  const [editableHtml, setEditableHtml] = useState('');
  const [editableCss, setEditableCss] = useState('');
  const [editableJs, setEditableJs] = useState('');
  const [evaluationModalOpen, setEvaluationModalOpen] = useState(false);
  const [evaluationScore, setEvaluationScore] = useState(88);
  const [evaluationFeedback, setEvaluationFeedback] = useState('Great semantic layout and interactive button logic!');
  const [evaluatedSuccess, setEvaluatedSuccess] = useState(false);

  const homeProjects: HomeProjectItem[] = [
    {
      id: 'hp-1',
      projectTitle: 'Build a Multi-Page Tourism Guide',
      studentName: 'Kevin Ochieng',
      className: 'Grade 9 - Innovators',
      schoolName: 'Moi High School Kabarak',
      deadline: 'Nov 20, 2026',
      status: 'In Progress',
      codeHtml: `<!DOCTYPE html>
<html>
<head>
  <style>
    body { font-family: 'Segoe UI', sans-serif; background: #0f172a; color: white; margin: 0; padding: 24px; text-align: center; }
    h1 { color: #10b981; }
    .card { background: #1e293b; padding: 20px; border-radius: 12px; border: 1px solid #334155; max-width: 420px; margin: 20px auto; }
    button { background: #d946ef; color: white; border: none; padding: 10px 20px; border-radius: 8px; font-weight: bold; cursor: pointer; transition: 0.2s; }
    button:hover { background: #c026d3; }
  </style>
</head>
<body>
  <h1>Lake Nakuru National Park</h1>
  <p>Home of the Flamingos & White Rhinos</p>
  <div class="card">
    <h3>Baboon Cliff Viewpoint</h3>
    <p>Spectacular panoramic landscape view over the rift valley floor.</p>
    <button onclick="bookTour()">Reserve Visit</button>
  </div>
  <script>
    function bookTour() {
      alert('Tour inquiry dispatched to Kenya Wildlife Service!');
    }
  </script>
</body>
</html>`,
      codeCss: `body { font-family: 'Segoe UI', sans-serif; background: #0f172a; color: white; }`,
      codeJs: `function bookTour() { alert('Tour booked!'); }`,
      guide: 'Create an engaging multi-page tourism website highlighting attractions in Nakuru County. Ensure semantic tags (<header>, <main>, <article>, <button>) are properly implemented.',
      hint: 'Remember to apply CSS Grid for cards and test the button click event.',
    },
    {
      id: 'hp-2',
      projectTitle: 'Robotics Car Motor Script',
      studentName: 'Grace Wambui',
      className: 'Grade 9 - Innovators',
      schoolName: 'Moi High School Kabarak',
      deadline: 'Nov 18, 2026',
      status: 'Completed',
      codeHtml: `<div style="text-align:center; padding: 40px; font-family:sans-serif; background:#111827; color:#34d399; height:100vh;">
  <h2>Robotics Motor Controller 2.0</h2>
  <div style="font-size: 40px; margin: 20px;">⚡ PWM Duty: 85%</div>
  <p style="color:#9ca3af;">Both Motors Rotating Forward</p>
</div>`,
      codeCss: `h2 { color: #34d399; }`,
      codeJs: `console.log('Motors running');`,
      guide: 'Program motor PWM duty cycles and obstacle sensing logic using JavaScript simulated hardware calls.',
      hint: 'Ensure duty cycle values stay between 0 and 100%.',
    },
  ];

  const filteredProjects = homeProjects.filter((p) => {
    const matchesSearch =
      p.projectTitle.toLowerCase().includes(search.toLowerCase()) ||
      p.studentName.toLowerCase().includes(search.toLowerCase());
    const matchesSchool = selectedSchool === 'All' || p.schoolName === selectedSchool;
    const matchesStatus = selectedStatus === 'All' || p.status === selectedStatus;
    return matchesSearch && matchesSchool && matchesStatus;
  });

  const handleOpenEvaluator = (proj: HomeProjectItem) => {
    setSelectedProject(proj);
    setEditableHtml(proj.codeHtml);
    setEditableCss(proj.codeCss);
    setEditableJs(proj.codeJs);
    setEvaluatedSuccess(false);
  };

  const compiledLivePreview = `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8"/>
        <style>${editableCss}</style>
      </head>
      <body>
        ${editableHtml}
        <script>${editableJs}<\/script>
      </body>
    </html>
  `;

  // Table view
  if (!selectedProject) {
    return (
      <div className="space-y-6 max-w-7xl mx-auto">
        <div className="pb-4 border-b border-slate-200">
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">Home Projects & Evaluator</h1>
          <p className="text-xs text-slate-500 mt-1">
            Review student home submissions, inspect source code, and assign rubric evaluation scores.
          </p>
        </div>

        {/* Filter Bar */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 p-4 rounded-2xl bg-white border border-slate-200 shadow-xs">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search student or project..."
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
              <option value="Moi High School Kabarak">Moi Kabarak</option>
              <option value="Nakuru High School">Nakuru High</option>
            </select>
          </div>

          <div>
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-700 focus:outline-none focus:border-slate-800"
            >
              <option value="All">All Statuses</option>
              <option value="In Progress">In Progress</option>
              <option value="Completed">Completed</option>
              <option value="Not Started">Not Started</option>
            </select>
          </div>

          <div>
            <button
              onClick={() => {
                setSearch('');
                setSelectedSchool('All');
                setSelectedStatus('All');
              }}
              className="w-full py-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-600 hover:text-slate-900 text-xs font-bold"
            >
              Clear Filters
            </button>
          </div>
        </div>

        {/* Home Projects Table */}
        <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/75 text-slate-500 font-bold uppercase tracking-wider">
                  <th className="p-4">#</th>
                  <th className="p-4">PROJECT</th>
                  <th className="p-4">STUDENT</th>
                  <th className="p-4">CLASS</th>
                  <th className="p-4">SCHOOL</th>
                  <th className="p-4">DEADLINE</th>
                  <th className="p-4">STATUS</th>
                  <th className="p-4 text-right">ACTION</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {filteredProjects.map((proj, idx) => (
                  <tr key={proj.id} className="hover:bg-slate-50/60 transition">
                    <td className="p-4 text-slate-400 font-mono">{idx + 1}</td>
                    <td className="p-4 font-bold text-slate-900">{proj.projectTitle}</td>
                    <td className="p-4 font-semibold text-slate-800">{proj.studentName}</td>
                    <td className="p-4 text-slate-500">{proj.className}</td>
                    <td className="p-4 text-slate-700 font-medium">{proj.schoolName}</td>
                    <td className="p-4 text-slate-500">{proj.deadline}</td>
                    <td className="p-4">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                          proj.status === 'Completed'
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : 'bg-amber-50 text-amber-700 border border-amber-200'
                        }`}
                      >
                        {proj.status}
                      </span>
                    </td>
                    <td className="p-4 text-right">
                      <button
                        onClick={() => handleOpenEvaluator(proj)}
                        className="px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs inline-flex items-center gap-1.5"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>View</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  }

  // Split-Screen Evaluator
  return (
    <div className="space-y-4 max-w-7xl mx-auto">
      <div className="flex items-center justify-between pb-3 border-b border-slate-200">
        <button
          onClick={() => setSelectedProject(null)}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-slate-900 transition"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Table</span>
        </button>

        <div className="flex items-center gap-3">
          <span className="text-xs text-slate-500">
            Student: <strong className="text-slate-900">{selectedProject.studentName}</strong>
          </span>
          <button
            onClick={() => setEvaluationModalOpen(true)}
            className="px-4 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center gap-1.5 shadow-xs transition"
          >
            <CheckCircle className="w-3.5 h-3.5" />
            <span>Evaluate</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 h-[calc(100vh-170px)] min-h-[580px]">
        {/* Pane 1 (Left): Project Guide */}
        <div className="lg:col-span-3 rounded-2xl bg-white border border-slate-200 shadow-xs flex flex-col overflow-hidden">
          <div className="p-2 bg-slate-50 border-b border-slate-200 grid grid-cols-3 gap-1 text-[11px] font-bold">
            <button
              onClick={() => setActiveGuideTab('Guide')}
              className={`py-1 rounded-md ${activeGuideTab === 'Guide' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500 hover:text-slate-800'}`}
            >
              Guide
            </button>
            <button
              onClick={() => setActiveGuideTab('Begin')}
              className={`py-1 rounded-md ${activeGuideTab === 'Begin' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500 hover:text-slate-800'}`}
            >
              Begin
            </button>
            <button
              onClick={() => setActiveGuideTab('Add')}
              className={`py-1 rounded-md ${activeGuideTab === 'Add' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500 hover:text-slate-800'}`}
            >
              Add
            </button>
            <button
              onClick={() => setActiveGuideTab('Example')}
              className={`py-1 rounded-md ${activeGuideTab === 'Example' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500 hover:text-slate-800'}`}
            >
              Example
            </button>
            <button
              onClick={() => setActiveGuideTab('Hint')}
              className={`py-1 rounded-md ${activeGuideTab === 'Hint' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500 hover:text-slate-800'}`}
            >
              Hint
            </button>
            <button
              onClick={() => setActiveGuideTab('Teacher')}
              className={`py-1 rounded-md ${activeGuideTab === 'Teacher' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500 hover:text-slate-800'}`}
            >
              Teacher
            </button>
          </div>

          <div className="p-4 overflow-y-auto space-y-3 text-xs text-slate-600 leading-relaxed flex-1">
            <h3 className="font-bold text-slate-900 text-sm">{selectedProject.projectTitle}</h3>
            <p>{selectedProject.guide}</p>
            {activeGuideTab === 'Hint' && (
              <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-800">
                <Lightbulb className="w-4 h-4 mb-1" />
                <p>{selectedProject.hint}</p>
              </div>
            )}
          </div>
        </div>

        {/* Pane 2 (Center): Clean Code Editor */}
        <div className="lg:col-span-5 rounded-2xl bg-[#0F172A] border border-slate-800 flex flex-col overflow-hidden shadow-xs">
          <div className="p-2 bg-[#1E293B] border-b border-slate-800 flex items-center justify-between">
            <div className="flex items-center gap-1 text-xs font-bold">
              <button
                onClick={() => setActiveCodeTab('html')}
                className={`px-3 py-1 rounded-md ${activeCodeTab === 'html' ? 'bg-slate-800 text-white' : 'text-slate-400 hover:text-white'}`}
              >
                HTML
              </button>
              <button
                onClick={() => setActiveCodeTab('css')}
                className={`px-3 py-1 rounded-md ${activeCodeTab === 'css' ? 'bg-slate-800 text-white' : 'text-slate-400 hover:text-white'}`}
              >
                CSS
              </button>
              <button
                onClick={() => setActiveCodeTab('js')}
                className={`px-3 py-1 rounded-md ${activeCodeTab === 'js' ? 'bg-slate-800 text-white' : 'text-slate-400 hover:text-white'}`}
              >
                JavaScript
              </button>
            </div>
          </div>

          <div className="flex-1 p-3 font-mono text-xs overflow-hidden">
            {activeCodeTab === 'html' && (
              <textarea
                value={editableHtml}
                onChange={(e) => setEditableHtml(e.target.value)}
                className="w-full h-full bg-transparent text-emerald-400 outline-none resize-none leading-relaxed"
                spellCheck={false}
              />
            )}
            {activeCodeTab === 'css' && (
              <textarea
                value={editableCss}
                onChange={(e) => setEditableCss(e.target.value)}
                className="w-full h-full bg-transparent text-sky-400 outline-none resize-none leading-relaxed"
                spellCheck={false}
              />
            )}
            {activeCodeTab === 'js' && (
              <textarea
                value={editableJs}
                onChange={(e) => setEditableJs(e.target.value)}
                className="w-full h-full bg-transparent text-amber-400 outline-none resize-none leading-relaxed"
                spellCheck={false}
              />
            )}
          </div>
        </div>

        {/* Pane 3 (Right): Live Output Preview */}
        <div className="lg:col-span-4 rounded-2xl bg-white border border-slate-200 shadow-xs flex flex-col overflow-hidden">
          <div className="p-3 bg-slate-50 border-b border-slate-200 text-xs font-bold text-slate-700 flex items-center justify-between">
            <span>Live Output Preview</span>
            <span className="text-[10px] text-emerald-600 font-bold">● Active</span>
          </div>

          <div className="flex-1 bg-white relative overflow-hidden">
            <iframe
              title="Student Project Output"
              srcDoc={compiledLivePreview}
              className="w-full h-full border-none"
              sandbox="allow-scripts allow-modals"
            />
          </div>
        </div>
      </div>

      {/* Modal */}
      {evaluationModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-md w-full p-6 shadow-xl space-y-4">
            <h3 className="text-base font-bold text-slate-900">Score & Feedback Evaluation</h3>
            <p className="text-xs text-slate-500">
              Grade <strong className="text-slate-800">{selectedProject.studentName}'s</strong> submission.
            </p>

            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">
                Score: <span className="text-slate-900 font-black">{evaluationScore}%</span>
              </label>
              <input
                type="range"
                min="0"
                max="100"
                value={evaluationScore}
                onChange={(e) => setEvaluationScore(Number(e.target.value))}
                className="w-full accent-slate-900"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">Tutor Feedback</label>
              <textarea
                value={evaluationFeedback}
                onChange={(e) => setEvaluationFeedback(e.target.value)}
                rows={3}
                className="w-full p-2.5 rounded-xl border border-slate-200 text-xs text-slate-800 focus:outline-none focus:border-slate-800 resize-none"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                onClick={() => setEvaluationModalOpen(false)}
                className="px-3 py-1.5 rounded-lg text-xs font-bold text-slate-500 hover:text-slate-800"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  setEvaluatedSuccess(true);
                  setEvaluationModalOpen(false);
                }}
                className="px-4 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs"
              >
                Submit Evaluation
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
