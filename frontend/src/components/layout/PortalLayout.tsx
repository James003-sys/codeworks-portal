import { useAuth } from '../../context/AuthContext';
import React, { useState } from 'react';
import { Outlet, NavLink, useNavigate, Link } from 'react-router-dom';
import {
  Menu, LayoutDashboard, Calendar,
  School, Users, FolderGit2, BarChart3, LogOut, Terminal, ChevronDown,
  Award
} from 'lucide-react';

export const PortalLayout: React.FC = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const navigate = useNavigate();
  const { logout, user } = useAuth();

  const handleLogout = () => {
    logout();
    localStorage.removeItem('token');
    localStorage.removeItem('auth_user');
    localStorage.removeItem('current_role');
    localStorage.removeItem('cw_current_role');
    navigate('/');
  };

  const navItems = [
    { label: 'Dashboard', icon: LayoutDashboard, path: '/portal/dashboard' },
    { label: 'Account Settings', icon: Users, path: '/portal/settings' },
    { label: 'Timetable', icon: Calendar, path: '/portal/timetable' },
    { label: 'Schools', icon: School, path: '/portal/schools' },
    { label: 'Students', icon: Users, path: '/portal/students' },
    { label: 'Performance', icon: BarChart3, path: '/portal/performance' },
    { label: 'Projects', icon: FolderGit2, path: '/portal/projects' },
    { label: 'Topic Quizzes', icon: FolderGit2, path: '/portal/quizzes' },
    { label: 'Faculty Ratings', icon: Award, path: '/portal/ratings' },
    { label: 'Attendance & Reports', icon: BarChart3, path: '/portal/reports' },
  ];

  return (
    <div className="h-dvh overflow-hidden bg-[#F8FAFC] text-slate-800 flex flex-col font-sans antialiased">
      {/* ─── Clean Professional White Topbar ────────────────────────── */}
      <header className="shrink-0 relative z-30 h-16 bg-white border-b border-slate-200/80 flex items-center justify-between px-4 sm:px-6 shadow-sm">
        <div className="flex items-center gap-4">
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="p-2 rounded-lg text-slate-500 hover:text-slate-800 hover:bg-slate-100 transition md:hidden"
            aria-label="Toggle Navigation"
          >
            <Menu className="w-5 h-5" />
          </button>

          <Link to="/portal/dashboard" className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-slate-900 flex items-center justify-center text-white font-bold text-sm shadow-sm">
              <Terminal className="w-4 h-4 text-emerald-400" />
            </div>
            <span className="font-black text-lg tracking-tight text-slate-900 hidden sm:inline">
              CODE<span className="text-emerald-600">WORKS</span>
            </span>
            <span className="hidden md:inline-block text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 border border-slate-200">
              Tutor Portal
            </span>
          </Link>
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          {/* User Profile Pill with Interactive Dropdown */}
          <div className="relative">
            <button
              onClick={() => setIsProfileOpen(!isProfileOpen)}
              className="flex items-center gap-2.5 p-1 rounded-lg hover:bg-slate-50 border border-transparent hover:border-slate-200 transition"
              aria-label="User profile menu"
            >
              <div className="w-8 h-8 rounded-full bg-slate-900 text-white flex items-center justify-center text-xs font-bold ring-2 ring-slate-100">
                {user?.name?.split(' ').map(n => n[0]).join('').slice(0,2)}
              </div>
              <div className="hidden sm:block text-left">
                <span className="text-xs font-bold text-slate-800 block leading-tight">
                  {user?.name}
                </span>
                <span className="text-[10px] text-slate-500 block leading-tight">
                  Tutor
                </span>
              </div>
              <ChevronDown className="w-3.5 h-3.5 text-slate-400 hidden sm:block" />
            </button>

            {isProfileOpen && (
              <>
                <div
                  className="fixed inset-0 z-30"
                  onClick={() => setIsProfileOpen(false)}
                  aria-hidden="true"
                />
                <div className="absolute right-0 top-12 z-40 w-60 rounded-xl border border-slate-200 bg-white p-1.5 shadow-lg animate-in fade-in zoom-in-95 duration-100">
                  <div className="px-3 py-2 border-b border-slate-100">
                    <p className="text-xs font-bold text-slate-900">{user?.name}</p>
                    <p className="text-[11px] text-slate-500 truncate">{user?.email || 'No email provided'}</p>
                    <span className="inline-block mt-1 text-[10px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-100">
                      Tutor Role Active
                    </span>
                  </div>

                  <div className="border-t border-slate-100 pt-1">
                    <button
                      onClick={() => {
                        setIsProfileOpen(false);
                        handleLogout();
                      }}
                      className="w-full flex items-center gap-2 px-3 py-2 text-xs font-bold text-red-600 hover:bg-red-50 rounded-md transition"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      <span>Logout</span>
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </header>

      <div className="flex flex-1 min-h-0 relative overflow-hidden">
        {/* ─── Clean Professional Sidebar ────────────────────────────── */}
        <aside
          className={`fixed inset-y-0 left-0 top-16 z-20 w-64 bg-white border-r border-slate-200/80 flex flex-col justify-between transition-transform duration-200 ease-in-out md:translate-x-0 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'
            }`}
        >
          {/* Navigation Links */}
          <div className="flex-1 min-h-0 p-3.5 space-y-1 overflow-y-auto">
            <div className="text-[10px] font-bold tracking-wider uppercase text-slate-400 px-3 py-2">
              Instruction Modules
            </div>

            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  onClick={() => setSidebarOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-bold transition ${isActive
                      ? 'bg-emerald-600 text-white shadow-xs'
                      : 'text-slate-600 hover:text-emerald-900 hover:bg-emerald-50/60'
                    }`
                  }
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </NavLink>
              );
            })}
          </div>

          {/* User Profile Footer with prominent Logout button */}
          <div className="shrink-0 p-3.5 border-t border-slate-200/80 bg-slate-50/50">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 rounded-full bg-slate-900 text-white flex items-center justify-center font-bold text-xs shrink-0">
                {user?.name?.trim().split(/\s+/).map(n=>n[0]).join('').slice(0,2).toUpperCase()}
              </div>
              <div className="min-w-0 flex-1">
                <div className="text-xs font-bold text-slate-800 truncate">{user?.name}</div>
                <div className="text-[10px] text-slate-500 truncate">{user?.email || 'No email provided'}</div>
              </div>
            </div>
            <button
              onClick={handleLogout}
              className="w-full mt-2.5 flex items-center justify-center gap-2 px-3 py-1.5 rounded-lg text-xs font-bold text-red-600 hover:text-red-700 bg-red-50 hover:bg-red-100 border border-red-200 transition"
              title="Sign out of Tutor Portal"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Log Out</span>
            </button>
          </div>
        </aside>

        {/* Mobile Backdrop */}
        {sidebarOpen && (
          <div
            className="fixed inset-0 bg-slate-900/30 backdrop-blur-xs z-10 md:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        )}

        {/* ─── Main Content Canvas ───────────────────────────────────── */}
        <main className="flex-1 min-w-0 min-h-0 md:ml-64 p-4 sm:p-6 lg:p-8 overflow-y-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
};
