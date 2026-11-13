import React, { useState } from 'react';
import { DEFAULT_LPU_RULES } from '../../utils/scholarshipEngine';
import {
  BarChart3,
  Sliders,
  Users,
  ShieldCheck,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  RotateCcw,
  Save,
  Search,
  Lock,
  Layers,
  Award,
  Clock,
  TrendingUp,
  FileText
} from 'lucide-react';

export const AdminDashboard = ({
  students,
  rules,
  onUpdateRules,
  auditLogs,
}) => {
  const [activeTab, setActiveTab] = useState('analytics');
  const [localRules, setLocalRules] = useState(rules);
  const [rulesSuccessMsg, setRulesSuccessMsg] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  // Calculate statistics
  const totalApplicants = students.length;
  let totalDocs = 0;
  let verifiedDocs = 0;
  let flaggedDocs = 0;
  let rejectedDocs = 0;
  let totalScholarshipSanctionedAnnual = 0;

  students.forEach((s) => {
    totalScholarshipSanctionedAnnual += s.scholarshipCalculation.annualSavings;
    s.documents.forEach((d) => {
      totalDocs++;
      if (d.status === 'verified') verifiedDocs++;
      if (d.status === 'flagged') flaggedDocs++;
      if (d.status === 'rejected') rejectedDocs++;
    });
  });

  const autoVerificationRate = totalDocs > 0 ? Math.round((verifiedDocs / totalDocs) * 100) : 0;

  // Handle rule edit
  const handleRuleChange = (
    id,
    field,
    val
  ) => {
    setLocalRules((prev) =>
      prev.map((r) => (r.id === id ? { ...r, [field]: val } : r))
    );
  };

  const handleSaveRules = () => {
    onUpdateRules(localRules);
    setRulesSuccessMsg('LPU Scholarship Rules updated and deployed to active admissions engine!');
    setTimeout(() => setRulesSuccessMsg(''), 4000);
  };

  const handleResetDefaults = () => {
    setLocalRules(DEFAULT_LPU_RULES);
    onUpdateRules(DEFAULT_LPU_RULES);
    setRulesSuccessMsg('Reset all rules to official LPU 2026 defaults.');
    setTimeout(() => setRulesSuccessMsg(''), 4000);
  };

  return (
    <div className="space-y-6">
      {/* Admin Header */}
      <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="text-xs uppercase tracking-wider font-semibold text-amber-600 dark:text-amber-400">
            Admissions Governance & Operations
          </div>
          <h1 className="text-xl font-bold text-slate-900 dark:text-white mt-0.5">
            Institutional Administration & Rules Console
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Real-time analytics, configurable scholarship policies, role security, and immutable audit logs.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs font-mono text-slate-400">
            System: Fully Operational · DPDP Act Compliant
          </span>
        </div>
      </div>

      {/* KPI Cards Strip */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs space-y-1">
          <div className="text-[11px] uppercase tracking-wider text-slate-500 font-medium">
            Total Candidates
          </div>
          <div className="text-2xl font-bold text-slate-900 dark:text-white font-mono tabular-nums">
            {totalApplicants}
          </div>
          <div className="text-xs text-slate-500">
            {totalDocs} total documents processed
          </div>
        </div>

        <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs space-y-1">
          <div className="text-[11px] uppercase tracking-wider text-slate-500 font-medium">
            Auto-Verification Rate
          </div>
          <div className="text-2xl font-bold text-emerald-600 dark:text-emerald-400 font-mono tabular-nums">
            {autoVerificationRate}%
          </div>
          <div className="text-xs text-slate-500">
            {verifiedDocs} docs passed automated checks
          </div>
        </div>

        <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs space-y-1">
          <div className="text-[11px] uppercase tracking-wider text-slate-500 font-medium">
            Flagged Review Rate
          </div>
          <div className="text-2xl font-bold text-amber-600 dark:text-amber-400 font-mono tabular-nums">
            {totalDocs > 0 ? Math.round((flaggedDocs / totalDocs) * 100) : 0}%
          </div>
          <div className="text-xs text-slate-500">
            {flaggedDocs} flagged · {rejectedDocs} rejected
          </div>
        </div>

        <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs space-y-1">
          <div className="text-[11px] uppercase tracking-wider text-slate-500 font-medium">
            Annual Aid Sanctioned
          </div>
          <div className="text-2xl font-bold text-slate-900 dark:text-white font-mono tabular-nums">
            ₹{(totalScholarshipSanctionedAnnual / 100000).toFixed(2)} Lakhs
          </div>
          <div className="text-xs text-emerald-600 dark:text-emerald-400 font-medium">
            Avg {(totalScholarshipSanctionedAnnual / totalApplicants / 1000).toFixed(0)}k/student
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 max-w-fit text-xs">
        <button
          onClick={() => setActiveTab('analytics')}
          className={`px-3 py-1.5 rounded-md transition-colors font-medium flex items-center gap-1.5 ${
            activeTab === 'analytics'
              ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs font-semibold'
              : 'text-slate-600 dark:text-slate-400'
          }`}
        >
          <BarChart3 className="w-3.5 h-3.5" />
          <span>Operational Analytics</span>
        </button>

        <button
          onClick={() => setActiveTab('rules')}
          className={`px-3 py-1.5 rounded-md transition-colors font-medium flex items-center gap-1.5 ${
            activeTab === 'rules'
              ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs font-semibold'
              : 'text-slate-600 dark:text-slate-400'
          }`}
        >
          <Sliders className="w-3.5 h-3.5" />
          <span>Editable Rules Engine ({localRules.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('users')}
          className={`px-3 py-1.5 rounded-md transition-colors font-medium flex items-center gap-1.5 ${
            activeTab === 'users'
              ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs font-semibold'
              : 'text-slate-600 dark:text-slate-400'
          }`}
        >
          <Users className="w-3.5 h-3.5" />
          <span>User Roster ({students.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('audit')}
          className={`px-3 py-1.5 rounded-md transition-colors font-medium flex items-center gap-1.5 ${
            activeTab === 'audit'
              ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs font-semibold'
              : 'text-slate-600 dark:text-slate-400'
          }`}
        >
          <ShieldCheck className="w-3.5 h-3.5" />
          <span>Audit Log Trail ({auditLogs.length})</span>
        </button>
      </div>

      {/* Tab 1: Analytics */}
      {activeTab === 'analytics' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Rejection / Flag Reasons Breakdown */}
          <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5 shadow-xs space-y-4">
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                Discrepancy & Anomaly Distribution
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Breakdown of issues detected by automated multimodal OCR and security models.
              </p>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <div className="flex justify-between py-1">
                  <span className="font-medium text-slate-700 dark:text-slate-300">Name Spelling / Abbreviation Variance</span>
                  <span className="font-mono text-slate-500">45% of flags</span>
                </div>
                <div className="w-full bg-slate-100 dark:bg-slate-800 rounded-full h-2">
                  <div className="bg-amber-500 h-2 rounded-full" style={{ width: '45%' }}></div>
                </div>
              </div>

              <div>
                <div className="flex justify-between py-1">
                  <span className="font-medium text-slate-700 dark:text-slate-300">Arithmetic Marks Sum Mismatch</span>
                  <span className="font-mono text-slate-500">25% of flags</span>
                </div>
                <div className="w-full bg-slate-100 dark:bg-slate-800 rounded-full h-2">
                  <div className="bg-amber-400 h-2 rounded-full" style={{ width: '25%' }}></div>
                </div>
              </div>

              <div>
                <div className="flex justify-between py-1">
                  <span className="font-medium text-slate-700 dark:text-slate-300">Tampered Font / Altered Score Pixels</span>
                  <span className="font-mono text-red-600">15% of flags</span>
                </div>
                <div className="w-full bg-slate-100 dark:bg-slate-800 rounded-full h-2">
                  <div className="bg-red-500 h-2 rounded-full" style={{ width: '15%' }}></div>
                </div>
              </div>

              <div>
                <div className="flex justify-between py-1">
                  <span className="font-medium text-slate-700 dark:text-slate-300">Image Blur / Low Resolution Glare</span>
                  <span className="font-mono text-slate-500">15% of flags</span>
                </div>
                <div className="w-full bg-slate-100 dark:bg-slate-800 rounded-full h-2">
                  <div className="bg-blue-400 h-2 rounded-full" style={{ width: '15%' }}></div>
                </div>
              </div>
            </div>
          </div>

          {/* Scholarship Tier Spread */}
          <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5 shadow-xs space-y-4">
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                Awarded Scholarship Tier Spread
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Proportion of applicants qualifying for each scholarship bracket.
              </p>
            </div>

            <div className="space-y-3 text-xs">
              <div className="flex items-center justify-between p-2.5 rounded-lg border border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40">
                <div>
                  <div className="font-semibold text-slate-900 dark:text-white">Category 1 (50% Tuition Waiver)</div>
                  <div className="text-[11px] text-slate-500">Score ≥ 90 in LPUNEST / 95%+ in 12th</div>
                </div>
                <span className="font-mono font-bold text-emerald-600 dark:text-emerald-400 text-sm">
                  20% Candidates
                </span>
              </div>

              <div className="flex items-center justify-between p-2.5 rounded-lg border border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40">
                <div>
                  <div className="font-semibold text-slate-900 dark:text-white">Category 2 (40% Tuition Waiver)</div>
                  <div className="text-[11px] text-slate-500">Score 80-89% in LPUNEST / 90-94.9% in 12th</div>
                </div>
                <span className="font-mono font-bold text-amber-600 dark:text-amber-400 text-sm">
                  40% Candidates
                </span>
              </div>

              <div className="flex items-center justify-between p-2.5 rounded-lg border border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40">
                <div>
                  <div className="font-semibold text-slate-900 dark:text-white">Category 3 (30% Tuition Waiver)</div>
                  <div className="text-[11px] text-slate-500">Score 70-79% in LPUNEST / Sports State</div>
                </div>
                <span className="font-mono font-bold text-blue-600 dark:text-blue-400 text-sm">
                  25% Candidates
                </span>
              </div>

              <div className="flex items-center justify-between p-2.5 rounded-lg border border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40">
                <div>
                  <div className="font-semibold text-slate-900 dark:text-white">General / Standard Fee</div>
                  <div className="text-[11px] text-slate-500">Below threshold or pending verification</div>
                </div>
                <span className="font-mono font-bold text-slate-500 text-sm">
                  15% Candidates
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: Editable Rules Engine */}
      {activeTab === 'rules' && (
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-6 shadow-xs space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                LPU Configurable Scholarship Rules Engine
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Adjust cutoffs, score ranges, and percentage waivers for LPUNEST, 12th Board, and special quotas. Changes take effect across calculations instantly.
              </p>
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={handleResetDefaults}
                className="px-3.5 py-1.5 border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-semibold rounded-lg transition-colors flex items-center gap-1.5"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset Defaults</span>
              </button>

              <button
                onClick={handleSaveRules}
                className="px-4 py-1.5 bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold rounded-lg transition-colors flex items-center gap-1.5 shadow-xs"
              >
                <Save className="w-3.5 h-3.5" />
                <span>Deploy Rules</span>
              </button>
            </div>
          </div>

          {rulesSuccessMsg && (
            <div className="p-3 rounded-lg bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 text-xs text-emerald-800 dark:text-emerald-200 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              <span>{rulesSuccessMsg}</span>
            </div>
          )}

          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-600 dark:text-slate-400 uppercase font-semibold text-[11px] border-y border-slate-200 dark:border-slate-800">
                <tr>
                  <th className="py-2.5 px-3">Rule Name</th>
                  <th className="py-2.5 px-3">Criterion</th>
                  <th className="py-2.5 px-3">Min Cutoff</th>
                  <th className="py-2.5 px-3">Max Cutoff</th>
                  <th className="py-2.5 px-3">Waiver %</th>
                  <th className="py-2.5 px-3">Status</th>
                  <th className="py-2.5 px-3">Policy Description</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {localRules.map((rule) => (
                  <tr key={rule.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50">
                    <td className="py-2.5 px-3 font-semibold text-slate-900 dark:text-white">
                      {rule.name}
                    </td>
                    <td className="py-2.5 px-3 font-mono uppercase text-[10px] text-slate-500">
                      {rule.criterion}
                    </td>
                    <td className="py-2.5 px-3 font-mono">
                      <input
                        type="number"
                        value={rule.minScore}
                        onChange={(e) => handleRuleChange(rule.id, 'minScore', parseFloat(e.target.value))}
                        className="w-16 p-1 border rounded text-xs text-center border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 font-mono"
                      />
                    </td>
                    <td className="py-2.5 px-3 font-mono">
                      <input
                        type="number"
                        value={rule.maxScore}
                        onChange={(e) => handleRuleChange(rule.id, 'maxScore', parseFloat(e.target.value))}
                        className="w-16 p-1 border rounded text-xs text-center border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 font-mono"
                      />
                    </td>
                    <td className="py-2.5 px-3 font-mono">
                      <input
                        type="number"
                        value={rule.waiverPercentage}
                        onChange={(e) => handleRuleChange(rule.id, 'waiverPercentage', parseInt(e.target.value, 10))}
                        className="w-14 p-1 border rounded text-xs text-center font-bold text-amber-600 border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 font-mono"
                      />
                      %
                    </td>
                    <td className="py-2.5 px-3">
                      <button
                        type="button"
                        onClick={() => handleRuleChange(rule.id, 'isActive', !rule.isActive)}
                        className={`px-2 py-0.5 rounded text-[10px] font-semibold transition-colors ${
                          rule.isActive
                            ? 'bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300'
                            : 'bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                        }`}
                      >
                        {rule.isActive ? 'Active' : 'Disabled'}
                      </button>
                    </td>
                    <td className="py-2.5 px-3 text-slate-500 text-[11px] max-w-xs truncate">
                      {rule.description}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 3: Users */}
      {activeTab === 'users' && (
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              Registered Applicants Roster
            </h3>
            <span className="text-xs text-slate-500 font-mono">
              Masked Identifiers · UIDAI DPDP Compliance
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-600 dark:text-slate-400 uppercase font-semibold text-[11px] border-y border-slate-200 dark:border-slate-800">
                <tr>
                  <th className="py-2.5 px-3">Student Name</th>
                  <th className="py-2.5 px-3">Registration No</th>
                  <th className="py-2.5 px-3">Program</th>
                  <th className="py-2.5 px-3 font-mono">LPUNEST</th>
                  <th className="py-2.5 px-3 font-mono">12th Marks</th>
                  <th className="py-2.5 px-3">Awarded Waiver</th>
                  <th className="py-2.5 px-3">Verification</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {students.map((std) => {
                  const hasFlagged = std.documents.some((d) => d.status === 'flagged');
                  const hasRejected = std.documents.some((d) => d.status === 'rejected');

                  return (
                    <tr key={std.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50">
                      <td className="py-2.5 px-3 font-semibold text-slate-900 dark:text-white">
                        {std.fullName}
                      </td>
                      <td className="py-2.5 px-3 font-mono text-slate-600 dark:text-slate-400">
                        {std.registrationNo}
                      </td>
                      <td className="py-2.5 px-3 text-slate-600 dark:text-slate-300">
                        {std.program}
                      </td>
                      <td className="py-2.5 px-3 font-mono font-semibold">
                        {std.lpunestScore}/100
                      </td>
                      <td className="py-2.5 px-3 font-mono font-semibold">
                        {std.twelfthMarks}%
                      </td>
                      <td className="py-2.5 px-3 font-mono font-bold text-emerald-600 dark:text-emerald-400">
                        {std.scholarshipCalculation.finalPercentage}% (Cat {std.scholarshipCalculation.finalPercentage >= 50 ? '1' : std.scholarshipCalculation.finalPercentage >= 40 ? '2' : '3'})
                      </td>
                      <td className="py-2.5 px-3">
                        {hasRejected ? (
                          <span className="text-red-600 font-semibold">Action Required (Rejected)</span>
                        ) : hasFlagged ? (
                          <span className="text-amber-600 font-semibold">Officer Queue</span>
                        ) : (
                          <span className="text-emerald-600 font-semibold">Auto-Verified</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 4: Audit Log Trail */}
      {activeTab === 'audit' && (
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Lock className="w-4 h-4 text-emerald-500" />
                <span>Immutable System Audit Trail</span>
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Every AI check, officer adjudication, and rule deployment is cryptographically timestamped.
              </p>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-600 dark:text-slate-400 uppercase font-semibold text-[11px] border-y border-slate-200 dark:border-slate-800">
                <tr>
                  <th className="py-2.5 px-3">Timestamp (UTC)</th>
                  <th className="py-2.5 px-3">Actor / Agent</th>
                  <th className="py-2.5 px-3">Action Type</th>
                  <th className="py-2.5 px-3">Target Applicant</th>
                  <th className="py-2.5 px-3 font-mono">Confidence</th>
                  <th className="py-2.5 px-3">Audit Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-[11px]">
                {auditLogs.map((log) => (
                  <tr key={log.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50">
                    <td className="py-2 px-3 font-mono text-slate-500">
                      {new Date(log.timestamp).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })}
                    </td>
                    <td className="py-2 px-3 font-medium text-slate-800 dark:text-slate-200">
                      {log.actor}
                    </td>
                    <td className="py-2 px-3 font-mono font-semibold">
                      <span className={log.action.includes('REJECT') ? 'text-red-600' : log.action.includes('FLAG') ? 'text-amber-600' : 'text-emerald-600'}>
                        {log.action}
                      </span>
                    </td>
                    <td className="py-2 px-3 font-semibold text-slate-900 dark:text-white">
                      {log.targetStudent}
                    </td>
                    <td className="py-2 px-3 font-mono font-bold">
                      {log.confidenceScore !== undefined ? `${log.confidenceScore}%` : 'N/A'}
                    </td>
                    <td className="py-2 px-3 text-slate-600 dark:text-slate-400 max-w-sm">
                      {log.details}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

