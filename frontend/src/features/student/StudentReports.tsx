import React, { useState } from 'react';
import { PageHeader } from '../../components/ui/PageHeader';
import {
  FileText,
  Printer,
  Download,
  Award,
  CheckCircle2,
  Calendar,
  Building2,
  GraduationCap,
  Sparkles,
  ShieldCheck,
  User,
  Clock,
  ArrowRight,
} from 'lucide-react';

export const StudentReports: React.FC = () => {
  const [selectedTerm, setSelectedTerm] = useState<'term1' | 'term2'>('term1');

  const reportData = {
    studentName: 'Melissa Mwaura',
    admissionNo: 'MHS-2026-088',
    schoolName: 'Moi High School Kabarak',
    stream: 'Grade 8 Sun (CBC STEM Track)',
    course: 'Web Engineering & Computational Thinking',
    instructor: 'Dennis Kiprono (Lead Web Tutor)',
    issueDate: 'November 10, 2026',
    overallGrade: '94.2%',
    cbcTier: 'Exceeds Expectation',
    attendance: '98% (24 / 24 Lab Sessions)',
    homeProjectsCompletion: '100% (3 of 3 Completed)',
    quizAverage: '95.0%',
    competencyStrands: [
      {
        strand: 'HTML5 Semantic Web Architecture',
        kicdCode: 'KICD-CS-08.1',
        score: 96,
        tier: 'Exceeds Expectation',
        notes: 'Mastered semantic landmarks, heading hierarchy (h1-h6), and accessible image descriptors.',
      },
      {
        strand: 'CSS Modern Flexbox & Page Styling',
        kicdCode: 'KICD-CS-08.2',
        score: 92,
        tier: 'Exceeds Expectation',
        notes: 'Demonstrates strong understanding of flex containers, responsive alignments, and modern badges.',
      },
      {
        strand: 'Algorithmic Logic & Event Handling',
        kicdCode: 'KICD-CS-08.3',
        score: 94,
        tier: 'Exceeds Expectation',
        notes: 'Constructs working interactive counters, DOM triggers, and function event listeners.',
      },
      {
        strand: 'Code Formatting, Cleanliness & Ethics',
        kicdCode: 'KICD-CS-08.4',
        score: 95,
        tier: 'Exceeds Expectation',
        notes: 'Produces cleanly indented, well-commented source code adhering to industry standards.',
      },
    ],
    tutorObservations:
      'Melissa is an exemplary computer science learner. She completes classroom challenges promptly and actively assists peers in troubleshooting syntax bugs. Her independent home projects reflect outstanding creativity and rigor.',
  };

  const handlePrint = () => {
    window.print();
  };

  const handleDownloadCSV = () => {
    const csv = `Student Name,Admission No,School,Grade,Term,Overall Score,CBC Tier,Attendance,Quiz Average
${reportData.studentName},${reportData.admissionNo},${reportData.schoolName},${reportData.stream},${selectedTerm.toUpperCase()},${reportData.overallGrade},${reportData.cbcTier},${reportData.attendance},${reportData.quizAverage}

Strand Name,KICD Code,Score,Tier,Observations
${reportData.competencyStrands
  .map((s) => `"${s.strand}","${s.kicdCode}",${s.score}%,"${s.tier}","${s.notes}"`)
  .join('\n')}
`;
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Codeworks_Report_${reportData.studentName.replace(' ', '_')}_2026.csv`;
    link.click();
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto print:max-w-none print:m-0 print:p-0">
      {/* Screen-only Page Header */}
      <div className="print:hidden">
        <PageHeader
          title="Student Competency & Academic Reports"
          description="Official evaluation transcript aligned with the Kenya Institute of Curriculum Development (KICD) Competency-Based Curriculum."
          actions={
            <div className="flex items-center gap-2">
              <select
                value={selectedTerm}
                onChange={(e) => setSelectedTerm(e.target.value as any)}
                className="text-xs font-bold px-3 py-2 rounded-xl border border-slate-200 bg-white text-slate-800 focus:outline-none focus:border-emerald-600 shadow-2xs"
              >
                <option value="term1">Term 1 Assessment Report</option>
                <option value="term2">Term 2 Progress Report</option>
              </select>

              <button
                type="button"
                onClick={handleDownloadCSV}
                className="px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-bold text-xs flex items-center gap-1.5 transition cursor-pointer shadow-2xs"
              >
                <Download className="w-3.5 h-3.5 text-slate-500" />
                <span>Export CSV</span>
              </button>

              <button
                type="button"
                onClick={handlePrint}
                className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center gap-1.5 transition cursor-pointer shadow-xs"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Print Official Report</span>
              </button>
            </div>
          }
        />
      </div>

      {/* Official Printable Report Card Document */}
      <div className="bg-white rounded-2xl border border-slate-200/90 shadow-sm p-8 sm:p-10 space-y-8 print:border-none print:shadow-none print:p-0">
        {/* Document Institutional Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b-2 border-emerald-600 pb-6">
          <div className="flex items-center gap-3.5">
            <div className="w-14 h-14 rounded-2xl bg-slate-900 flex items-center justify-center text-white font-bold shadow-md">
              <span className="text-xl font-black text-emerald-400">&gt;_</span>
            </div>
            <div>
              <h1 className="text-xl font-black tracking-tight text-slate-900 leading-tight">
                CODE<span className="text-emerald-600">WORKS</span> ACADEMY KENYA
              </h1>
              <p className="text-xs font-bold text-slate-500 tracking-wide uppercase">
                Regional Coding Hub • Nakuru & Central Counties
              </p>
              <span className="inline-block text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200 mt-1">
                KICD CBC STEM Strand Accreditation No. KEN-EDU-2026
              </span>
            </div>
          </div>

          <div className="text-left sm:text-right text-xs text-slate-600">
            <span className="block font-bold text-slate-900 text-sm">OFFICIAL LEARNER TRANSCRIPT</span>
            <span className="block text-slate-500 mt-0.5">Academic Cycle: 2026 / Term 1</span>
            <span className="block text-slate-500">Issued On: {reportData.issueDate}</span>
          </div>
        </div>

        {/* Student Biodata Summary Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-5 rounded-2xl bg-slate-50 border border-slate-200/80 text-xs">
          <div>
            <span className="text-[10px] font-bold uppercase text-slate-400 block">Learner Full Name</span>
            <span className="font-black text-slate-900 text-sm">{reportData.studentName}</span>
          </div>
          <div>
            <span className="text-[10px] font-bold uppercase text-slate-400 block">Admission / ID</span>
            <span className="font-bold text-slate-800">{reportData.admissionNo}</span>
          </div>
          <div>
            <span className="text-[10px] font-bold uppercase text-slate-400 block">Partner School</span>
            <span className="font-bold text-slate-800">{reportData.schoolName}</span>
          </div>
          <div>
            <span className="text-[10px] font-bold uppercase text-slate-400 block">Class Stream</span>
            <span className="font-bold text-slate-800">{reportData.stream}</span>
          </div>
        </div>

        {/* Executive Marks Overview Bar */}
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
          <div className="p-4 rounded-xl bg-emerald-50/70 border border-emerald-200 text-emerald-950">
            <span className="text-[10px] font-bold uppercase text-emerald-700 block tracking-wider">Overall Average</span>
            <span className="text-2xl font-black">{reportData.overallGrade}</span>
            <span className="block text-[11px] font-semibold text-emerald-800 mt-0.5">{reportData.cbcTier}</span>
          </div>

          <div className="p-4 rounded-xl bg-white border border-slate-200 text-slate-800">
            <span className="text-[10px] font-bold uppercase text-slate-400 block tracking-wider">Lab Attendance</span>
            <span className="text-2xl font-black text-slate-900">98%</span>
            <span className="block text-[11px] font-medium text-slate-500 mt-0.5">24 Sessions Logged</span>
          </div>

          <div className="p-4 rounded-xl bg-white border border-slate-200 text-slate-800">
            <span className="text-[10px] font-bold uppercase text-slate-400 block tracking-wider">Topic Quizzes</span>
            <span className="text-2xl font-black text-slate-900">95.0%</span>
            <span className="block text-[11px] font-medium text-slate-500 mt-0.5">8 Quizzes Completed</span>
          </div>

          <div className="p-4 rounded-xl bg-white border border-slate-200 text-slate-800">
            <span className="text-[10px] font-bold uppercase text-slate-400 block tracking-wider">Home Projects</span>
            <span className="text-2xl font-black text-slate-900">100%</span>
            <span className="block text-[11px] font-medium text-slate-500 mt-0.5">3 of 3 Submitted</span>
          </div>
        </div>

        {/* CBC Curriculum Strands Assessment Table */}
        <div className="space-y-3">
          <div className="flex items-center justify-between border-b border-slate-200 pb-2">
            <h3 className="font-bold text-sm text-slate-900 uppercase tracking-wider">
              Competency-Based Assessment Breakdown
            </h3>
            <span className="text-xs text-slate-500 font-medium">Rubric Scale: 0 to 100%</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/70 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                  <th className="py-2.5 px-3">Curriculum Strand</th>
                  <th className="py-2.5 px-3">KICD Reference</th>
                  <th className="py-2.5 px-3">Score</th>
                  <th className="py-2.5 px-3">Performance Tier</th>
                  <th className="py-2.5 px-3">Observational Remarks</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {reportData.competencyStrands.map((strand, idx) => (
                  <tr key={idx} className="hover:bg-slate-50/60 transition-colors">
                    <td className="py-3 px-3 font-bold text-slate-900">{strand.strand}</td>
                    <td className="py-3 px-3 font-mono text-[11px] text-slate-500">{strand.kicdCode}</td>
                    <td className="py-3 px-3 font-bold text-emerald-700">{strand.score}%</td>
                    <td className="py-3 px-3">
                      <span className="inline-block px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-50 text-emerald-800 border border-emerald-200">
                        {strand.tier}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-slate-600 leading-snug">{strand.notes}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Instructor Narrative Observations */}
        <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200/90 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-900 uppercase tracking-wider">
              Lead Instructor Remarks & Faculty Recommendation:
            </span>
            <span className="text-xs text-slate-500 font-semibold">{reportData.instructor}</span>
          </div>
          <p className="text-xs text-slate-700 leading-relaxed italic">
            "{reportData.tutorObservations}"
          </p>
        </div>

        {/* Verification & Signatures Footer */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-6 pt-6 border-t border-slate-200 text-xs">
          <div>
            <span className="text-[10px] font-bold uppercase text-slate-400 block mb-1">
              Class Instructor Signature
            </span>
            <div className="h-10 border-b border-slate-400 flex items-end pb-1 font-serif text-slate-700 italic">
              Dennis Kiprono
            </div>
            <span className="text-[10px] text-slate-500 mt-1 block">Verified on Nov 10, 2026</span>
          </div>

          <div>
            <span className="text-[10px] font-bold uppercase text-slate-400 block mb-1">
              School Head of STEM
            </span>
            <div className="h-10 border-b border-slate-400 flex items-end pb-1 font-serif text-slate-700 italic">
              Dr. Faith Muthoni
            </div>
            <span className="text-[10px] text-slate-500 mt-1 block">Moi High School Kabarak</span>
          </div>

          <div className="col-span-2 sm:col-span-1 flex flex-col justify-end items-start sm:items-end">
            <div className="flex items-center gap-1.5 text-emerald-700 font-bold text-xs bg-emerald-50 px-3 py-1.5 rounded-lg border border-emerald-200">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              <span>Official KICD Verified Stamp</span>
            </div>
            <span className="text-[10px] text-slate-400 mt-1">Doc Hash: CW-KE-9428-RPT</span>
          </div>
        </div>
      </div>
    </div>
  );
};
