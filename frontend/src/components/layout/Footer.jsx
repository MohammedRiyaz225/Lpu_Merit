import React from 'react';
import { ShieldCheck, BookOpen, ExternalLink } from 'lucide-react';

export const Footer = ({ onOpenSynopsis }) => {
  return (
    <footer className="mt-16 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 py-10 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8 text-sm">
          {/* Brand & Mandate */}
          <div className="md:col-span-2 space-y-3">
            <div className="flex items-center gap-2 text-slate-900 dark:text-white font-bold text-base">
              <span>LPU Merit360</span>
              <span className="text-xs font-normal text-slate-500 dark:text-slate-400">· Official Platform</span>
            </div>
            <p className="text-slate-600 dark:text-slate-400 text-xs leading-relaxed max-w-md">
              Automated document verification and explainable multi-factor scholarship recommendation platform for Lovely Professional University, Phagwara, Punjab.
            </p>
            <div className="flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400 pt-1">
              <span>Smart OCR Extraction</span>
              <span aria-hidden="true">·</span>
              <span>Tamper Detection</span>
              <span aria-hidden="true">·</span>
              <span>Policy Rules Engine</span>
              <span aria-hidden="true">·</span>
              <span>Multilingual GenAI</span>
            </div>
          </div>

          {/* Project Synopsis & Team Credits */}
          <div className="space-y-2">
            <h4 className="font-semibold text-slate-900 dark:text-white text-xs uppercase tracking-wider">
              Project Team (Synopsis)
            </h4>
            <ul className="space-y-1.5 text-xs text-slate-600 dark:text-slate-400">
              <li>
                <span className="font-medium text-slate-800 dark:text-slate-200">Vishesh Raj</span>
                <span className="font-mono text-slate-400 ml-1.5">12314398</span>
                <div className="text-[11px] text-slate-500">Backend + GenAI</div>
              </li>
              <li>
                <span className="font-medium text-slate-800 dark:text-slate-200">Kunal Sharma</span>
                <span className="font-mono text-slate-400 ml-1.5">12308268</span>
                <div className="text-[11px] text-slate-500">Frontend Engineering</div>
              </li>
              <li>
                <span className="font-medium text-slate-800 dark:text-slate-200">Mohammed Riyaz</span>
                <span className="font-mono text-slate-400 ml-1.5">12405607</span>
                <div className="text-[11px] text-slate-500">Frontend Engineering</div>
              </li>
            </ul>
          </div>

          {/* Institutional Compliance & Actions */}
          <div className="space-y-2">
            <h4 className="font-semibold text-slate-900 dark:text-white text-xs uppercase tracking-wider">
              Governance & Policies
            </h4>
            <div className="space-y-2 text-xs text-slate-600 dark:text-slate-400">
              <button
                onClick={onOpenSynopsis}
                className="hover:text-amber-600 dark:hover:text-amber-400 flex items-center gap-1.5 text-left"
              >
                <BookOpen className="w-3.5 h-3.5" />
                <span>View Full Project Synopsis</span>
              </button>
              <div className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                <span>DPDP Act 2023 Compliant</span>
              </div>
              <p className="text-[11px] text-slate-400 leading-normal">
                National Institutional Ranking Framework (NIRF) & UGC accredited university standards.
              </p>
            </div>
          </div>
        </div>

        <div className="pt-6 border-t border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 dark:text-slate-500 gap-4">
          <p>© 2026 Lovely Professional University (LPU), Phagwara, Punjab. All rights reserved.</p>
          <div className="flex items-center gap-4">
            <span>Encrypted Document Storage</span>
            <span>·</span>
            <span>Masked Identifiers</span>
            <span>·</span>
            <span>Immutable Audit Log</span>
          </div>
        </div>
      </div>
    </footer>
  );
};

