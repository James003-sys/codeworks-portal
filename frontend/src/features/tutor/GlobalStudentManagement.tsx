import React, { useState } from 'react';
import { Search, RotateCcw, ChevronLeft, ChevronRight } from 'lucide-react';

interface StudentDirectoryItem {
  id: number;
  name: string;
  gender: 'MALE' | 'FEMALE';
  username: string;
  school: string;
  className: string;
  performanceRating: 'Exceeds' | 'Meets' | 'Approaching' | 'Below' | 'No Quiz';
  lastSeen: string;
  parentStatus: string;
}

export const GlobalStudentManagement: React.FC = () => {
  const [search, setSearch] = useState('');
  const [selectedSchool, setSelectedSchool] = useState('All');
  const [selectedClass, setSelectedClass] = useState('All');
  const [selectedRating, setSelectedRating] = useState('All');
  const [selectedParentStatus, setSelectedParentStatus] = useState('All');
  const [sortBy, setSortBy] = useState('Name');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 6;

  const rawStudents: StudentDirectoryItem[] = [
    { id: 101, name: 'Melissa Mwaura', gender: 'FEMALE', username: 'MHS-Melissa', school: 'Moi High School Kabarak', className: 'Grade 8 Sun', performanceRating: 'Exceeds', lastSeen: 'Today, 10:45 AM', parentStatus: 'Active' },
    { id: 1, name: 'Kevin Ochieng', gender: 'MALE', username: 'MHS-Kevin', school: 'Moi High School Kabarak', className: 'Grade 9 - Innovators', performanceRating: 'Exceeds', lastSeen: 'Today, 10:15 AM', parentStatus: 'Active' },
    { id: 2, name: 'Grace Wambui', gender: 'FEMALE', username: 'MHS-Grace', school: 'Moi High School Kabarak', className: 'Grade 9 - Innovators', performanceRating: 'Exceeds', lastSeen: 'Today, 09:30 AM', parentStatus: 'Active' },
    { id: 3, name: 'Brian Kipchoge', gender: 'MALE', username: 'NHS-Brian', school: 'Nakuru High School', className: 'Grade 10 - Tech Titans', performanceRating: 'Meets', lastSeen: 'Yesterday', parentStatus: 'Active' },
    { id: 4, name: 'Mercy Akinyi', gender: 'FEMALE', username: 'MHS-Mercy', school: 'Moi High School Kabarak', className: 'Grade 9 - Innovators', performanceRating: 'Approaching', lastSeen: '2 days ago', parentStatus: 'Invited' },
    { id: 5, name: 'Samuel Rotich', gender: 'MALE', username: 'MHS-Samuel', school: 'Moi High School Kabarak', className: 'Grade 10 - Tech Titans', performanceRating: 'Below', lastSeen: '3 days ago', parentStatus: 'Active' },
    { id: 6, name: 'Joy Nduta', gender: 'FEMALE', username: 'MNG-Joy', school: 'Menengai High School', className: 'Grade 8 - Web Explorers', performanceRating: 'No Quiz', lastSeen: '1 week ago', parentStatus: 'Inactive' },
    { id: 7, name: 'Ian Kimani', gender: 'MALE', username: 'GIS-Ian', school: 'Greensteds International School', className: 'Grade 8 - Robotic Minds', performanceRating: 'Exceeds', lastSeen: 'Today, 11:00 AM', parentStatus: 'Active' },
    { id: 8, name: 'Diana Cherop', gender: 'FEMALE', username: 'GIS-Diana', school: 'Greensteds International School', className: 'Grade 7 - Junior Scratch', performanceRating: 'Meets', lastSeen: 'Yesterday', parentStatus: 'Active' },
  ];

  const filtered = rawStudents.filter((st) => {
    const matchesSearch =
      st.name.toLowerCase().includes(search.toLowerCase()) ||
      st.username.toLowerCase().includes(search.toLowerCase());
    const matchesSchool = selectedSchool === 'All' || st.school === selectedSchool;
    const matchesClass = selectedClass === 'All' || st.className === selectedClass;
    const matchesRating = selectedRating === 'All' || st.performanceRating === selectedRating;
    const matchesParent = selectedParentStatus === 'All' || st.parentStatus === selectedParentStatus;
    return matchesSearch && matchesSchool && matchesClass && matchesRating && matchesParent;
  });

  const totalPages = Math.ceil(filtered.length / itemsPerPage);
  const paginated = filtered.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  const resetFilters = () => {
    setSearch('');
    setSelectedSchool('All');
    setSelectedClass('All');
    setSelectedRating('All');
    setSelectedParentStatus('All');
    setSortBy('Name');
    setCurrentPage(1);
  };

  const ratingBadges = {
    Exceeds: 'bg-blue-50 text-blue-700 border border-blue-200',
    Meets: 'bg-emerald-50 text-emerald-700 border border-emerald-200',
    Approaching: 'bg-amber-50 text-amber-700 border border-amber-200',
    Below: 'bg-red-50 text-red-700 border border-red-200',
    'No Quiz': 'bg-slate-100 text-slate-600 border border-slate-200',
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">Global Student Directory</h1>
          <p className="text-xs text-slate-500 mt-1">
            Search, filter, and review learners across all assigned partner schools.
          </p>
        </div>
        <button
          onClick={resetFilters}
          className="px-3.5 py-2 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-slate-600 font-semibold text-xs flex items-center gap-2 self-start sm:self-auto shadow-xs"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Reset Filters</span>
        </button>
      </div>

      {/* ─── Clean Filter Bar ───────────────────────────────────────── */}
      <div className="grid grid-cols-2 md:grid-cols-6 gap-3 p-4 rounded-2xl bg-white border border-slate-200 shadow-xs">
        <div className="col-span-2 md:col-span-1 relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search student or username..."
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
            <option value="Menengai High School">Menengai High</option>
            <option value="Greensteds International School">Greensteds</option>
          </select>
        </div>

        <div>
          <select
            value={selectedClass}
            onChange={(e) => setSelectedClass(e.target.value)}
            className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-700 focus:outline-none focus:border-slate-800"
          >
            <option value="All">All Classes</option>
            <option value="Grade 8 Sun">Grade 8 Sun</option>
            <option value="Grade 9 - Innovators">Grade 9 - Innovators</option>
            <option value="Grade 10 - Tech Titans">Grade 10 - Tech Titans</option>
            <option value="Grade 8 - Robotic Minds">Grade 8 - Robotic Minds</option>
            <option value="Grade 8 - Web Explorers">Grade 8 - Web Explorers</option>
          </select>
        </div>

        <div>
          <select
            value={selectedRating}
            onChange={(e) => setSelectedRating(e.target.value)}
            className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-700 focus:outline-none focus:border-slate-800"
          >
            <option value="All">All Ratings</option>
            <option value="Exceeds">Exceeds Expectation</option>
            <option value="Meets">Meets Expectation</option>
            <option value="Approaching">Approaching Expectation</option>
            <option value="Below">Below Expectation</option>
            <option value="No Quiz">No Quiz Attempt Yet</option>
          </select>
        </div>

        <div>
          <select
            value={selectedParentStatus}
            onChange={(e) => setSelectedParentStatus(e.target.value)}
            className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-700 focus:outline-none focus:border-slate-800"
          >
            <option value="All">Parent Status</option>
            <option value="Active">Active Parent</option>
            <option value="Invited">Invited</option>
            <option value="Inactive">Inactive</option>
          </select>
        </div>

        <div>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-700 focus:outline-none focus:border-slate-800"
          >
            <option value="Name">Sort: Name (A-Z)</option>
            <option value="LastSeen">Sort: Recent Activity</option>
            <option value="Rating">Sort: Performance</option>
          </select>
        </div>
      </div>

      {/* ─── Paginated Student Table ────────────────────────────────── */}
      <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/75 text-slate-500 font-bold uppercase tracking-wider">
                <th className="p-4">#</th>
                <th className="p-4">NAME</th>
                <th className="p-4">GENDER</th>
                <th className="p-4">USERNAME</th>
                <th className="p-4">SCHOOL</th>
                <th className="p-4">CLASS</th>
                <th className="p-4">PERFORMANCE RATING</th>
                <th className="p-4">LAST SEEN</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {paginated.length > 0 ? (
                paginated.map((st) => (
                  <tr key={st.id} className="hover:bg-slate-50/60 transition">
                    <td className="p-4 text-slate-400 font-mono">{st.id}</td>
                    <td className="p-4 font-bold text-slate-900">{st.name}</td>
                    <td className="p-4 text-slate-500">{st.gender}</td>
                    <td className="p-4 font-mono font-medium text-slate-800">{st.username}</td>
                    <td className="p-4 text-slate-700 font-medium">{st.school}</td>
                    <td className="p-4 text-slate-500">{st.className}</td>
                    <td className="p-4">
                      <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${ratingBadges[st.performanceRating]}`}>
                        {st.performanceRating}
                      </span>
                    </td>
                    <td className="p-4 text-slate-500">{st.lastSeen}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={8} className="p-8 text-center text-slate-400">
                    No students found matching your filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination controls */}
        <div className="p-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
          <span>
            Showing <strong className="text-slate-900">{paginated.length}</strong> of{' '}
            <strong className="text-slate-900">{filtered.length}</strong> students
          </span>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              className="p-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 disabled:opacity-40"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="font-bold text-slate-800">
              Page {currentPage} of {totalPages || 1}
            </span>
            <button
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              disabled={currentPage >= totalPages}
              className="p-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 disabled:opacity-40"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
