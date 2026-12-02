import React, { useState } from 'react';
import {
  Code2,
  Play,
  RotateCcw,
  Eye,
  CheckCircle2,
  Users,
  Award,
  Send,
  Sparkles,
  Monitor,
  Smartphone,
  Copy,
  BookOpen,
  FileCode,
  Check,
} from 'lucide-react';

interface StudentSubmissionItem {
  id: string;
  studentName: string;
  school: string;
  grade: string;
  projectTitle: string;
  submittedAt: string;
  score?: number;
  status: 'pending' | 'graded';
  code: string;
  notes: string;
}

const DEMO_STUDENT_SUBMISSIONS: StudentSubmissionItem[] = [
  {
    id: 'sub-1',
    studentName: 'Melissa Mwaura',
    school: 'Moi High School Kabarak',
    grade: 'Grade 8 Sun',
    projectTitle: 'HTML5 Semantic Portfolio & Cards',
    submittedAt: 'Today at 10:15 AM',
    score: 96,
    status: 'graded',
    notes: 'Used proper semantic landmarks and added CSS flexbox alignments.',
    code: `<!DOCTYPE html>
<html>
<head>
  <style>
    body { font-family: system-ui, sans-serif; padding: 24px; background: #F8FAFC; color: #0F172A; }
    header { background: #059669; color: white; padding: 18px; border-radius: 12px; }
    h1 { margin: 0; font-size: 20px; }
    .grid { display: flex; gap: 16px; margin-top: 16px; }
    .card { background: white; padding: 16px; border-radius: 10px; border: 1px solid #E2E8F0; flex: 1; }
    .badge { background: #ECFDF5; color: #047857; padding: 2px 8px; border-radius: 99px; font-size: 11px; font-weight: bold; }
  </style>
</head>
<body>
  <header>
    <h1>Melissa Mwaura • Junior Web Engineer</h1>
    <p style="margin: 4px 0 0; font-size: 13px;">Moi High School Kabarak • Grade 8</p>
  </header>
  <div class="grid">
    <div class="card">
      <span class="badge">Module 1</span>
      <h3>Semantic HTML</h3>
      <p style="font-size: 13px; color: #64748B;">Mastered header, nav, section, article, and footer tags.</p>
    </div>
    <div class="card">
      <span class="badge">Module 2</span>
      <h3>CSS Flexbox</h3>
      <p style="font-size: 13px; color: #64748B;">Constructed responsive cards with even spacing and clean borders.</p>
    </div>
  </div>
</body>
</html>`,
  },
  {
    id: 'sub-2',
    studentName: 'Kevin Ochieng',
    school: 'Moi High School Kabarak',
    grade: 'Grade 9 Innovators',
    projectTitle: 'Nakuru AgriMarketplace Catalog',
    submittedAt: 'Yesterday at 4:30 PM',
    status: 'pending',
    notes: 'Created an agricultural produce catalog for local Rift Valley farmers.',
    code: `<!DOCTYPE html>
<html>
<head>
  <style>
    body { font-family: system-ui, sans-serif; padding: 20px; background: #F0FDF4; }
    h2 { color: #166534; }
    .product-list { display: flex; gap: 12px; flex-wrap: wrap; }
    .item { background: white; padding: 14px; border-radius: 12px; border: 1px solid #BBF7D0; width: 180px; }
    .price { font-weight: bold; color: #15803D; font-size: 16px; margin-top: 8px; display: block; }
  </style>
</head>
<body>
  <h2>Menengai Fresh Farmers Hub</h2>
  <div class="product-list">
    <div class="item">
      <h4>Sweet Yellow Maize</h4>
      <p style="font-size: 12px; color: #666;">Harvested fresh in Rongai</p>
      <span class="price">KES 90 / kg</span>
    </div>
    <div class="item">
      <h4>Rift Valley Potatoes</h4>
      <p style="font-size: 12px; color: #666;">Red variety grade A</p>
      <span class="price">KES 140 / kg</span>
    </div>
  </div>
</body>
</html>`,
  },
];

