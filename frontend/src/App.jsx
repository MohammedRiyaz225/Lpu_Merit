/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { INITIAL_STUDENTS, INITIAL_AUDIT_LOGS, EXTERNAL_SCHOLARSHIPS } from './data/mockData';
import { DEFAULT_LPU_RULES, calculateScholarship } from './utils/scholarshipEngine';
import { Header } from './components/layout/Header';
import { Footer } from './components/layout/Footer';
import { StudentPortal } from './components/student/StudentPortal';
import { OfficerPortal } from './components/officer/OfficerPortal';
import { AdminDashboard } from './components/admin/AdminDashboard';
import { GenAiAssistant } from './components/chat/GenAiAssistant';
import { ProjectSynopsisModal } from './components/modals/ProjectSynopsisModal';
import { LpuCampus3D } from './components/three/LpuCampus3D';
import { ErrorBoundary } from './components/common/ErrorBoundary';
import { Users, Info, ShieldCheck, FileCheck, Award, Building2 } from 'lucide-react';

export default function App() {
  const [currentRole, setCurrentRole] = useState('student');
  const [activeTab, setActiveTab] = useState('overview');
  const [students, setStudents] = useState(INITIAL_STUDENTS);
  const [currentStudentId, setCurrentStudentId] = useState('std-1'); // Default: Mohammed Riyaz
  const [rules, setRules] = useState(DEFAULT_LPU_RULES);
  const [auditLogs, setAuditLogs] = useState(INITIAL_AUDIT_LOGS);
  const [isSynopsisOpen, setIsSynopsisOpen] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [initialChatQuery, setInitialChatQuery] = useState('');
  const [show3DView, setShow3DView] = useState(false);
  const [quotaExceeded, setQuotaExceeded] = useState(false);
  const campusSectionRef = useRef(null);

  useEffect(() => {
    if (show3DView && campusSectionRef.current) {
      campusSectionRef.current.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }, [show3DView]);

  // Google Maps Platform Demo Key Quota Listener
  useEffect(() => {
    const handleQuotaExceeded = () => setQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', handleQuotaExceeded);
    return () => window.removeEventListener('gmp-quota-exceeded', handleQuotaExceeded);
  }, []);

  // Sync dark mode class
  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDarkMode]);

  // Current selected student
  const activeStudent = students.find((s) => s.id === currentStudentId) || students[0];

  // Count flagged documents across all students
  let flaggedCount = 0;
  students.forEach((s) => {
    s.documents.forEach((d) => {
      if (d.status === 'flagged') flaggedCount++;
    });
  });

  // Handler to update a student's profile & documents
  const handleUpdateStudent = (updatedStudent) => {
    setStudents((prev) =>
      prev.map((s) => (s.id === updatedStudent.id ? updatedStudent : s))
    );

    // Record audit log
    const newLog = {
      id: 'log-' + Date.now(),
      timestamp: new Date().toISOString(),
      actor: 'Student (' + updatedStudent.fullName + ')',
      role: 'Student',
      action: 'DOCUMENT_UPLOAD_PROCESSED',
      targetId: updatedStudent.registrationNo,
      targetStudent: updatedStudent.fullName + ' (' + updatedStudent.registrationNo + ')',
      details: 'Student processed document upload and recalculated scholarship standing.',
    };
    setAuditLogs((prev) => [newLog, ...prev]);
  };

  // Handler for Officer decision
  const handleUpdateDocumentStatus = (
    studentId,
    docId,
    newStatus,
    remarks
  ) => {
    setStudents((prev) =>
      prev.map((s) => {
        if (s.id !== studentId) return s;
        const updatedDocs = s.documents.map((d) => {
          if (d.id !== docId) return d;
          return {
            ...d,
            status: newStatus,
            officerRemarks: remarks,
            reviewedBy: 'Admissions Officer (Verif-Team-1)',
            reviewedAt: new Date().toISOString(),
            confidenceScore: newStatus === 'verified' ? Math.max(d.confidenceScore, 92) : d.confidenceScore,
          };
        });

        // Recalculate scholarship if needed
        const updatedCalc = calculateScholarship({
          program: s.program,
          lpunestScore: s.lpunestScore,
          twelfthMarks: s.twelfthMarks,
          specialQuota: s.specialQuota,
          annualFamilyIncome: s.annualFamilyIncome,
          sportsAchievement: s.sportsAchievement,
        }, rules);

        return {
          ...s,
          documents: updatedDocs,
          scholarshipCalculation: updatedCalc,
        };
      })
    );

    // Record audit log entry
    const student = students.find((s) => s.id === studentId);
    const doc = student?.documents.find((d) => d.id === docId);

    const logEntry = {
      id: 'log-' + Date.now(),
      timestamp: new Date().toISOString(),
      actor: 'Verification Officer (Manual Adjudication)',
      role: 'Officer',
      action: newStatus === 'verified' ? 'OFFICER_APPROVED' : 'OFFICER_REJECTED',
      targetId: docId,
      targetStudent: `${student?.fullName || 'Candidate'} (${student?.registrationNo || studentId})`,
      details: `Document "${doc?.title || docId}" marked as ${newStatus.toUpperCase()}. Remarks: ${remarks}`,
      statusBefore: doc?.status,
      statusAfter: newStatus,
      confidenceScore: doc?.confidenceScore,
    };

    setAuditLogs((prev) => [logEntry, ...prev]);
  };

  // Handler for Admin updating rules
  const handleUpdateRules = (newRules) => {
    setRules(newRules);

    // Re-evaluate scholarships for all students with new rules
    setStudents((prev) =>
      prev.map((s) => ({
        ...s,
        scholarshipCalculation: calculateScholarship(
          {
            program: s.program,
            lpunestScore: s.lpunestScore,
            twelfthMarks: s.twelfthMarks,
            specialQuota: s.specialQuota,
            annualFamilyIncome: s.annualFamilyIncome,
            sportsAchievement: s.sportsAchievement,
          },
          newRules
        ),
      }))
    );

    const logEntry = {
      id: 'log-' + Date.now(),
      timestamp: new Date().toISOString(),
      actor: 'System Administrator (Admissions Board)',
      role: 'Admin',
      action: 'POLICY_RULES_UPDATED',
      targetId: 'RULES-CONFIG-2026',
      targetStudent: 'All Active Applicants',
      details: 'Updated scholarship percentage tiers, cutoffs, and quotas.',
    };

    setAuditLogs((prev) => [logEntry, ...prev]);
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors">
      {quotaExceeded && (
        <div className="bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2.5 text-xs md:text-sm text-center sticky top-0 z-50 shadow-sm">
          <span>
            Google Maps Platform quota reached. If you are the app owner, visit{' '}
            <a
              href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
              target="_blank"
              rel="noopener noreferrer"
              className="underline font-semibold text-amber-950 hover:text-amber-800"
            >
              maps developer site
            </a>{' '}
            for instructions to update your account.
          </span>
        </div>
      )}

      {/* Top Bar Header */}
      <Header
        currentRole={currentRole}
        onRoleChange={(role) => {
          setCurrentRole(role);
          if (role === 'student') setActiveTab('overview');
          if (role === 'officer') setActiveTab('queue');
          if (role === 'admin') setActiveTab('analytics');
        }}
        activeTab={activeTab}
        onTabChange={setActiveTab}
        onOpenSynopsis={() => setIsSynopsisOpen(true)}
        isDarkMode={isDarkMode}
        onToggleDarkMode={() => setIsDarkMode(!isDarkMode)}
        flaggedCount={flaggedCount}
        show3DView={show3DView}
        onToggle3DView={() => setShow3DView(!show3DView)}
      />

      {/* Main Content Viewport */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-12">
        {/* Interactive 3D Campus & Holographic Seal Section */}
        {show3DView && (
          <div ref={campusSectionRef} className="mb-6">
            <ErrorBoundary
              fallbackTitle="3D Campus & Hologram View Recovery"
              onReset={() => setShow3DView(true)}
            >
              <LpuCampus3D
                onClose={() => setShow3DView(false)}
                studentName={activeStudent.fullName}
                registrationNo={activeStudent.registrationNo}
              />
            </ErrorBoundary>
          </div>
        )}

        {/* Context Ribbon & Candidate Switcher */}
        <div className="mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs">
          <div className="flex flex-wrap items-center gap-3">
            <span className="font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
              <Users className="w-4 h-4 text-amber-500" />
              <span>Active Portal View:</span>
            </span>
            <span className="font-mono uppercase font-bold text-amber-600 dark:text-amber-400">
              {currentRole} Console
            </span>
            <span className="text-slate-400">|</span>
            <span className="text-slate-500 dark:text-slate-400">
              Lovely Professional University Admissions Cycle 2026
            </span>
            <button
              type="button"
              onClick={() => setShow3DView(!show3DView)}
              className={`ml-1 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-[11px] font-semibold transition-colors cursor-pointer ${
                show3DView
                  ? 'bg-amber-500/15 border-amber-500/40 text-amber-700 dark:text-amber-300'
                  : 'bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-amber-500/40'
              }`}
            >
              <Building2 className="w-3.5 h-3.5 text-amber-500" />
              <span>{show3DView ? 'Hide Google 3D Campus & Hologram' : 'Explore Google 3D Campus & Hologram'}</span>
            </button>
          </div>

          {/* Quick Applicant Selector for Evaluation Testing */}
          <div className="flex items-center gap-2">
            <label className="text-slate-500 dark:text-slate-400 whitespace-nowrap">
              Test Applicant:
            </label>
            <select
              value={currentStudentId}
              onChange={(e) => setCurrentStudentId(e.target.value)}
              className="text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-2.5 py-1 text-slate-900 dark:text-white font-medium"
            >
              {students.map((std) => (
                <option key={std.id} value={std.id}>
                  {std.fullName} ({std.registrationNo}) · {std.scholarshipCalculation.finalPercentage}% Scholarship
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Role Routing */}
        {currentRole === 'student' && (
          <StudentPortal
            student={activeStudent}
            onUpdateStudent={handleUpdateStudent}
            externalScholarships={EXTERNAL_SCHOLARSHIPS}
            onOpenChatWithQuery={(q) => setInitialChatQuery(q)}
          />
        )}

        {currentRole === 'officer' && (
          <OfficerPortal
            students={students}
            onUpdateDocumentStatus={handleUpdateDocumentStatus}
            auditLogs={auditLogs}
          />
        )}

        {currentRole === 'admin' && (
          <AdminDashboard
            students={students}
            rules={rules}
            onUpdateRules={handleUpdateRules}
            auditLogs={auditLogs}
          />
        )}
      </main>

      {/* Persistent GenAI Assistant */}
      <GenAiAssistant
        student={activeStudent}
        initialQuery={initialChatQuery}
        onClearInitialQuery={() => setInitialChatQuery('')}
      />

      {/* Project Synopsis Modal */}
      <ProjectSynopsisModal
        isOpen={isSynopsisOpen}
        onClose={() => setIsSynopsisOpen(false)}
      />

      {/* Global Academic Footer */}
      <Footer onOpenSynopsis={() => setIsSynopsisOpen(true)} />
    </div>
  );
}
