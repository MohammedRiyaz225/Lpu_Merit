import React from 'react';
import { X, CheckCircle2, Award, Brain, ShieldAlert, ArrowRight, Layers, Users } from 'lucide-react';

export const ProjectSynopsisModal = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs overflow-y-auto">
      <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-2xl max-w-4xl w-full max-h-[90vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/80">
          <div>
            <div className="text-xs uppercase tracking-wider font-semibold text-amber-600 dark:text-amber-400">
              Project Synopsis
            </div>
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">
              LPU Merit360: Document Verification & Scholarship Recommendation
            </h2>
            <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Lovely Professional University, Phagwara, Punjab
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto space-y-6 text-sm text-slate-700 dark:text-slate-300">
          {/* Team Info */}
          <div className="p-4 rounded-lg bg-amber-500/5 dark:bg-amber-400/5 border border-amber-500/20">
            <h3 className="font-semibold text-xs text-amber-800 dark:text-amber-300 uppercase tracking-wider mb-2 flex items-center gap-1.5">
              <Users className="w-4 h-4" />
              <span>Project Team</span>
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="bg-white dark:bg-slate-800 p-3 rounded-md border border-slate-200 dark:border-slate-700">
                <div className="font-semibold text-slate-900 dark:text-white">Vishesh Raj</div>
                <div className="text-xs font-mono text-slate-500">Reg: 12314398</div>
                <div className="text-xs text-amber-600 dark:text-amber-400 font-medium mt-1">Backend + GenAI</div>
              </div>
              <div className="bg-white dark:bg-slate-800 p-3 rounded-md border border-slate-200 dark:border-slate-700">
                <div className="font-semibold text-slate-900 dark:text-white">Kunal Sharma</div>
                <div className="text-xs font-mono text-slate-500">Reg: 12308268</div>
                <div className="text-xs text-amber-600 dark:text-amber-400 font-medium mt-1">Frontend Engineering</div>
              </div>
              <div className="bg-white dark:bg-slate-800 p-3 rounded-md border border-slate-200 dark:border-slate-700">
                <div className="font-semibold text-slate-900 dark:text-white">Mohammed Riyaz</div>
                <div className="text-xs font-mono text-slate-500">Reg: 12405607</div>
                <div className="text-xs text-amber-600 dark:text-amber-400 font-medium mt-1">Frontend Engineering</div>
              </div>
            </div>
          </div>

          {/* Problem Statement */}
          <div className="space-y-2">
            <h3 className="font-bold text-slate-900 dark:text-white text-base">
              1. Problem Statement
            </h3>
            <p className="text-slate-600 dark:text-slate-400 leading-relaxed text-xs">
              At Lovely Professional University (LPU), admission document verification is traditionally manual. Every marksheet, ID proof, and certificate has to be verified by an officer, leading to delays during peak intake, human fatigue, and susceptibility to manipulated certificates.
            </p>
            <p className="text-slate-600 dark:text-slate-400 leading-relaxed text-xs">
              Simultaneously, scholarships were historically computed almost solely on entrance test scores, neglecting 12th-class performance, sports accomplishments, social categories, and family income in a unified, explainable manner.
            </p>
          </div>

          {/* Architectural Flow Diagram Summary */}
          <div className="space-y-3">
            <h3 className="font-bold text-slate-900 dark:text-white text-base flex items-center gap-2">
              <Layers className="w-4 h-4 text-amber-500" />
              <span>2. System Architecture & Flow (From Synopsis)</span>
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Part A */}
              <div className="p-4 rounded-lg bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 space-y-2">
                <div className="font-semibold text-slate-900 dark:text-white text-xs uppercase tracking-wider flex items-center gap-1.5 text-blue-600 dark:text-blue-400">
                  <Brain className="w-4 h-4" />
                  <span>Part A · Smart Document Verification</span>
                </div>
                <ol className="list-decimal list-inside space-y-1.5 text-xs text-slate-600 dark:text-slate-400">
                  <li>Student logs in and uploads documents (Marksheets, LPUNEST scorecard, ID proof).</li>
                  <li>AI reads documents via Multimodal Gemini 3.8 Flash OCR (name, roll, marks, DOB, board).</li>
                  <li>Automated checks: Form match, arithmetic marks validation, tamper check, duplicate check, face match.</li>
                  <li>
                    <strong>Confidence Routing:</strong>
                    <ul className="list-disc list-inside pl-4 mt-1 space-y-0.5">
                      <li><span className="font-semibold text-emerald-600">HIGH (≥85%)</span>: Auto-verified instantly.</li>
                      <li><span className="font-semibold text-amber-600">MEDIUM (50–84%)</span>: Officer reviews flagged fields.</li>
                      <li><span className="font-semibold text-red-600">LOW (&lt;50%)</span>: Rejected with clear reason for student re-upload.</li>
                    </ul>
                  </li>
                </ol>
              </div>

              {/* Part B */}
              <div className="p-4 rounded-lg bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 space-y-2">
                <div className="font-semibold text-slate-900 dark:text-white text-xs uppercase tracking-wider flex items-center gap-1.5 text-amber-600 dark:text-amber-400">
                  <Award className="w-4 h-4" />
                  <span>Part B · Scholarship Recommendation</span>
                </div>
                <ol className="list-decimal list-inside space-y-1.5 text-xs text-slate-600 dark:text-slate-400">
                  <li>Verified document data flows to multi-factor rules engine.</li>
                  <li>
                    Rules engine evaluates: Entrance score, 12th marks, category, family income, sports/special quota.
                  </li>
                  <li>Best-fit scholarship calculated transparently following LPU policy.</li>
                  <li>Student dashboard presents scholarship %, reasons, fee savings, retention rules, and What-If simulator.</li>
                  <li>Multilingual GenAI assistant guides student in English, Hindi, and Punjabi.</li>
                </ol>
              </div>
            </div>
          </div>

          {/* Design Principle */}
          <div className="p-3.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800/50 text-xs text-emerald-900 dark:text-emerald-200 flex items-start gap-2.5">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
            <div>
              <span className="font-bold">Core Design Principle:</span> AI assists and explains, but the final scholarship percentage is always calculated by the deterministic rules engine, and uncertain documents are always adjudicated by a human officer.
            </div>
          </div>

          {/* Key Portals */}
          <div className="space-y-2">
            <h3 className="font-bold text-slate-900 dark:text-white text-base">
              3. Portals & Stakeholders
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
              <div className="p-3 rounded-lg border border-slate-200 dark:border-slate-700">
                <div className="font-semibold text-slate-900 dark:text-white mb-1">Student Portal</div>
                <p className="text-slate-600 dark:text-slate-400">
                  Upload documents, track live verification timeline, view explainable scholarship, simulate what-if scenarios, and chat in Hindi/Punjabi.
                </p>
              </div>
              <div className="p-3 rounded-lg border border-slate-200 dark:border-slate-700">
                <div className="font-semibold text-slate-900 dark:text-white mb-1">Officer Portal</div>
                <p className="text-slate-600 dark:text-slate-400">
                  Queue of flagged medium-confidence documents with side-by-side original vs OCR comparison, AI issue summary, approve/reject controls.
                </p>
              </div>
              <div className="p-3 rounded-lg border border-slate-200 dark:border-slate-700">
                <div className="font-semibold text-slate-900 dark:text-white mb-1">Admin Dashboard</div>
                <p className="text-slate-600 dark:text-slate-400">
                  Configurable scholarship rules editor, verification turnaround analytics, rejection trends, user management, and tamper audit logs.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-3.5 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 flex justify-between items-center text-xs">
          <span className="text-slate-500">Based on LPU Merit360 Official Project Synopsis 2026</span>
          <button
            onClick={onClose}
            className="px-4 py-2 bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-semibold rounded-lg hover:bg-slate-800 transition-colors"
          >
            Close Synopsis
          </button>
        </div>
      </div>
    </div>
  );
};