const TEACHING_PRESETS = [
  {
    lang: 'HTML5',
    title: 'HTML5 Semantic Layout Architecture',
    code: `<!DOCTYPE html>
<html>
<head>
  <style>
    body { font-family: system-ui, sans-serif; padding: 24px; background: #F8FAFC; color: #0F172A; }
    header { background: #0F172A; color: white; padding: 16px 20px; border-radius: 12px; }
    nav a { color: #10B981; margin-right: 14px; text-decoration: none; font-size: 13px; font-weight: bold; }
    main { margin-top: 16px; background: white; padding: 20px; border-radius: 12px; border: 1px solid #E2E8F0; }
    footer { margin-top: 16px; text-align: center; font-size: 11px; color: #94A3B8; }
  </style>
</head>
<body>
  <header>
    <h2>Codeworks Classroom Demonstration</h2>
    <nav>
      <a href="#html">HTML Semantics</a>
      <a href="#css">CSS Styling</a>
      <a href="#js">JavaScript Logic</a>
    </nav>
  </header>
  <main>
    <h3>Why Semantic Elements Matter</h3>
    <p>Using &lt;header&gt;, &lt;nav&gt;, and &lt;main&gt; clearly describes elements to both browsers and developer peers.</p>
  </main>
  <footer>&copy; 2026 Codeworks Kenya Regional Hub</footer>
</body>
</html>`,
  },
  {
    lang: 'CSS3',
    title: 'CSS Grid & Flexbox Comparison',
    code: `<!DOCTYPE html>
<html>
<head>
  <style>
    body { font-family: system-ui, sans-serif; padding: 20px; background: #F1F5F9; }
    .grid-container {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 12px;
    }
    .box {
      background: white;
      padding: 20px;
      text-align: center;
      border-radius: 12px;
      border: 1px solid #CBD5E1;
      font-weight: bold;
      color: #059669;
    }
  </style>
</head>
<body>
  <h3 style="margin-top:0;">CSS Grid 3-Column Demonstration</h3>
  <div class="grid-container">
    <div class="box">Column 1</div>
    <div class="box">Column 2</div>
    <div class="box">Column 3</div>
  </div>
</body>
</html>`,
  },
  {
    lang: 'JavaScript',
    title: 'JavaScript DOM Events & Form Handler',
    code: `<!DOCTYPE html>
<html>
<head>
  <style>
    body { font-family: system-ui, sans-serif; padding: 24px; background: #ECFDF5; text-align: center; }
    .widget { background: white; max-width: 380px; margin: 0 auto; padding: 24px; border-radius: 16px; border: 1px solid #A7F3D0; box-shadow: 0 4px 12px rgba(5,150,105,0.1); }
    input { width: 90%; padding: 10px; margin-bottom: 12px; border: 1px solid #CBD5E1; border-radius: 8px; }
    button { background: #059669; color: white; padding: 10px 20px; border: none; border-radius: 8px; font-weight: bold; cursor: pointer; }
    #greeting { margin-top: 16px; font-size: 16px; font-weight: bold; color: #064E3B; }
  </style>
</head>
<body>
  <div class="widget">
    <h3>JavaScript Event Listener Demo</h3>
    <input id="studentInput" placeholder="Enter learner name (e.g. Kevin)" />
    <button onclick="greetStudent()">Trigger Click Event</button>
    <div id="greeting">Ready.</div>
  </div>

  <script>
    function greetStudent() {
      const val = document.getElementById('studentInput').value || 'Young Innovator';
      document.getElementById('greeting').innerText = 'Jambo, ' + val + '! Welcome to JavaScript logic.';
      console.log('Event executed for learner: ' + val);
    }
  </script>
</body>
</html>`,
  },
  {
    lang: 'Python STEM',
    title: 'Python Sensor Loop Simulator',
    code: `<!DOCTYPE html>
<html>
<head>
  <style>
    body { font-family: monospace; background: #0F172A; color: #34D399; padding: 24px; }
    .box { background: #020617; border: 1px solid #1E293B; border-radius: 12px; padding: 20px; }
    button { background: #059669; color: white; padding: 10px 18px; border: none; border-radius: 8px; cursor: pointer; font-family: sans-serif; font-weight: bold; }
    pre { white-space: pre-wrap; line-height: 1.6; }
  </style>
</head>
<body>
  <div class="box">
    <h3>Python Computational Thinking Simulation</h3>
    <p style="color: #94A3B8;">Simulating 5-day soil sensor readings across Nakuru partner schools:</p>
    <button onclick="runLoop()">Execute Python Algorithm</button>
    <pre id="output" style="margin-top: 16px;">Click button to trigger loop...</pre>
  </div>

  <script>
    function runLoop() {
      const readings = [68, 72, 85, 91, 78];
      let log = ">>> for moisture in school_soil_sensors:\\n";
      readings.forEach((v, i) => {
        log += "    School Sensor " + (i + 1) + ": " + v + "% Moisture\\n";
      });
      const avg = (readings.reduce((a,b)=>a+b, 0) / readings.length).toFixed(1);
      log += "\\n>>> print(f'Average Moisture Level: " + avg + "%')\\n>>> Status: All sensors optimal.";
      document.getElementById('output').innerText = log;
    }
  </script>
</body>
</html>`,
  },
];

