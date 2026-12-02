import React, { useState } from 'react';
import { PageHeader } from '../../components/ui/PageHeader';
import {
  Home,
  CheckCircle2,
  Clock,
  Code2,
  Calendar,
  Send,
  FileCode,
  Sparkles,
  ExternalLink,
  Award,
  AlertCircle,
  X,
  BookOpen,
} from 'lucide-react';

interface HomeProject {
  id: string;
  title: string;
  topic: string;
  grade: string;
  dueDate: string;
  duration: string;
  status: 'pending' | 'submitted' | 'graded';
  score?: number;
  tutorFeedback?: string;
  description: string;
  checklist: string[];
  starterSnippet: string;
}

const INITIAL_HOME_PROJECTS: HomeProject[] = [
  {
    id: 'hp-1',
    title: 'Kenyan Wildlife Biodiversity Fact Card',
    topic: 'HTML Images & Semantic Formatting',
    grade: 'Grade 8 Sun',
    dueDate: '2026-11-15',
    duration: '45 mins',
    status: 'graded',
    score: 95,
    tutorFeedback: 'Superb use of figure and figcaption! The alt tags were descriptive and well-written. Excellent attention to accessibility.',
    description: 'Design a responsive profile card showcasing a native Kenyan animal (e.g., Mountain Bongo, Grevy Zebra) using HTML5 semantic elements.',
    checklist: [
      'Include semantic <figure> and <figcaption> elements',
      'Provide meaningful alt descriptions on all images',
      'Use sequential <h1>, <h2>, and <h3> heading tags',
      'Incorporate at least one external verified link with target="_blank"',
    ],
    starterSnippet: `<!-- Home Project 1: Wildlife Fact Card Starter -->\n<article class="animal-card">\n  <header>\n    <h1>The Mountain Bongo</h1>\n    <p class="habitat">Found in Mount Kenya Forest Reserve</p>\n  </header>\n  <figure>\n    <img src="bongo.jpg" alt="A reddish-brown Mountain Bongo with white stripes in the Aberdare mountains" />\n    <figcaption>Critically endangered mountain forest antelope</figcaption>\n  </figure>\n</article>`,
  },
  {
    id: 'hp-2',
    title: 'My Community & School Club Landing Page',
    topic: 'HTML Tables, Lists & CSS Card Layout',
    grade: 'Grade 8 Sun',
    dueDate: '2026-11-20',
    duration: '60 mins',
    status: 'submitted',
    description: 'Construct a home web page for your favorite school club (e.g., Robotics Club, Journalism Society, or Chess Club).',
    checklist: [
      'Create an unordered list (<ul>) of club leadership roles',
      'Build a schedule table (<table>) showing weekly meeting times',
      'Apply CSS border-radius and box-shadow to content cards',
      'Add a contact form with email input and submit button',
    ],
    starterSnippet: `<!-- Home Project 2: School Club Page Starter -->\n<div class="club-container">\n  <h1>Moi High School Kabarak Robotics Guild</h1>\n  <section class="roles">\n    <h2>Executive Committee</h2>\n    <ul>\n      <li>President: Kevin Ochieng</li>\n      <li>Lead Programmer: Melissa Mwaura</li>\n    </ul>\n  </section>\n</div>`,
  },
  {
    id: 'hp-3',
    title: 'Nakuru AgriTech Produce Factsheet',
    topic: 'CSS Flexbox & Responsive Layouts',
    grade: 'Grade 8 Sun',
    dueDate: '2026-11-25',
    duration: '50 mins',
    status: 'pending',
    description: 'Develop a modern 3-item product card showcasing local Rift Valley farm produce with price badges and harvest indicators.',
    checklist: [
      'Display cards in a horizontal flex layout (display: flex)',
      'Use justify-content: space-between and gap: 16px',
      'Format price tags using modern CSS badge styling',
      'Ensure cards wrap naturally on smaller mobile viewports',
    ],
    starterSnippet: `<!-- Home Project 3: AgriTech Grid Starter -->\n<main class="produce-shelf">\n  <div class="produce-card">\n    <h3>Menengai Fresh Maize</h3>\n    <span class="price">KES 120 / kg</span>\n  </div>\n</main>`,
  },
];

