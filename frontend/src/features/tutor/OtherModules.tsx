import React, { useState } from 'react';
import {
  BookOpen, CheckCircle, FileText, ExternalLink, Calendar, Download,
  Sparkles, Clock, MapPin, Play, X, Check, Users, Award, AlertCircle, Send, Plus
} from 'lucide-react';

export const LessonsModule: React.FC = () => {
  const [lessonsList, setLessonsList] = useState([
    {
      id: 1,
      title: 'HTML5 Semantic Elements & ARIA',
      course: 'HTML 1 & CSS Layouts',
      completedCount: 18,
      totalCount: 20,
      description: 'header, nav, main, article, footer and accessibility landmarks.',
      duration: '45 mins',
      cbcOutcome: 'Learner constructs accessible web structures adhering to semantic guidelines.',
      starter: 'Identify non-semantic tags (div, span) and replace them with semantic landmarks.',
      labActivity: 'Build a three-column news article layout using <article>, <aside>, and <footer>.',
      quizQuestion: 'Which HTML5 element represents self-contained content intended to be independently distributable?'
    },
    {
      id: 2,
      title: 'CSS Grid & Modern Flexbox',
      course: 'HTML 1 & CSS Layouts',
      completedCount: 14,
      totalCount: 20,
      description: 'Responsive layouts, grid-template-columns, gap, and mobile viewports.',
      duration: '45 mins',
      cbcOutcome: 'Learner designs responsive layout grids adaptable across mobile and desktop devices.',
      starter: 'Write 3 CSS rules using display: flex and justify-content: space-between.',
      labActivity: 'Create a responsive 4-card school portfolio gallery using CSS Grid repeat(auto-fit).',
      quizQuestion: 'What CSS Grid property controls the space between grid columns and rows?'
    },
    {
      id: 3,
      title: 'Robotics 2.0: Motor Car PWM',
      course: '2.0 Motor Car & Sensors',
      completedCount: 12,
      totalCount: 20,
      description: 'Duty cycles, motor drivers, and H-bridge circuit control.',
      duration: '60 mins',
      cbcOutcome: 'Learner interfaces microcontrollers with DC motor driver modules using pulse-width modulation.',
      starter: 'Explain the difference between digital HIGH/LOW and analog PWM 0-255.',
      labActivity: 'Wire motor driver pins to PWM digital pins 9 & 10 to calibrate forward speed.',
      quizQuestion: 'Which pin mode function is required before executing analogWrite() in robotic motor control?'
    },
    {
      id: 4,
      title: 'Android Touch Event Listeners',
      course: 'Android Lab',
      completedCount: 9,
      totalCount: 20,
      description: 'Button clicks, text input states, and activity navigation.',
      duration: '50 mins',
      cbcOutcome: 'Learner programs interactive touch interfaces and event listeners in Android Studio.',
      starter: 'Define an onClick listener interface on a Button view in Kotlin/XML.',
      labActivity: 'Construct a student calculator app that performs addition on two input values.',
      quizQuestion: 'Which callback method handles the touch event when a user taps an Android button widget?'
    },
  ]);

  const [activeSessionLesson, setActiveSessionLesson] = useState<any | null>(null);
  const [activePlanLesson, setActivePlanLesson] = useState<any | null>(null);
  const [sessionCompletedNotice, setSessionCompletedNotice] = useState(false);
  const [presentStudentsCount, setPresentStudentsCount] = useState(24);

  const handleLaunchSession = (lesson: any) => {
    setActiveSessionLesson(lesson);
    setSessionCompletedNotice(false);
  };

  const handleMarkLessonDelivered = () => {
    if (!activeSessionLesson) return;

    setLessonsList(prev => prev.map(l => {
      if (l.id === activeSessionLesson.id) {
        // Strictly clamp completedCount so it can NEVER exceed totalCount (e.g. capped at 20 of 20)
        const updatedCount = Math.min(l.totalCount, l.completedCount + 1);
        return {
          ...l,
          completedCount: updatedCount
        };
      }
      return l;
    }));

    setSessionCompletedNotice(true);
    setTimeout(() => {
      setActiveSessionLesson(null);
      setSessionCompletedNotice(false);
    }, 1600);
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="pb-4 border-b border-slate-200">
        <h1 className="text-2xl font-black text-slate-900 tracking-tight">Curriculum Lessons</h1>
        <p className="text-xs text-slate-500 mt-1">
          Lesson plans, curriculum guides, and school completion counters.
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-5">
        {lessonsList.map((l) => (
          <div key={l.id} className="p-6 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <span className="px-2.5 py-0.5 rounded-md bg-slate-100 text-slate-700 font-bold text-[11px]">
                {l.course}
              </span>
              <span className="text-xs text-slate-500 font-medium">
                <strong className="text-slate-800">{Math.min(l.totalCount, l.completedCount)}</strong> of {l.totalCount} completed
              </span>
            </div>

            <div>
              <h3 className="text-base font-bold text-slate-900">{l.title}</h3>
              <p className="text-xs text-slate-500 mt-1 leading-relaxed">{l.description}</p>
            </div>

            <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-emerald-500 rounded-full transition-all duration-300"
                style={{ width: `${Math.min(100, (l.completedCount / l.totalCount) * 100)}%` }}
              />
            </div>

            <div className="pt-2 flex items-center justify-between text-xs border-t border-slate-100">
              <button
                type="button"
                onClick={() => setActivePlanLesson(l)}
                className="text-slate-700 hover:text-emerald-700 font-bold flex items-center gap-1.5 transition cursor-pointer"
              >
                <FileText className="w-3.5 h-3.5" />
                <span>View Lesson Plan</span>
              </button>
              <button
                type="button"
                onClick={() => handleLaunchSession(l)}
                className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold transition flex items-center gap-1.5 shadow-xs cursor-pointer"
              >
                <Play className="w-3.5 h-3.5 fill-current" />
                <span>Launch Session</span>
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* ─── Active Session Runner Modal ─────────────────────────────── */}
      {activeSessionLesson && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-2xl w-full p-6 sm:p-7 relative shadow-2xl animate-in fade-in zoom-in-95 duration-150">
            <button
              onClick={() => setActiveSessionLesson(null)}
              className="absolute top-5 right-5 p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-2 mb-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
              <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
                Live Teaching Session Active
              </span>
              <span className="text-xs text-slate-400 font-mono">Duration: {activeSessionLesson.duration}</span>
            </div>

            <h2 className="text-xl font-black text-slate-900 tracking-tight">
              {activeSessionLesson.title}
            </h2>
            <p className="text-xs text-slate-500 mt-1">
              Curriculum Track: <strong>{activeSessionLesson.course}</strong> • Nakuru County Partner School Hub
            </p>

            <div className="grid sm:grid-cols-3 gap-3 my-5">
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-center">
                <span className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">Present Learners</span>
                <div className="flex items-center justify-center gap-2 mt-1">
                  <button
                    onClick={() => setPresentStudentsCount(Math.max(1, presentStudentsCount - 1))}
                    className="w-5 h-5 rounded bg-slate-200 text-slate-700 font-bold text-xs"
                  >
                    -
                  </button>
                  <span className="text-base font-bold text-slate-900">{presentStudentsCount}</span>
                  <button
                    onClick={() => setPresentStudentsCount(presentStudentsCount + 1)}
                    className="w-5 h-5 rounded bg-slate-200 text-slate-700 font-bold text-xs"
                  >
                    +
                  </button>
                </div>
              </div>

              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-center">
                <span className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">Lesson Progress</span>
                <p className="text-base font-bold text-slate-900 mt-1">
                  {Math.min(activeSessionLesson.totalCount, activeSessionLesson.completedCount + 1)} of {activeSessionLesson.totalCount}
                </p>
              </div>

              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-center">
                <span className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">Lab Status</span>
                <p className="text-xs font-bold text-emerald-600 mt-1.5 flex items-center justify-center gap-1">
                  <CheckCircle className="w-3.5 h-3.5" /> All Terminals Online
                </p>
              </div>
            </div>

            <div className="space-y-3 p-4 rounded-xl bg-slate-50/80 border border-slate-200 text-xs">
              <div>
                <span className="font-bold text-slate-800 block mb-0.5">CBC Learning Outcome:</span>
                <p className="text-slate-600">{activeSessionLesson.cbcOutcome}</p>
              </div>
              <div>
                <span className="font-bold text-slate-800 block mb-0.5">Starter Exercise:</span>
                <p className="text-slate-600">{activeSessionLesson.starter}</p>
              </div>
              <div>
                <span className="font-bold text-slate-800 block mb-0.5">Hands-On Lab Activity:</span>
                <p className="text-slate-600">{activeSessionLesson.labActivity}</p>
              </div>
            </div>

            {sessionCompletedNotice ? (
              <div className="mt-5 p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-center text-emerald-800 flex items-center justify-center gap-2 font-bold text-sm">
                <CheckCircle className="w-5 h-5 text-emerald-600" />
                <span>Session Successfully Delivered & Logged!</span>
              </div>
            ) : (
              <div className="mt-6 flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setActiveSessionLesson(null)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50 transition"
                >
                  Close Runner
                </button>
                <button
                  type="button"
                  onClick={handleMarkLessonDelivered}
                  className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs transition flex items-center gap-2 shadow-xs cursor-pointer"
                >
                  <Check className="w-4 h-4" />
                  <span>Complete & Log Lesson</span>
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ─── Lesson Plan Viewer Modal ───────────────────────────────── */}
      {activePlanLesson && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-xl w-full p-6 sm:p-7 relative shadow-2xl animate-in fade-in zoom-in-95 duration-150">
            <button
              onClick={() => setActivePlanLesson(null)}
              className="absolute top-5 right-5 p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-2 mb-2">
              <span className="text-[11px] font-bold text-emerald-800 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
                KICD CBC Lesson Guide
              </span>
            </div>

            <h3 className="text-xl font-black text-slate-900 tracking-tight">
              {activePlanLesson.title}
            </h3>
            <p className="text-xs text-slate-500 mt-1">
              Course: <strong>{activePlanLesson.course}</strong> • Recommended Duration: {activePlanLesson.duration}
            </p>

            <div className="space-y-4 my-5 text-xs text-slate-700">
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
                <span className="font-bold text-slate-900 block">CBC Core Competencies:</span>
                <p className="text-slate-600 leading-relaxed">{activePlanLesson.cbcOutcome}</p>
              </div>

              <div className="border border-slate-200 rounded-xl overflow-hidden divide-y divide-slate-100">
                <div className="p-3 bg-slate-50/60 font-bold text-slate-800">40-Minute Lesson Schedule Breakdown</div>
                <div className="p-3 flex items-start gap-3">
                  <span className="font-mono text-slate-400 font-bold shrink-0">00 - 05m</span>
                  <span>Recap previous concepts, introduce starter activity, establish objectives.</span>
                </div>
                <div className="p-3 flex items-start gap-3">
                  <span className="font-mono text-slate-400 font-bold shrink-0">05 - 20m</span>
                  <span>Instructor live code demonstration on projector and core syntax walkthrough.</span>
                </div>
                <div className="p-3 flex items-start gap-3">
                  <span className="font-mono text-slate-400 font-bold shrink-0">20 - 35m</span>
                  <span>Hands-on student computer lab exercise with line-by-line tutor assistance.</span>
                </div>
                <div className="p-3 flex items-start gap-3">
                  <span className="font-mono text-slate-400 font-bold shrink-0">35 - 40m</span>
                  <span>Formative assessment quiz and code review commits.</span>
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-amber-50/70 border border-amber-200/80 text-amber-900">
                <span className="font-bold block mb-1">Formative Quiz Checkpoint:</span>
                <p className="italic">"{activePlanLesson.quizQuestion}"</p>
              </div>
            </div>

            <div className="flex items-center justify-between pt-3 border-t border-slate-100 text-xs">
              <button
                type="button"
                onClick={() => {
                  const lesson = activePlanLesson;
                  setActivePlanLesson(null);
                  handleLaunchSession(lesson);
                }}
                className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold flex items-center gap-1.5 transition"
              >
                <Play className="w-3.5 h-3.5 fill-current" />
                <span>Launch This Lesson</span>
              </button>
              <button
                type="button"
                onClick={() => setActivePlanLesson(null)}
                className="px-4 py-2 rounded-xl border border-slate-200 font-semibold text-slate-600 hover:bg-slate-50 transition"
              >
                Close Plan
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export const TimetableModule: React.FC = () => {
  const [selectedDay, setSelectedDay] = useState('All');
  const [selectedSessionModal, setSelectedSessionModal] = useState<any | null>(null);

  const schedule = [
    { id: 'tt-1', day: 'Monday', time: '09:00 - 10:30', school: 'Moi High School Kabarak', class: 'Grade 9 - Innovators', topic: 'HTML Semantic Tags', venue: 'Senior Computer Lab 1', learners: 22, tutor: 'Dennis Kiprono' },
    { id: 'tt-2', day: 'Tuesday', time: '11:00 - 12:30', school: 'Nakuru High School', class: 'Grade 10 - Tech Titans', topic: 'CSS Grid Matrix', venue: 'Innovation Hub Lab A', learners: 24, tutor: 'Dennis Kiprono' },
    { id: 'tt-3', day: 'Wednesday', time: '14:00 - 15:30', school: 'Menengai High School', class: 'Grade 8 - Web Explorers', topic: 'JavaScript Events', venue: 'ICT Center 2', learners: 20, tutor: 'Dennis Kiprono' },
    { id: 'tt-4', day: 'Thursday', time: '10:00 - 11:30', school: 'Greensteds International', class: 'Grade 8 - Robotic Minds', topic: 'Motor Car PWM', venue: 'Robotics Workshop', learners: 22, tutor: 'Dennis Kiprono' },
    { id: 'tt-5', day: 'Friday', time: '09:00 - 11:00', school: 'Moi High School Kabarak', class: 'Grade 8 Sun', topic: 'Computational Thinking Milestone Review', venue: 'Senior Computer Lab 1', learners: 28, tutor: 'Dennis Kiprono' },
  ];

  const filteredSchedule = selectedDay === 'All'
    ? schedule
    : schedule.filter(s => s.day === selectedDay);

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">Tutor Weekly Timetable</h1>
          <p className="text-xs text-slate-500 mt-1">
            Master schedule across assigned partner institutions in Nakuru County.
          </p>
        </div>

        {/* Day Filter Pills */}
        <div className="flex flex-wrap items-center gap-1.5 p-1 bg-slate-100 rounded-xl text-xs font-bold">
          {['All', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'].map((d) => (
            <button
              key={d}
              onClick={() => setSelectedDay(d)}
              className={`px-3 py-1.5 rounded-lg transition ${selectedDay === d ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
                }`}
            >
              {d}
            </button>
          ))}
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-xs">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50/75 text-slate-500 font-bold uppercase tracking-wider">
              <th className="p-4">DAY</th>
              <th className="p-4">TIME</th>
              <th className="p-4">INSTITUTION</th>
              <th className="p-4">CLASS STREAM</th>
              <th className="p-4">CURRICULUM TOPIC</th>
              <th className="p-4 text-right">ACTION</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-slate-700">
            {filteredSchedule.map((s) => (
              <tr key={s.id} className="hover:bg-slate-50/60 transition">
                <td className="p-4 font-bold text-slate-900">{s.day}</td>
                <td className="p-4 font-mono text-slate-600 font-medium">{s.time}</td>
                <td className="p-4 font-semibold text-slate-800">{s.school}</td>
                <td className="p-4 text-slate-500 font-medium">{s.class}</td>
                <td className="p-4 font-bold text-slate-900">{s.topic}</td>
                <td className="p-4 text-right">
                  <button
                    onClick={() => setSelectedSessionModal(s)}
                    className="px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white font-bold text-[11px] transition"
                  >
                    View Session
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Session Details Modal */}
      {selectedSessionModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-md w-full p-6 relative shadow-2xl">
            <button
              onClick={() => setSelectedSessionModal(null)}
              className="absolute top-4 right-4 p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition"
            >
              <X className="w-5 h-5" />
            </button>

            <span className="text-[10px] font-bold text-blue-700 bg-blue-50 px-2.5 py-0.5 rounded border border-blue-200">
              {selectedSessionModal.day} • {selectedSessionModal.time}
            </span>

            <h3 className="text-lg font-black text-slate-900 mt-2">
              {selectedSessionModal.topic}
            </h3>
            <p className="text-xs text-slate-500">
              {selectedSessionModal.school} • {selectedSessionModal.class}
            </p>

            <div className="my-4 p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-500">Venue / Computer Lab:</span>
                <span className="font-bold text-slate-800">{selectedSessionModal.venue}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Enrolled Learners:</span>
                <span className="font-bold text-slate-800">{selectedSessionModal.learners} Students</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Lead Tutor:</span>
                <span className="font-bold text-slate-800">{selectedSessionModal.tutor}</span>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                onClick={() => setSelectedSessionModal(null)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50"
              >
                Close
              </button>
              <button
                onClick={() => {
                  alert(`Session for ${selectedSessionModal.school} (${selectedSessionModal.class}) started!`);
                  setSelectedSessionModal(null);
                }}
                className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs flex items-center gap-1.5"
              >
                <Play className="w-3.5 h-3.5 fill-current" />
                <span>Start Lab Session</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export const FormLinksModule: React.FC = () => {
  const [activeFormModal, setActiveFormModal] = useState<string | null>(null);
  const [formSubmitted, setFormSubmitted] = useState(false);

  // Form 1 State: Post-Lesson Feedback
  const [feedbackSchool, setFeedbackSchool] = useState('Moi High School Kabarak');
  const [feedbackClass, setFeedbackClass] = useState('Grade 9 - Innovators');
  const [feedbackRating, setFeedbackRating] = useState('5');
  const [feedbackNotes, setFeedbackNotes] = useState('');

  // Form 2 State: Quiz Upload
  const [quizStudent, setQuizStudent] = useState('Kevin Ochieng');
  const [quizScore, setQuizScore] = useState('88');

  // Form 3 State: Equipment Requisition
  const [reqItem, setReqItem] = useState('Motor Driver Shields & USB Cables');
  const [reqQuantity, setReqQuantity] = useState('10');

  // Form 4 State: Certificate
  const [certStudent, setCertStudent] = useState('Melissa Mwaura');

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormSubmitted(true);
    setTimeout(() => {
      setFormSubmitted(false);
      setActiveFormModal(null);
    }, 1600);
  };

  const forms = [
    {
      id: 'feedback',
      title: 'Tutor Post-Lesson Feedback Register',
      category: 'Feedback',
      desc: 'Log session attendance, formative comprehension, and computer lab observations.'
    },
    {
      id: 'quiz',
      title: 'Class Assessment & Quiz Result Upload',
      category: 'Assessment',
      desc: 'Submit weekly quiz marks, challenge scores, and student rubric grades.'
    },
    {
      id: 'equipment',
      title: 'School Computer Lab Equipment Requisition',
      category: 'Admin & Lab',
      desc: 'Request hardware replacement, robotics kits, Arduino sensors, and patch cables.'
    },
    {
      id: 'certificate',
      title: 'Student Milestone Certificate Request',
      category: 'Certification',
      desc: 'Nominate learners who completed their course track with 80%+ quiz mastery.'
    },
  ];

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="pb-4 border-b border-slate-200">
        <h1 className="text-2xl font-black text-slate-900 tracking-tight">Administrative Form Links</h1>
        <p className="text-xs text-slate-500 mt-1">
          Essential feedback registers, assessment mark uploads, and equipment requests.
        </p>
      </div>

      <div className="grid sm:grid-cols-2 gap-5">
        {forms.map((f) => (
          <div key={f.id} className="p-6 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-3 flex flex-col justify-between">
            <div>
              <span className="px-2.5 py-0.5 rounded-md bg-slate-100 text-slate-700 font-bold text-[10px] border border-slate-200">
                {f.category}
              </span>
              <h3 className="font-bold text-slate-900 text-base mt-2">{f.title}</h3>
              <p className="text-xs text-slate-500 leading-relaxed mt-1">{f.desc}</p>
            </div>
            <div className="pt-2">
              <button
                type="button"
                onClick={() => {
                  setFormSubmitted(false);
                  setActiveFormModal(f.id);
                }}
                className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs inline-flex items-center gap-1.5 transition cursor-pointer shadow-xs"
              >
                <span>Open Form</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* ─── Interactive Form Modal ──────────────────────────────────── */}
      {activeFormModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-md w-full p-6 sm:p-7 relative shadow-2xl animate-in fade-in zoom-in-95 duration-150">
            <button
              onClick={() => setActiveFormModal(null)}
              className="absolute top-5 right-5 p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition"
            >
              <X className="w-5 h-5" />
            </button>

            {formSubmitted ? (
              <div className="text-center py-6 space-y-3">
                <div className="w-12 h-12 mx-auto rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center">
                  <CheckCircle className="w-6 h-6" />
                </div>
                <h3 className="text-base font-bold text-slate-900">Form Successfully Submitted!</h3>
                <p className="text-xs text-slate-500">Record has been dispatched to regional administrative storage.</p>
              </div>
            ) : (
              <form onSubmit={handleFormSubmit} className="space-y-4">
                {activeFormModal === 'feedback' && (
                  <>
                    <h3 className="text-base font-bold text-slate-900">Tutor Post-Lesson Feedback</h3>
                    <p className="text-xs text-slate-500">Log formative notes for the school academic dean.</p>

                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 mb-1">Partner School</label>
                      <select
                        value={feedbackSchool}
                        onChange={e => setFeedbackSchool(e.target.value)}
                        className="w-full text-xs p-2 rounded-xl border border-slate-200 bg-slate-50"
                      >
                        <option value="Moi High School Kabarak">Moi High School Kabarak</option>
                        <option value="Nakuru High School">Nakuru High School</option>
                        <option value="Menengai High School">Menengai High School</option>
                        <option value="Greensteds International">Greensteds International</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 mb-1">Class Stream</label>
                      <select
                        value={feedbackClass}
                        onChange={e => setFeedbackClass(e.target.value)}
                        className="w-full text-xs p-2 rounded-xl border border-slate-200 bg-slate-50"
                      >
                        <option value="Grade 8 Sun">Grade 8 Sun</option>
                        <option value="Grade 9 - Innovators">Grade 9 - Innovators</option>
                        <option value="Grade 10 - Tech Titans">Grade 10 - Tech Titans</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 mb-1">Student Engagement (1 to 5 Stars)</label>
                      <select
                        value={feedbackRating}
                        onChange={e => setFeedbackRating(e.target.value)}
                        className="w-full text-xs p-2 rounded-xl border border-slate-200 bg-slate-50"
                      >
                        <option value="5">Level 5 - Exceptional Engagement (5/5)</option>
                        <option value="4">Level 4 - Good Participation (4/5)</option>
                        <option value="3">Level 3 - Satisfactory Progress (3/5)</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 mb-1">Observations / Lab Notes</label>
                      <textarea
                        rows={3}
                        value={feedbackNotes}
                        onChange={e => setFeedbackNotes(e.target.value)}
                        placeholder="Learners demonstrated high proficiency in CSS Flexbox layout structuring..."
                        className="w-full text-xs p-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:outline-none"
                      />
                    </div>
                  </>
                )}

                {activeFormModal === 'quiz' && (
                  <>
                    <h3 className="text-base font-bold text-slate-900">Upload Quiz Assessment</h3>
                    <p className="text-xs text-slate-500">Record weekly assessment marks.</p>

                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 mb-1">Student Learner</label>
                      <select
                        value={quizStudent}
                        onChange={e => setQuizStudent(e.target.value)}
                        className="w-full text-xs p-2 rounded-xl border border-slate-200 bg-slate-50"
                      >
                        <option value="Melissa Mwaura">Melissa Mwaura (Grade 8 Sun)</option>
                        <option value="Kevin Ochieng">Kevin Ochieng (Grade 9 Innovators)</option>
                        <option value="Grace Wambui">Grace Wambui (Grade 9 Innovators)</option>
                        <option value="Brian Kipchoge">Brian Kipchoge (Grade 10 Tech Titans)</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 mb-1">Quiz Score (%)</label>
                      <input
                        type="number"
                        min="0"
                        max="100"
                        value={quizScore}
                        onChange={e => setQuizScore(e.target.value)}
                        className="w-full text-xs p-2 rounded-xl border border-slate-200 bg-slate-50 focus:outline-none"
                      />
                    </div>
                  </>
                )}

                {activeFormModal === 'equipment' && (
                  <>
                    <h3 className="text-base font-bold text-slate-900">Lab Equipment Requisition</h3>
                    <p className="text-xs text-slate-500">Order replacements or robotics kits.</p>

                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 mb-1">Required Items</label>
                      <input
                        type="text"
                        value={reqItem}
                        onChange={e => setReqItem(e.target.value)}
                        className="w-full text-xs p-2 rounded-xl border border-slate-200 bg-slate-50 focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 mb-1">Quantity Needed</label>
                      <input
                        type="number"
                        min="1"
                        value={reqQuantity}
                        onChange={e => setReqQuantity(e.target.value)}
                        className="w-full text-xs p-2 rounded-xl border border-slate-200 bg-slate-50 focus:outline-none"
                      />
                    </div>
                  </>
                )}

                {activeFormModal === 'certificate' && (
                  <>
                    <h3 className="text-base font-bold text-slate-900">Certificate Nomination</h3>
                    <p className="text-xs text-slate-500">Nominate student for CBC Web Development Certificate.</p>

                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 mb-1">Nominated Student</label>
                      <select
                        value={certStudent}
                        onChange={e => setCertStudent(e.target.value)}
                        className="w-full text-xs p-2 rounded-xl border border-slate-200 bg-slate-50"
                      >
                        <option value="Melissa Mwaura">Melissa Mwaura (Grade 8 Sun - 96% Mastery)</option>
                        <option value="Kevin Ochieng">Kevin Ochieng (Grade 9 Innovators - 92% Mastery)</option>
                        <option value="Grace Wambui">Grace Wambui (Grade 9 Innovators - 90% Mastery)</option>
                      </select>
                    </div>
                  </>
                )}

                <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => setActiveFormModal(null)}
                    className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs flex items-center gap-1.5 transition cursor-pointer"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>Submit Form</span>
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export const ReportsModule: React.FC = () => {
  const handleExportCSV = (filename: string, content: string) => {
    const blob = new Blob([content], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', filename);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const downloadSchoolsReport = () => {
    const csv = `School Name,Assigned Hub,Enrolled Students,Completed Lessons,Total Lessons,Rating,Status
Moi High School Kabarak,Nakuru Hub,150,96,131,3.9,Exceeding
Nakuru High School,Nakuru Hub,120,104,131,3.8,Meeting
Menengai High School,Nakuru Hub,95,78,131,3.7,Meeting
Greensteds International,Nakuru Hub,80,112,131,4.1,Exceeding
`;
    handleExportCSV('Codeworks_Regional_Schools_Report_2026.csv', csv);
  };

  const downloadClassReport = () => {
    const csv = `Class Stream,School,Course Track,Learners,Avg Quiz Score,Top Student,Promotion Status
Grade 8 Sun,Moi High School Kabarak,Computational Thinking & Web,28,86.4%,Melissa Mwaura,Recommended
Grade 9 Innovators,Moi High School Kabarak,HTML 1 & CSS Layouts,22,88.5%,Kevin Ochieng,In Progress
Grade 10 Tech Titans,Nakuru High School,JavaScript & DOM Scripting,24,82.0%,Brian Kipchoge,In Progress
Grade 8 Robotic Minds,Greensteds International,2.0 Motor Car & Sensors,22,79.4%,Ian Kimani,In Progress
`;
    handleExportCSV('Codeworks_Class_Streams_Report_2026.csv', csv);
  };

  const downloadStudentReport = () => {
    const csv = `Student Name,Username,School,Class,Performance Tier,Quiz Average,Attendance Rate,Parent Status
Melissa Mwaura,MHS-Melissa,Moi High School Kabarak,Grade 8 Sun,Exceeds Expectation,96%,98%,Active
Kevin Ochieng,MHS-Kevin,Moi High School Kabarak,Grade 9 - Innovators,Exceeds Expectation,92%,94%,Active
Brian Kipchoge,NHS-Brian,Nakuru High School,Grade 10 - Tech Titans,Meets Expectation,84%,90%,Active
Grace Wambui,MHS-Grace,Moi High School Kabarak,Grade 9 - Innovators,Exceeds Expectation,90%,96%,Active
Mercy Akinyi,MHS-Mercy,Moi High School Kabarak,Grade 9 - Innovators,Approaching Expectation,71%,85%,Invited
Samuel Rotich,MHS-Samuel,Moi High School Kabarak,Grade 10 - Tech Titans,Below Expectation,58%,80%,Active
Joy Nduta,MNG-Joy,Menengai High School,Grade 8 - Web Explorers,No Quiz Attempt Yet,0%,75%,Inactive
`;
    handleExportCSV('Codeworks_Student_Roster_Assessment_2026.csv', csv);
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="pb-4 border-b border-slate-200">
        <h1 className="text-2xl font-black text-slate-900 tracking-tight">Comprehensive Performance Reports</h1>
        <p className="text-xs text-slate-500 mt-1">
          Generate, export, and analyze student, class stream, and institutional reports across Nakuru County.
        </p>
      </div>

      <div className="grid md:grid-cols-3 gap-6">
        {/* School Report */}
        <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-xs flex flex-col justify-between space-y-4">
          <div>
            <span className="px-2.5 py-0.5 rounded-md bg-blue-50 text-blue-700 font-bold text-[10px] border border-blue-200">
              Institutional
            </span>
            <h3 className="font-bold text-slate-900 text-base mt-2">Partner Schools Summary</h3>
            <p className="text-xs text-slate-500 mt-1 leading-relaxed">
              Aggregated completion metrics, lesson trackers, and institutional performance ratings for all 4 partner school hubs.
            </p>
          </div>
          <button
            onClick={downloadSchoolsReport}
            className="w-full py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs flex items-center justify-center gap-2 transition cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export Schools CSV</span>
          </button>
        </div>

        {/* Class Stream Report */}
        <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-xs flex flex-col justify-between space-y-4">
          <div>
            <span className="px-2.5 py-0.5 rounded-md bg-emerald-50 text-emerald-700 font-bold text-[10px] border border-emerald-200">
              Cohort Level
            </span>
            <h3 className="font-bold text-slate-900 text-base mt-2">Class Stream Progress</h3>
            <p className="text-xs text-slate-500 mt-1 leading-relaxed">
              Drill-down scores for Grade 8 Sun, Grade 9 Innovators, and Grade 10 Tech Titans with top student recognitions.
            </p>
          </div>
          <button
            onClick={downloadClassReport}
            className="w-full py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs flex items-center justify-center gap-2 transition cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export Class Streams CSV</span>
          </button>
        </div>

        {/* Student Individual Report */}
        <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-xs flex flex-col justify-between space-y-4">
          <div>
            <span className="px-2.5 py-0.5 rounded-md bg-purple-50 text-purple-700 font-bold text-[10px] border border-purple-200">
              Individual Assessment
            </span>
            <h3 className="font-bold text-slate-900 text-base mt-2">Student Performance Roster</h3>
            <p className="text-xs text-slate-500 mt-1 leading-relaxed">
              Individual student scores classified by the 5 CBC performance categories, attendance averages, and parent statuses.
            </p>
          </div>
          <button
            onClick={downloadStudentReport}
            className="w-full py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs flex items-center justify-center gap-2 transition cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export Student Roster CSV</span>
          </button>
        </div>
      </div>
    </div>
  );
};
