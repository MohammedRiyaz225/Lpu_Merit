import React, { useState } from 'react';
import {
  ShieldCheck,
  AlertTriangle,
  CheckCircle2,
  TrendingUp,
  Sliders,
  DollarSign,
  GraduationCap,
  Calendar
} from 'lucide-react';

export const RetentionTracker = ({
  currentScholarshipPercentage,
  discountPerSemester,
}) => {
  const [simTermGpa, setSimTermGpa] = useState(7.8);
  const [simAttendance, setSimAttendance] = useState(82);
  const [simBacklogs, setSimBacklogs] = useState(0);

  // Past confirmed terms
  const termsHistory = [
    {
      semesterNumber: 1,
      semesterName: 'Term 1 (Autumn 2024)',
      cgpa: 8.24,
      termGpa: 8.24,
      attendancePercent: 88,
      backlogs: 0,
      status: 'retained',
      remarks: 'Qualifying criteria met. Full merit waiver credited to fee voucher.',
    },
    {
      semesterNumber: 2,
      semesterName: 'Term 2 (Spring 2025)',
      cgpa: 7.92,
      termGpa: 7.60,
      attendancePercent: 84,
      backlogs: 0,
      status: 'retained',
      remarks: 'CGPA safely above 7.50 threshold. Scholarship renewed for 2nd academic year.',
    },
  ];

  // Calculate projected CGPA with simulated Term 3
  // Cumulative GPA across 3 terms: (8.24 + 7.60 + simTermGpa) / 3
  const projectedCgpa = parseFloat(((8.24 + 7.60 + simTermGpa) / 3).toFixed(2));
  const isCgpaSafe = projectedCgpa >= 7.5;
  const isAttendanceSafe = simAttendance >= 75;
  const isBacklogSafe = simBacklogs === 0;

  const isOverallRetained = isCgpaSafe && isAttendanceSafe && isBacklogSafe;

  return (
    <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-6 shadow-xs space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-200 dark:border-slate-800 gap-4">
        <div>
          <div className="text-xs uppercase tracking-wider font-semibold text-amber-600 dark:text-amber-400 flex items-center gap-1.5">
            <GraduationCap className="w-4 h-4" />
            <span>Academic Performance & Retention Monitor</span>
          </div>
          <h2 className="text-base font-bold text-slate-900 dark:text-white mt-0.5">
            Semester-Wise Scholarship Retention Tracking
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Official LPU Policy: Maintain ≥ 7.50 cumulative CGPA, 0 active backlogs, and ≥ 75% classroom attendance.
          </p>
        </div>

        <div className="p-3 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-xs shrink-0 text-right">
          <div className="text-[11px] text-slate-500">Active Benefit at Stake</div>
          <div className="font-mono font-bold text-emerald-700 dark:text-emerald-300 text-base">
            ₹{discountPerSemester.toLocaleString('en-IN')}/sem
          </div>
          <div className="text-[10px] text-emerald-600 dark:text-emerald-400">
            {currentScholarshipPercentage}% Tuition Fee Waiver
          </div>
        </div>
      </div>

      {/* History Cards */}
      <div className="space-y-3">
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
          Previous Term Audits
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {termsHistory.map((term) => (
            <div
              key={term.semesterNumber}
              className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40 space-y-2 text-xs"
            >
              <div className="flex items-center justify-between">
                <span className="font-semibold text-slate-900 dark:text-white">
                  {term.semesterName}
                </span>
                <span className="px-2 py-0.5 rounded text-[11px] font-semibold bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Retained</span>
                </span>
              </div>

              <div className="grid grid-cols-3 gap-2 py-1 font-mono text-[11px]">
                <div>
                  <div className="text-slate-400 text-[10px]">Term GPA</div>
                  <div className="font-bold text-slate-800 dark:text-slate-200">{term.termGpa}</div>
                </div>
                <div>
                  <div className="text-slate-400 text-[10px]">Cumul. CGPA</div>
                  <div className="font-bold text-slate-800 dark:text-slate-200">{term.cgpa}</div>
                </div>
                <div>
                  <div className="text-slate-400 text-[10px]">Attendance</div>
                  <div className="font-bold text-slate-800 dark:text-slate-200">{term.attendancePercent}%</div>
                </div>
              </div>

              <p className="text-[11px] text-slate-500 pt-1 border-t border-slate-200 dark:border-slate-700">
                {term.remarks}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Current / Active Term Simulation */}
      <div className="p-5 rounded-xl border border-amber-200 dark:border-amber-800/60 bg-amber-50/30 dark:bg-amber-950/20 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <div className="text-xs uppercase tracking-wider font-semibold text-amber-700 dark:text-amber-400">
              Active Session Simulation · Term 3 (Current)
            </div>
            <h4 className="text-sm font-bold text-slate-900 dark:text-white mt-0.5">
              Simulate Your Term 3 Grades to Test Retention Safety
            </h4>
          </div>
          <div className="text-right">
            <span className={`text-xs font-bold font-mono px-2.5 py-1 rounded-md ${
              isOverallRetained
                ? 'bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300'
                : 'bg-red-100 dark:bg-red-950 text-red-800 dark:text-red-300'
            }`}>
              {isOverallRetained ? 'Safe: Scholarship Retained' : 'At Risk of Suspension'}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-2">
          {/* Term GPA Slider */}
          <div className="space-y-1.5 text-xs">
            <div className="flex justify-between">
              <span className="font-medium text-slate-700 dark:text-slate-300">Expected Term 3 GPA</span>
              <span className="font-mono font-bold text-amber-600 dark:text-amber-400">{simTermGpa}</span>
            </div>
            <input
              type="range"
              min="5.0"
              max="10.0"
              step="0.1"
              value={simTermGpa}
              onChange={(e) => setSimTermGpa(parseFloat(e.target.value))}
              className="w-full accent-amber-600 h-2 bg-slate-200 dark:bg-slate-700 rounded-lg cursor-pointer"
            />
            <div className="flex justify-between text-[10px] text-slate-400 font-mono">
              <span>6.0</span>
              <span className="text-amber-600 font-bold">7.5 Target</span>
              <span>10.0</span>
            </div>
          </div>

          {/* Attendance Slider */}
          <div className="space-y-1.5 text-xs">
            <div className="flex justify-between">
              <span className="font-medium text-slate-700 dark:text-slate-300">Course Attendance</span>
              <span className="font-mono font-bold text-amber-600 dark:text-amber-400">{simAttendance}%</span>
            </div>
            <input
              type="range"
              min="50"
              max="100"
              step="1"
              value={simAttendance}
              onChange={(e) => setSimAttendance(parseInt(e.target.value, 10))}
              className="w-full accent-amber-600 h-2 bg-slate-200 dark:bg-slate-700 rounded-lg cursor-pointer"
            />
            <div className="flex justify-between text-[10px] text-slate-400 font-mono">
              <span>50%</span>
              <span className="text-amber-600 font-bold">75% Min</span>
              <span>100%</span>
            </div>
          </div>

          {/* Backlog counter */}
          <div className="space-y-1.5 text-xs">
            <span className="font-medium text-slate-700 dark:text-slate-300 block">Active Backlogs</span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setSimBacklogs(0)}
                className={`flex-1 py-1.5 rounded-lg border text-xs font-semibold ${
                  simBacklogs === 0
                    ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300'
                    : 'border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                }`}
              >
                0 Backlogs
              </button>
              <button
                type="button"
                onClick={() => setSimBacklogs(1)}
                className={`flex-1 py-1.5 rounded-lg border text-xs font-semibold ${
                  simBacklogs > 0
                    ? 'border-red-500 bg-red-50 dark:bg-red-950 text-red-800 dark:text-red-300'
                    : 'border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                }`}
              >
                1+ Backlog
              </button>
            </div>
          </div>
        </div>

        {/* Projected Status Box */}
        <div className="p-3.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs">
          <div>
            <div className="font-semibold text-slate-900 dark:text-white">
              Projected Cumulative CGPA: <span className="font-mono text-amber-600 dark:text-amber-400 text-sm">{projectedCgpa}</span>
            </div>
            <div className="text-[11px] text-slate-500 mt-0.5">
              {isOverallRetained
                ? `Well above the 7.50 requirement! You will save ₹${(discountPerSemester * 2).toLocaleString('en-IN')} in your 2nd year.`
                : 'Projected CGPA or attendance is below regulatory thresholds. Take remedial academic counseling to protect your award.'}
            </div>
          </div>

          <div className="font-mono text-xs font-bold text-slate-700 dark:text-slate-300 shrink-0">
            {isOverallRetained ? '✓ Protection Active' : '⚠️ Action Required'}
          </div>
        </div>
      </div>
    </div>
  );
};