export const StudentHomeProjects: React.FC = () => {
  const [projectsList, setProjectsList] = useState<HomeProject[]>(INITIAL_HOME_PROJECTS);
  const [filter, setFilter] = useState<'all' | 'pending' | 'submitted' | 'graded'>('all');
  const [activeProjectForSubmit, setActiveProjectForSubmit] = useState<HomeProject | null>(null);

  // Modal Form Inputs
  const [codeContent, setCodeContent] = useState('');
  const [studentNotes, setStudentNotes] = useState('');
  const [demoLink, setDemoLink] = useState('');
  const [submissionSuccess, setSubmissionSuccess] = useState(false);

  const handleOpenSubmit = (project: HomeProject) => {
    setActiveProjectForSubmit(project);
    setCodeContent(project.starterSnippet);
    setStudentNotes('Completed all rubric requirements at home.');
    setDemoLink('');
  };

  const handleSubmitHomeProject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeProjectForSubmit) return;

    setProjectsList((prev) =>
      prev.map((p) =>
        p.id === activeProjectForSubmit.id
          ? {
              ...p,
              status: 'submitted',
            }
          : p
      )
    );

    setActiveProjectForSubmit(null);
    setSubmissionSuccess(true);
    setTimeout(() => setSubmissionSuccess(false), 4000);
  };

  const filteredProjects = projectsList.filter((p) => {
    if (filter === 'all') return true;
    return p.status === filter;
  });

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <PageHeader
        title="Independent Home Coding Projects"
        description="Hands-on coding challenges to practice at home between lab sessions. Submit your work directly to your instructor for rubric evaluation."
      />

      {submissionSuccess && (
        <div className="p-4 rounded-xl border border-emerald-200 bg-emerald-50 text-emerald-900 text-xs flex items-center gap-2.5 animate-in fade-in">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
          <span>
            Home project submitted successfully! Your tutor (Dennis Kiprono) has received your submission and will review it before the next lab.
          </span>
        </div>
      )}

      {/* Filter Tabs & Counter */}
      <div className="flex flex-wrap items-center justify-between gap-3 p-2 bg-white border border-slate-200/90 rounded-2xl shadow-xs">
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setFilter('all')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
              filter === 'all'
                ? 'bg-emerald-600 text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            All Projects ({projectsList.length})
          </button>
          <button
            type="button"
            onClick={() => setFilter('pending')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
              filter === 'pending'
                ? 'bg-emerald-600 text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            To Do ({projectsList.filter((p) => p.status === 'pending').length})
          </button>
          <button
            type="button"
            onClick={() => setFilter('submitted')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
              filter === 'submitted'
                ? 'bg-emerald-600 text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            Under Review ({projectsList.filter((p) => p.status === 'submitted').length})
          </button>
          <button
            type="button"
            onClick={() => setFilter('graded')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
              filter === 'graded'
                ? 'bg-emerald-600 text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            Graded ({projectsList.filter((p) => p.status === 'graded').length})
          </button>
        </div>

        <span className="text-xs text-slate-500 font-semibold px-2">
          Term 1 Academic Portfolio
        </span>
      </div>

      {/* Projects Grid */}
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredProjects.map((project) => (
          <div
            key={project.id}
            className="p-6 rounded-2xl bg-white border border-slate-200/90 shadow-xs flex flex-col justify-between space-y-4 hover:shadow-md transition"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-700 border border-slate-200">
                  {project.topic}
                </span>

                {project.status === 'graded' && (
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-800 border border-emerald-200">
                    Score: {project.score}%
                  </span>
                )}
                {project.status === 'submitted' && (
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-blue-50 text-blue-800 border border-blue-200">
                    Under Review
                  </span>
                )}
                {project.status === 'pending' && (
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 text-amber-800 border border-amber-200">
                    Due Soon
                  </span>
                )}
              </div>

              <div>
                <h3 className="font-bold text-base text-slate-900 leading-snug">{project.title}</h3>
                <p className="text-xs text-slate-500 mt-1 leading-relaxed">{project.description}</p>
              </div>

              {/* Due Date & Time Info */}
              <div className="flex items-center gap-4 text-[11px] text-slate-500 font-medium pt-1">
                <span className="flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5 text-slate-400" />
                  <span>Due {project.dueDate}</span>
                </span>
                <span className="flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5 text-slate-400" />
                  <span>~{project.duration}</span>
                </span>
              </div>

              {/* Rubric Checklist */}
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200/80 space-y-1.5">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block">
                  Project Rubric Checklist:
                </span>
                {project.checklist.map((item, idx) => (
                  <div key={idx} className="flex items-start gap-2 text-[11px] text-slate-700 leading-snug">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </div>
                ))}
              </div>

              {/* Tutor Feedback if graded */}
              {project.status === 'graded' && project.tutorFeedback && (
                <div className="p-3 bg-emerald-50/70 border border-emerald-200/80 rounded-xl text-xs space-y-1">
                  <span className="font-bold text-emerald-950 flex items-center gap-1 text-[11px]">
                    <Award className="w-3.5 h-3.5 text-emerald-700" />
                    <span>Instructor Rubric Feedback:</span>
                  </span>
                  <p className="text-emerald-900 text-[11px] leading-relaxed italic">
                    "{project.tutorFeedback}"
                  </p>
                </div>
              )}
            </div>

            {/* Action Button */}
            <div className="pt-2 border-t border-slate-100">
              {project.status === 'pending' ? (
                <button
                  type="button"
                  onClick={() => handleOpenSubmit(project)}
                  className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center justify-center gap-2 transition cursor-pointer shadow-xs"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Submit Home Project Code</span>
                </button>
              ) : project.status === 'submitted' ? (
                <button
                  type="button"
                  onClick={() => handleOpenSubmit(project)}
                  className="w-full py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs flex items-center justify-center gap-2 transition cursor-pointer"
                >
                  <FileCode className="w-3.5 h-3.5 text-slate-500" />
                  <span>Update My Code Submission</span>
                </button>
              ) : (
                <div className="py-2 text-center text-xs font-bold text-emerald-700 bg-emerald-50/60 rounded-xl border border-emerald-200/60">
                  Passed • 95% Verified Grade
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Submission Modal */}
      {activeProjectForSubmit && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
          <div className="w-full max-w-lg bg-white rounded-2xl border border-slate-200 p-6 sm:p-7 shadow-xl animate-in fade-in zoom-in-95 duration-150 space-y-4">
            <div className="flex items-start justify-between border-b border-slate-100 pb-3">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700">
                  {activeProjectForSubmit.topic}
                </span>
                <h3 className="text-base font-bold text-slate-900">{activeProjectForSubmit.title}</h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveProjectForSubmit(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSubmitHomeProject} className="space-y-4 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  HTML / CSS Solution Code:
                </label>
                <textarea
                  rows={8}
                  value={codeContent}
                  onChange={(e) => setCodeContent(e.target.value)}
                  required
                  spellCheck={false}
                  placeholder="Paste your completed project code here..."
                  className="w-full p-3 rounded-xl border border-slate-200 bg-slate-900 text-emerald-300 font-mono text-xs focus:outline-none focus:border-emerald-600"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  Optional Live Demo Link (Replit, CodePen, or GitHub):
                </label>
                <input
                  type="text"
                  value={demoLink}
                  onChange={(e) => setDemoLink(e.target.value)}
                  placeholder="https://replit.com/@student/my-wildlife-card"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-emerald-600"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  Notes for Instructor (Dennis Kiprono):
                </label>
                <textarea
                  rows={2}
                  value={studentNotes}
                  onChange={(e) => setStudentNotes(e.target.value)}
                  placeholder="e.g. Added responsive cards and tested on mobile viewport..."
                  className="w-full p-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-emerald-600"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setActiveProjectForSubmit(null)}
                  className="px-4 py-2 rounded-xl border border-slate-200 font-semibold text-slate-600 hover:bg-slate-50 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold transition flex items-center gap-1.5 shadow-xs cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Confirm Submission</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