export const TutorCodeInterface: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'teaching' | 'inspector'>('teaching');

  // Teaching Mode State
  const [teachingCode, setTeachingCode] = useState<string>(TEACHING_PRESETS[0].code);

  // Inspector Mode State
  const [submissionsList, setSubmissionsList] = useState<StudentSubmissionItem[]>(DEMO_STUDENT_SUBMISSIONS);
  const [selectedSubId, setSelectedSubId] = useState<string>(DEMO_STUDENT_SUBMISSIONS[0].id);
  const [rubricScore, setRubricScore] = useState<number>(95);
  const [rubricNotes, setRubricNotes] = useState<string>('Great semantic structure and responsive flexbox implementation.');
  const [feedbackSentToast, setFeedbackSentToast] = useState<boolean>(false);

  const selectedSubmission =
    submissionsList.find((s) => s.id === selectedSubId) || submissionsList[0];

  const handleApplyPreset = (code: string) => {
    setTeachingCode(code);
  };

  const handleGradeSubmission = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmissionsList((prev) =>
      prev.map((s) =>
        s.id === selectedSubId
          ? {
              ...s,
              score: rubricScore,
              status: 'graded',
            }
          : s
      )
    );

    setFeedbackSentToast(true);
    setTimeout(() => setFeedbackSentToast(false), 3500);
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Page Title & Mode Switcher */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2">
            <Code2 className="w-6 h-6 text-emerald-600" />
            <span>Tutor Code Teaching & Inspection Workbench</span>
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Live interactive code demonstration board for projector screens and student submission grading.
          </p>
        </div>

        {/* Mode Selector Tabs */}
        <div className="flex items-center p-1 bg-slate-100 rounded-xl border border-slate-200 text-xs font-bold">
          <button
            type="button"
            onClick={() => setActiveTab('teaching')}
            className={`px-4 py-2 rounded-lg transition cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'teaching'
                ? 'bg-white text-emerald-700 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Monitor className="w-4 h-4" />
            <span>Classroom Code Board</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('inspector')}
            className={`px-4 py-2 rounded-lg transition cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'inspector'
                ? 'bg-white text-emerald-700 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <FileCode className="w-4 h-4" />
            <span>Student Submission Inspector</span>
          </button>
        </div>
      </div>

      {feedbackSentToast && (
        <div className="p-4 rounded-xl border border-emerald-200 bg-emerald-50 text-emerald-900 text-xs flex items-center gap-2.5 animate-in fade-in">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
          <span>
            Rubric evaluation and feedback successfully transmitted to <strong>{selectedSubmission.studentName}</strong>'s portal!
          </span>
        </div>
      )}

      {/* ─── TAB 1: TEACHING BOARD ─────────────────────────────────── */}
      {activeTab === 'teaching' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 bg-white border border-slate-200 rounded-2xl shadow-xs">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-slate-700">Demonstration Presets:</span>
              {TEACHING_PRESETS.map((p, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleApplyPreset(p.code)}
                  className="px-3 py-1.5 rounded-xl text-xs font-semibold border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 transition cursor-pointer flex items-center gap-1.5"
                >
                  <span className="text-[9px] px-1.5 py-0.2 rounded bg-slate-200 text-slate-700 font-bold uppercase">{p.lang}</span>
                  <span>{p.title}</span>
                </button>
              ))}
            </div>

            <span className="text-xs text-emerald-700 font-bold bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200">
              Projector / Fullscreen Ready
            </span>
          </div>

          <div className="grid lg:grid-cols-12 gap-5 items-start">
            {/* Editor */}
            <div className="lg:col-span-6 bg-slate-900 rounded-2xl border border-slate-800 shadow-md overflow-hidden flex flex-col h-[600px]">
              <div className="flex items-center justify-between px-4 py-3 bg-slate-950 border-b border-slate-800">
                <span className="text-xs font-mono font-bold text-slate-200">
                  Tutor Live Code Workspace (HTML / CSS / JS)
                </span>
                <span className="text-[11px] font-bold text-emerald-400">Instant Preview Active</span>
              </div>
              <textarea
                value={teachingCode}
                onChange={(e) => setTeachingCode(e.target.value)}
                spellCheck={false}
                className="flex-1 p-4 bg-transparent text-emerald-100 font-mono text-xs leading-relaxed resize-none focus:outline-none"
              />
            </div>

            {/* Preview */}
            <div className="lg:col-span-6 bg-white rounded-2xl border border-slate-200 shadow-md overflow-hidden flex flex-col h-[600px]">
              <div className="flex items-center justify-between px-4 py-3 bg-slate-50 border-b border-slate-200">
                <span className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                  <Eye className="w-4 h-4 text-emerald-600" />
                  <span>Rendered Classroom Output</span>
                </span>
                <span className="text-[11px] font-bold text-slate-500">CLIENT-SIDE ENGINE</span>
              </div>
              <div className="flex-1 p-4 bg-slate-100/60 overflow-hidden">
                <iframe
                  title="Classroom Output"
                  srcDoc={teachingCode}
                  sandbox="allow-scripts allow-modals"
                  className="w-full h-full rounded-xl border border-slate-200 bg-white"
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ─── TAB 2: STUDENT SUBMISSION INSPECTOR ─────────────────────── */}
      {activeTab === 'inspector' && (
        <div className="grid lg:grid-cols-12 gap-6 items-start">
          {/* Submissions Roster Sidebar */}
          <div className="lg:col-span-4 bg-white rounded-2xl border border-slate-200 p-4 shadow-xs space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Student Lab Submissions
            </h3>
            <div className="space-y-2">
              {submissionsList.map((sub) => {
                const isSelected = sub.id === selectedSubId;
                return (
                  <div
                    key={sub.id}
                    onClick={() => {
                      setSelectedSubId(sub.id);
                      setRubricScore(sub.score || 90);
                    }}
                    className={`p-3 rounded-xl border transition cursor-pointer flex flex-col gap-1 ${
                      isSelected
                        ? 'border-emerald-600 bg-emerald-50/70 shadow-xs'
                        : 'border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-900">{sub.studentName}</span>
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                          sub.status === 'graded'
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {sub.status === 'graded' ? `Graded: ${sub.score}%` : 'Pending'}
                      </span>
                    </div>
                    <span className="text-[11px] text-slate-500">{sub.school} • {sub.grade}</span>
                    <span className="text-[11px] font-semibold text-slate-700">{sub.projectTitle}</span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Code Viewer & Grading Rubric */}
          <div className="lg:col-span-8 space-y-5">
            {/* Split View: Submitted Code & Live Preview */}
            <div className="grid md:grid-cols-2 gap-4">
              {/* Student Code Box */}
              <div className="bg-slate-900 rounded-2xl border border-slate-800 p-4 flex flex-col h-[380px]">
                <div className="flex items-center justify-between text-xs font-mono text-slate-300 pb-2 border-b border-slate-800">
                  <span>Student Code: index.html</span>
                  <span className="text-emerald-400 font-bold">{selectedSubmission.studentName}</span>
                </div>
                <textarea
                  readOnly
                  value={selectedSubmission.code}
                  className="flex-1 mt-2 p-2 bg-transparent text-emerald-200 font-mono text-xs leading-relaxed resize-none focus:outline-none"
                />
              </div>

              {/* Student Preview Box */}
              <div className="bg-white rounded-2xl border border-slate-200 p-4 flex flex-col h-[380px]">
                <div className="flex items-center justify-between text-xs font-bold text-slate-800 pb-2 border-b border-slate-200">
                  <span>Live Rendered Student Work</span>
                  <span className="text-slate-400 text-[11px]">Sandboxed</span>
                </div>
                <div className="flex-1 mt-2 rounded-xl overflow-hidden border border-slate-200 bg-slate-50">
                  <iframe
                    title="Student Output"
                    srcDoc={selectedSubmission.code}
                    sandbox="allow-scripts allow-modals"
                    className="w-full h-full bg-white border-none"
                  />
                </div>
              </div>
            </div>

            {/* Rubric Evaluation Form */}
            <form onSubmit={handleGradeSubmission} className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <h3 className="text-sm font-bold text-slate-900">
                  Instructor Grading Rubric & Feedback Dispatch
                </h3>
                <span className="text-xs text-slate-500">
                  Student: <strong>{selectedSubmission.studentName}</strong>
                </span>
              </div>

              <div className="grid sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Awarded Score (%):
                  </label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    value={rubricScore}
                    onChange={(e) => setRubricScore(Number(e.target.value))}
                    className="w-full p-2.5 rounded-xl border border-slate-200 text-xs font-bold text-emerald-700 focus:outline-none focus:border-emerald-600"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    CBC Rubric Tier:
                  </label>
                  <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold text-slate-800">
                    {rubricScore >= 90
                      ? 'Exceeds Expectation (Mastery Level 4)'
                      : rubricScore >= 70
                      ? 'Meets Expectation (Level 3)'
                      : 'Approaching Expectation (Level 2)'}
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Instructor Feedback & Comments:
                </label>
                <textarea
                  rows={3}
                  value={rubricNotes}
                  onChange={(e) => setRubricNotes(e.target.value)}
                  className="w-full p-3 rounded-xl border border-slate-200 text-xs text-slate-800 focus:outline-none focus:border-emerald-600"
                />
              </div>

              <div className="flex justify-end pt-2">
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center gap-2 shadow-xs transition cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Dispatch Feedback to Student Portal</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
