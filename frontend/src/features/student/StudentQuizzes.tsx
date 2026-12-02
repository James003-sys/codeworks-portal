import React, { useState } from 'react';
import { PageHeader } from '../../components/ui/PageHeader';
import {
  CheckCircle2,
  XCircle,
  HelpCircle,
  Award,
  Sparkles,
  BookOpen,
  ArrowRight,
  RotateCcw,
  BarChart3,
  Calendar,
  Check,
  ChevronRight,
  Flame,
} from 'lucide-react';

interface QuizQuestion {
  id: number;
  question: string;
  codeSnippet?: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

interface SubtopicQuiz {
  id: string;
  topic: string;
  subtopic: string;
  title: string;
  description: string;
  duration: string;
  badge: string;
  questions: QuizQuestion[];
}

const QUIZ_BANK: SubtopicQuiz[] = [
  {
    id: 'html-headings',
    topic: 'HTML Fundamentals',
    subtopic: 'Headings (h1 to h6)',
    title: 'HTML Headings & Semantic Hierarchy',
    description: 'Assess proper heading structure, SEO semantics, and heading tag rules.',
    duration: '5 mins',
    badge: 'Headings Specialist',
    questions: [
      {
        id: 1,
        question: 'Which heading tag represents the highest and most important level of heading in an HTML document?',
        options: ['<h6>', '<head>', '<h1>', '<header>'],
        correctIndex: 2,
        explanation: '<h1> is the top-level heading. Each HTML page should generally have only one <h1> as the primary topic.',
      },
      {
        id: 2,
        question: 'Why is it considered bad practice to skip heading levels (e.g. jumping from <h1> directly to <h3>)?',
        options: [
          'It causes a fatal browser syntax error',
          'It confuses assistive screen readers and harms semantic hierarchy',
          'The CSS file will not load',
          'The browser automatically deletes the <h3> tag',
        ],
        correctIndex: 1,
        explanation: 'Skipping heading levels confuses students using screen readers and degrades document accessibility.',
      },
      {
        id: 3,
        question: 'Inspect the code snippet below. What is the semantic mistake?',
        codeSnippet: `<h1>Welcome to Nakuru Tech Club</h1>\n<h4>Our Weekly Projects</h4>`,
        options: [
          'h1 tags cannot contain text',
          'h4 should be replaced with h2 for sequential structure',
          'Both tags must be inside a <table />',
          'You cannot use headings with tech words',
        ],
        correctIndex: 1,
        explanation: 'Directly jumping from <h1> to <h4> breaks sequential hierarchy; a sub-section of <h1> should use <h2>.',
      },
      {
        id: 4,
        question: 'Which heading tag produces the smallest default font size in standard browser user-agent styles?',
        options: ['<h1>', '<h3>', '<h6>', '<h0>'],
        correctIndex: 2,
        explanation: '<h6> is the lowest level heading and produces the smallest default size among standard heading tags.',
      },
    ],
  },
  {
    id: 'html-paragraphs',
    topic: 'HTML Fundamentals',
    subtopic: 'Paragraphs & Text Formatting',
    title: 'Paragraphs, Text Breaks & Bold Semantics',
    description: 'Test your understanding of <p>, <br>, <strong>, and <em> elements.',
    duration: '5 mins',
    badge: 'Text Formatting Master',
    questions: [
      {
        id: 1,
        question: 'Which element is used to define a standard block of text paragraph?',
        options: ['<para>', '<text>', '<p>', '<paragraph>'],
        correctIndex: 2,
        explanation: 'The <p> tag defines a paragraph element in HTML.',
      },
      {
        id: 2,
        question: 'What is the key semantic difference between <strong> and <b>?',
        options: [
          '<strong> conveys strong importance to screen readers, while <b> is purely visual bolding',
          '<b> is faster for the computer to process',
          '<strong> can only be used on numbers',
          'There is no difference at all',
        ],
        correctIndex: 0,
        explanation: '<strong> has semantic weight signifying high importance, while <b> is purely stylistic without extra semantic meaning.',
      },
      {
        id: 3,
        question: 'When should the <br> tag be used in clean HTML?',
        options: [
          'To add wide spaces between paragraphs',
          'Only for meaningful line breaks like postal addresses or poetry',
          'At the end of every sentence in a paragraph',
          'To change background colors',
        ],
        correctIndex: 1,
        explanation: '<br> represents a line break and should only be used where a line break is genuinely part of the content (e.g. poetry or street addresses), never to create margin spacing.',
      },
      {
        id: 4,
        question: 'Which tag is used to give emphasized stress to text, typically rendered as italics?',
        options: ['<italic>', '<em>', '<i>', '<stress>'],
        correctIndex: 1,
        explanation: '<em> marks text with emphasized stress for screen readers and search engines.',
      },
    ],
  },
  {
    id: 'html-images',
    topic: 'HTML Fundamentals',
    subtopic: 'Images & Media (img, src, alt)',
    title: 'HTML Images, Paths & Accessibility',
    description: 'Understand the <img> element, src attribute, alt descriptions, and dimensions.',
    duration: '6 mins',
    badge: 'Media Accessibility Pro',
    questions: [
      {
        id: 1,
        question: 'Is the <img> tag a paired tag or a void/self-closing element?',
        options: [
          'It requires a closing </img> tag',
          'It is a void element and does not require a closing </img> tag',
          'It can only be written in XML mode',
          'It must always be wrapped in a <script>',
        ],
        correctIndex: 1,
        explanation: 'In HTML5, <img> is a void element that cannot have child content and has no closing </img> tag.',
      },
      {
        id: 2,
        question: 'What is the crucial role of the "alt" attribute on an <img> tag?',
        options: [
          'It sets the picture resolution in megapixels',
          'It provides text description for visually impaired learners and when the image fails to load',
          'It alters the CSS border radius',
          'It encrypts the image file',
        ],
        correctIndex: 1,
        explanation: 'The alt attribute provides alternative text for screen readers and accessibility, and renders if the network fails to load the picture.',
      },
      {
        id: 3,
        question: 'Which attribute defines the URL or file path location of the image file?',
        options: ['href', 'src', 'path', 'url'],
        correctIndex: 1,
        explanation: 'The "src" (source) attribute specifies the path to the image file to be displayed.',
      },
      {
        id: 4,
        question: 'Why should you specify width and height attributes or CSS aspect-ratio on images?',
        options: [
          'To prevent Cumulative Layout Shift (CLS) as the page loads',
          'To change the file format from PNG to JPEG',
          'To make the image load twice as fast',
          'It is required by Kenya Institute of Curriculum Development',
        ],
        correctIndex: 0,
        explanation: 'Providing dimension attributes allows the browser to reserve the required box space before the image bytes finish downloading, preventing jarring layout shifts.',
      },
    ],
  },
  {
    id: 'html-links',
    topic: 'HTML Fundamentals',
    subtopic: 'Hyperlinks & Navigation (a, href)',
    title: 'Anchor Tags & Navigation Architecture',
    description: 'Test your understanding of links, relative paths, and opening tabs.',
    duration: '5 mins',
    badge: 'Navigation Architect',
    questions: [
      {
        id: 1,
        question: 'Which attribute inside an <a> tag specifies the destination URL of the link?',
        options: ['src', 'href', 'target', 'link'],
        correctIndex: 1,
        explanation: 'href (Hypertext Reference) contains the web address or local anchor link.',
      },
      {
        id: 2,
        question: 'What target attribute value opens a web page in a new browser tab or window?',
        options: ['target="_new"', 'target="_blank"', 'target="_tab"', 'target="_top"'],
        correctIndex: 1,
        explanation: 'target="_blank" tells the browser to open the linked document in a new window or tab.',
      },
      {
        id: 3,
        question: 'What does a link starting with href="#curriculum" do?',
        options: [
          'Opens a new website named curriculum.com',
          'Jumps down to an element with id="curriculum" on the current page',
          'Deletes the section',
          'Downloads a curriculum PDF file',
        ],
        correctIndex: 1,
        explanation: 'An anchor link with a hash (#) scrolls down directly to an element with the matching id on the page.',
      },
    ],
  },
];

export const StudentQuizzes: React.FC = () => {
  const [selectedQuizId, setSelectedQuizId] = useState<string>('html-headings');
  const [userAnswers, setUserAnswers] = useState<Record<number, number>>({});
  const [submitted, setSubmitted] = useState<boolean>(false);

  // Performance history log
  const [quizHistory, setQuizHistory] = useState([
    {
      quizTitle: 'HTML Headings & Semantic Hierarchy',
      score: 100,
      total: 4,
      date: '2026-11-08',
      tier: 'Exceeds Expectation',
      badge: 'Headings Specialist',
    },
    {
      quizTitle: 'HTML Images, Paths & Accessibility',
      score: 100,
      total: 4,
      date: '2026-11-06',
      tier: 'Exceeds Expectation',
      badge: 'Media Accessibility Pro',
    },
    {
      quizTitle: 'Paragraphs, Text Breaks & Bold Semantics',
      score: 75,
      total: 4,
      date: '2026-11-03',
      tier: 'Meets Expectation',
      badge: 'Text Formatting Master',
    },
  ]);

  const activeQuiz = QUIZ_BANK.find((q) => q.id === selectedQuizId) || QUIZ_BANK[0];

  const handleSelectOption = (questionId: number, optionIndex: number) => {
    if (submitted) return;
    setUserAnswers((prev) => ({
      ...prev,
      [questionId]: optionIndex,
    }));
  };

  const calculateScore = () => {
    let correct = 0;
    activeQuiz.questions.forEach((q) => {
      if (userAnswers[q.id] === q.correctIndex) {
        correct++;
      }
    });
    return correct;
  };

  const handleSubmitQuiz = (e: React.FormEvent) => {
    e.preventDefault();
    if (Object.keys(userAnswers).length < activeQuiz.questions.length) {
      alert('Please answer all questions before submitting your assessment.');
      return;
    }
    setSubmitted(true);

    const scoreCount = calculateScore();
    const pct = Math.round((scoreCount / activeQuiz.questions.length) * 100);
    const tier =
      pct >= 90
        ? 'Exceeds Expectation'
        : pct >= 70
        ? 'Meets Expectation'
        : 'Approaching Expectation';

    // Add to history
    setQuizHistory((prev) => [
      {
        quizTitle: activeQuiz.title,
        score: pct,
        total: activeQuiz.questions.length,
        date: new Date().toISOString().split('T')[0],
        tier,
        badge: activeQuiz.badge,
      },
      ...prev,
    ]);
  };

  const handleRetake = () => {
    setUserAnswers({});
    setSubmitted(false);
  };

  const scoreCount = calculateScore();
  const percentage = Math.round((scoreCount / activeQuiz.questions.length) * 100);

  // Overall metrics calculation
  const totalCompleted = quizHistory.length;
  const avgScore = Math.round(
    quizHistory.reduce((acc, curr) => acc + curr.score, 0) / (quizHistory.length || 1)
  );

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <PageHeader
        title="Curriculum Topic & Subtopic Quizzes"
        description="Verify your mastery of specific coding topics immediately after each classroom lesson. Track your performance and badge accomplishments."
      />

      {/* Top Mastery Performance Summary Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <div className="p-5 rounded-2xl bg-white border border-slate-200/90 shadow-xs flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center border border-emerald-100 shrink-0">
            <Award className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">Average Score</span>
            <span className="text-2xl font-black text-slate-900 leading-tight">{avgScore}%</span>
            <span className="text-[10px] text-emerald-700 font-bold block">CBC Tier: Exceeding</span>
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-slate-200/90 shadow-xs flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-xl bg-blue-50 text-blue-700 flex items-center justify-center border border-blue-100 shrink-0">
            <BookOpen className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">Quizzes Taken</span>
            <span className="text-2xl font-black text-slate-900 leading-tight">{totalCompleted}</span>
            <span className="text-[10px] text-blue-700 font-bold block">All Subtopics Logged</span>
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-slate-200/90 shadow-xs flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center border border-amber-100 shrink-0">
            <Flame className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">Quiz Streak</span>
            <span className="text-2xl font-black text-slate-900 leading-tight">4 Consecutive</span>
            <span className="text-[10px] text-amber-700 font-bold block">100% On-Time</span>
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-slate-200/90 shadow-xs flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-xl bg-purple-50 text-purple-700 flex items-center justify-center border border-purple-100 shrink-0">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">Badges Earned</span>
            <span className="text-2xl font-black text-slate-900 leading-tight">3 Badges</span>
            <span className="text-[10px] text-purple-700 font-bold block">Verified by Tutor</span>
          </div>
        </div>
      </div>

      {/* Main Layout: Left Subtopic Picker, Center/Right Quiz Panel */}
      <div className="grid lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Subtopic Quiz Selector */}
        <div className="lg:col-span-4 space-y-3">
          <div className="p-4 bg-white rounded-2xl border border-slate-200/90 shadow-xs">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">
              HTML5 Curriculum Quizzes
            </h3>
            <div className="space-y-2">
              {QUIZ_BANK.map((q) => {
                const isSelected = q.id === selectedQuizId;
                return (
                  <button
                    key={q.id}
                    type="button"
                    onClick={() => {
                      setSelectedQuizId(q.id);
                      setUserAnswers({});
                      setSubmitted(false);
                    }}
                    className={`w-full text-left p-3 rounded-xl border transition cursor-pointer flex flex-col gap-1 ${
                      isSelected
                        ? 'border-emerald-600 bg-emerald-50/80 shadow-xs'
                        : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className={`text-[10px] font-bold uppercase tracking-wider ${isSelected ? 'text-emerald-800' : 'text-slate-400'}`}>
                        {q.subtopic}
                      </span>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-white border border-slate-200 text-slate-600">
                        {q.duration}
                      </span>
                    </div>
                    <span className={`text-xs font-bold ${isSelected ? 'text-emerald-950 font-black' : 'text-slate-800'}`}>
                      {q.title}
                    </span>
                    <span className="text-[11px] text-slate-500 line-clamp-1">{q.description}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Performance Review History Card */}
          <div className="p-5 bg-white rounded-2xl border border-slate-200/90 shadow-xs space-y-3">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2">
              <h3 className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                <BarChart3 className="w-4 h-4 text-emerald-600" />
                <span>My Quiz Attempts & Scores</span>
              </h3>
              <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded">
                Verified
              </span>
            </div>

            <div className="space-y-2.5">
              {quizHistory.slice(0, 4).map((item, idx) => (
                <div key={idx} className="p-2.5 rounded-xl bg-slate-50 border border-slate-200/70 text-xs">
                  <div className="flex items-center justify-between font-bold text-slate-900">
                    <span className="truncate pr-2">{item.quizTitle}</span>
                    <span className="text-emerald-700 shrink-0">{item.score}%</span>
                  </div>
                  <div className="flex items-center justify-between mt-1 text-[11px] text-slate-500">
                    <span>{item.date}</span>
                    <span className="text-emerald-800 font-semibold">{item.tier}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: Active Interactive Quiz Card */}
        <div className="lg:col-span-8 bg-white rounded-2xl border border-slate-200/90 shadow-sm p-6 sm:p-7 space-y-6">
          <div className="border-b border-slate-100 pb-4">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
              <span className="px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 text-[11px] font-bold border border-emerald-200">
                {activeQuiz.topic} • {activeQuiz.subtopic}
              </span>
              <span className="text-xs font-semibold text-slate-500">
                {activeQuiz.questions.length} Comprehensive Questions
              </span>
            </div>
            <h2 className="text-xl font-black text-slate-900">{activeQuiz.title}</h2>
            <p className="text-xs text-slate-500 mt-1">{activeQuiz.description}</p>
          </div>

          {/* Submission Result Banner */}
          {submitted && (
            <div
              className={`p-5 rounded-2xl border ${
                percentage >= 80
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                  : 'bg-amber-50 border-amber-200 text-amber-900'
              } space-y-3`}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                  <span className="font-bold text-sm">Assessment Completed!</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-2xl font-black">{percentage}%</span>
                  <span className="text-xs font-semibold">({scoreCount} / {activeQuiz.questions.length} Correct)</span>
                </div>
              </div>
              <p className="text-xs leading-relaxed">
                {percentage >= 80
                  ? 'Outstanding performance! You demonstrated clear competency in semantic elements and code structure.'
                  : 'Good attempt! Review the detailed answer explanations below to strengthen your grasp of the topic.'}
              </p>
              <div className="flex items-center justify-between pt-2 border-t border-emerald-200/70 text-xs">
                <span className="font-semibold">Awarded Badge: <strong>{activeQuiz.badge}</strong></span>
                <button
                  type="button"
                  onClick={handleRetake}
                  className="px-3 py-1.5 rounded-lg bg-white border border-slate-300 font-bold text-slate-700 hover:bg-slate-50 transition cursor-pointer flex items-center gap-1.5 shadow-2xs"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Retake Quiz</span>
                </button>
              </div>
            </div>
          )}

          {/* Questions List */}
          <form onSubmit={handleSubmitQuiz} className="space-y-6">
            {activeQuiz.questions.map((q, idx) => {
              const selectedAnswer = userAnswers[q.id];
              const isCorrect = submitted && selectedAnswer === q.correctIndex;
              const isIncorrect = submitted && selectedAnswer !== q.correctIndex;

              return (
                <div
                  key={q.id}
                  className={`p-5 rounded-2xl border transition-colors ${
                    isCorrect
                      ? 'border-emerald-300 bg-emerald-50/40'
                      : isIncorrect
                      ? 'border-rose-300 bg-rose-50/40'
                      : 'border-slate-200/80 bg-slate-50/60'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3 mb-2.5">
                    <span className="font-bold text-xs text-slate-900">
                      Question {idx + 1}. {q.question}
                    </span>
                    {submitted && (
                      <span className="shrink-0">
                        {isCorrect ? (
                          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded">
                            <Check className="w-3 h-3" /> Correct
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-rose-700 bg-rose-100 px-2 py-0.5 rounded">
                            <XCircle className="w-3 h-3" /> Incorrect
                          </span>
                        )}
                      </span>
                    )}
                  </div>

                  {/* Code Snippet if present */}
                  {q.codeSnippet && (
                    <div className="p-3 my-2.5 rounded-xl bg-slate-900 text-emerald-400 font-mono text-xs overflow-x-auto">
                      <pre>{q.codeSnippet}</pre>
                    </div>
                  )}

                  {/* Multiple Choice Options */}
                  <div className="space-y-2 mt-3">
                    {q.options.map((opt, optIdx) => {
                      const isOptionSelected = selectedAnswer === optIdx;
                      const isOptionCorrect = submitted && optIdx === q.correctIndex;

                      return (
                        <div
                          key={optIdx}
                          onClick={() => handleSelectOption(q.id, optIdx)}
                          className={`p-3 rounded-xl border text-xs flex items-center gap-3 transition cursor-pointer ${
                            isOptionCorrect
                              ? 'border-emerald-500 bg-emerald-100/70 text-emerald-950 font-bold'
                              : isOptionSelected
                              ? submitted
                                ? 'border-rose-500 bg-rose-100/70 text-rose-950'
                                : 'border-emerald-600 bg-emerald-50 text-emerald-950 font-semibold ring-1 ring-emerald-500/30'
                              : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                          }`}
                        >
                          <div
                            className={`w-5 h-5 rounded-full border flex items-center justify-center shrink-0 text-[10px] font-bold ${
                              isOptionSelected
                                ? 'border-emerald-600 bg-emerald-600 text-white'
                                : 'border-slate-300 text-slate-500'
                            }`}
                          >
                            {String.fromCharCode(65 + optIdx)}
                          </div>
                          <span>{opt}</span>
                        </div>
                      );
                    })}
                  </div>

                  {/* Explanation after submission */}
                  {submitted && (
                    <div className="mt-3 p-3 rounded-xl bg-white border border-slate-200 text-xs text-slate-600 leading-relaxed">
                      <strong className="text-slate-900 block mb-0.5">Answer Explanation:</strong>
                      {q.explanation}
                    </div>
                  )}
                </div>
              );
            })}

            {!submitted && (
              <div className="pt-2 flex justify-end">
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs tracking-wide shadow-xs hover:shadow-emerald-600/25 transition flex items-center gap-2 cursor-pointer"
                >
                  <span>Submit Quiz for Grading</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </form>
        </div>
      </div>
    </div>
  );
};
