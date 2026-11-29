import React from 'react';
import { ShieldCheck, FileText, UserCheck, Settings, GraduationCap, Moon, Sun, Info } from 'lucide-react';

export const Header = ({
  currentRole,
  onRoleChange,
  activeTab,
  onTabChange,
  onOpenSynopsis,
  isDarkMode,
  onToggleDarkMode,
  flaggedCount,
  show3DView,
  onToggle3DView,
}) => {
  return (
    <header className="sticky top-0 z-40 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-8 h-16">
          {/* Zone 1: Single text element wordmark */}
          <div className="flex items-center gap-3 shrink-0">
            <div className="w-9 h-9 rounded-lg bg-amber-500/10 dark:bg-amber-400/10 border border-amber-500/20 flex items-center justify-center text-amber-600 dark:text-amber-400 font-bold">
              <GraduationCap className="w-5 h-5" />
            </div>
            <a
              href="#"
              onClick={(e) => {
                e.preventDefault();
                onTabChange('overview');
              }}
              className="text-lg font-bold tracking-tight text-slate-900 dark:text-white whitespace-nowrap shrink-0 hover:text-amber-600 transition-colors"
            >
              LPU Merit360
            </a>
            <span className="hidden sm:inline-block text-xs font-medium text-slate-400 dark:text-slate-500 border-l border-slate-200 dark:border-slate-800 pl-3">
              Lovely Professional University
            </span>
          </div>

          {/* Zone 2: 4–5 clean single-line text navigation links */}
          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600 dark:text-slate-300">
            <button
              onClick={() => {
                onRoleChange('student');
                onTabChange('overview');
              }}
              className={`hover:text-amber-600 dark:hover:text-amber-400 transition-colors whitespace-nowrap shrink-0 pb-0.5 ${
                currentRole === 'student'
                  ? 'text-amber-600 dark:text-amber-400 font-semibold border-b-2 border-amber-500'
                  : ''
              }`}
            >
              Student Portal
            </button>

            <button
              onClick={() => {
                onRoleChange('officer');
                onTabChange('queue');
              }}
              className={`hover:text-amber-600 dark:hover:text-amber-400 transition-colors whitespace-nowrap shrink-0 flex items-center gap-1.5 pb-0.5 ${
                currentRole === 'officer'
                  ? 'text-amber-600 dark:text-amber-400 font-semibold border-b-2 border-amber-500'
                  : ''
              }`}
            >
              <span>Officer Verification</span>
              {flaggedCount > 0 && (
                <span className="inline-flex items-center px-1.5 py-0.2 text-[11px] font-mono font-semibold rounded bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300">
                  {flaggedCount}
                </span>
              )}
            </button>

            <button
              onClick={() => {
                onRoleChange('admin');
                onTabChange('analytics');
              }}
              className={`hover:text-amber-600 dark:hover:text-amber-400 transition-colors whitespace-nowrap shrink-0 pb-0.5 ${
                currentRole === 'admin'
                  ? 'text-amber-600 dark:text-amber-400 font-semibold border-b-2 border-amber-500'
                  : ''
              }`}
            >
              Admin & Rules
            </button>

            <button
              onClick={onToggle3DView}
              className={`hover:text-amber-600 dark:hover:text-amber-400 transition-colors whitespace-nowrap shrink-0 pb-0.5 ${
                show3DView
                  ? 'text-amber-600 dark:text-amber-400 font-semibold border-b-2 border-amber-500'
                  : ''
              }`}
            >
              3D Campus & Hologram
            </button>

            <button
              onClick={onOpenSynopsis}
              className="text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors whitespace-nowrap shrink-0 flex items-center gap-1.5"
            >
              <Info className="w-4 h-4 text-slate-400" />
              <span>Project Synopsis</span>
            </button>
          </nav>

          {/* Zone 3: 1 primary action area */}
          <div className="flex items-center gap-3 shrink-0">
            {/* Quick Role Switcher */}
            <div className="flex items-center p-0.5 bg-slate-100 dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700">
              <button
                onClick={() => onRoleChange('student')}
                title="View as Student"
                className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                  currentRole === 'student'
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                Student
              </button>
              <button
                onClick={() => onRoleChange('officer')}
                title="View as Verification Officer"
                className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                  currentRole === 'officer'
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                Officer
              </button>
              <button
                onClick={() => onRoleChange('admin')}
                title="View as Admin"
                className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                  currentRole === 'admin'
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                Admin
              </button>
            </div>

            {/* Dark Mode Toggle */}
            <button
              onClick={onToggleDarkMode}
              className="p-2 rounded-lg text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              title={isDarkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              aria-label="Toggle Theme"
            >
              {isDarkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-slate-600" />}
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};

