import React, { useState } from 'react';
import {
  ShieldAlert,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  ZoomIn,
  Eye,
  FileText,
  User,
  ArrowRight,
  Sparkles,
  History,
  Send,
  CornerDownRight
} from 'lucide-react';

export const OfficerPortal = ({
  students,
  onUpdateDocumentStatus,
  auditLogs,
}) => {
  // Aggregate all flagged and rejected documents across applicants
  const allFlaggedDocs = [];
  students.forEach((s) => {
    s.documents.forEach((d) => {
      if (d.status === 'flagged' || d.status === 'rejected') {
        allFlaggedDocs.push({ student: s, doc: d });
      }
    });
  });

  const [selectedItem, setSelectedItem] = useState(allFlaggedDocs[0] || null);

  const [filterType, setFilterType] = useState('all');
  const [officerRemarks, setOfficerRemarks] = useState('');
  const [actionSuccessMsg, setActionSuccessMsg] = useState('');
  const [zoomLevel, setZoomLevel] = useState(100);
  const [showTamperHeatmap, setShowTamperHeatmap] = useState(true);

  // Filtered queue
  const filteredQueue = allFlaggedDocs.filter((item) => {
    if (filterType === 'flagged') return item.doc.status === 'flagged';
    if (filterType === 'rejected') return item.doc.status === 'rejected';
    if (filterType === 'tamper') return item.doc.tamperDetected;
    return true;
  });

  const handleAction = (status) => {
    if (!selectedItem) return;
    const finalRemarks =
      officerRemarks.trim() ||
      (status === 'verified'
        ? 'Approved by Verification Officer after verifying name variant & authentic security marks.'
        : 'Rejected by Officer: Defective or inconsistent documentation.');

    onUpdateDocumentStatus(selectedItem.student.id, selectedItem.doc.id, status, finalRemarks);
    setActionSuccessMsg(`Document "${selectedItem.doc.title}" for ${selectedItem.student.fullName} marked as ${status.toUpperCase()}.`);
    setOfficerRemarks('');

    // Update local selection
    const nextItem = filteredQueue.find(
      (i) => i.doc.id !== selectedItem.doc.id
    );
    setSelectedItem(nextItem || null);

    setTimeout(() => {
      setActionSuccessMsg('');
    }, 4000);
  };

  return (
    <div className="space-y-6">
      {/* Officer Header */}
      <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="text-xs uppercase tracking-wider font-semibold text-amber-600 dark:text-amber-400">
            Admissions Document Verification Division
          </div>
          <h1 className="text-xl font-bold text-slate-900 dark:text-white mt-0.5">
            Verification Officer Adjudication Workbench
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Review uncertain and flagged student documents. Compare original scans against extracted OCR and application records side-by-side.
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <div className="p-2.5 rounded-lg bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/60 text-xs">
            <span className="text-slate-500">Flagged Queue:</span>{' '}
            <strong className="text-amber-700 dark:text-amber-400 font-mono text-sm">{allFlaggedDocs.length} Cases</strong>
          </div>
        </div>
      </div>

      {actionSuccessMsg && (
        <div className="p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 text-xs text-emerald-800 dark:text-emerald-200 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
          <span>{actionSuccessMsg}</span>
        </div>
      )}

      {/* Main Workspace Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Queue Column (4 cols) */}
        <div className="lg:col-span-4 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-slate-900 dark:text-white">
              Flagged Document Queue
            </h2>
            <span className="text-xs font-mono text-slate-500">
              {filteredQueue.length} Pending
            </span>
          </div>

          {/* Filter Bar */}
          <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 text-xs">
            <button
              onClick={() => setFilterType('all')}
              className={`px-2.5 py-1 rounded-md transition-colors ${
                filterType === 'all'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs font-semibold'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              All
            </button>
            <button
              onClick={() => setFilterType('flagged')}
              className={`px-2.5 py-1 rounded-md transition-colors ${
                filterType === 'flagged'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs font-semibold'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              Flagged (Med)
            </button>
            <button
              onClick={() => setFilterType('tamper')}
              className={`px-2.5 py-1 rounded-md transition-colors ${
                filterType === 'tamper'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs font-semibold'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              Tamper Alert
            </button>
            <button
              onClick={() => setFilterType('rejected')}
              className={`px-2.5 py-1 rounded-md transition-colors ${
                filterType === 'rejected'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs font-semibold'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              Rejected
            </button>
          </div>

          {/* Queue List */}
          <div className="space-y-2.5 max-h-[640px] overflow-y-auto pr-1">
            {filteredQueue.length === 0 ? (
              <div className="p-8 text-center border rounded-xl border-dashed border-slate-200 dark:border-slate-800 text-xs text-slate-500">
                No documents matching this filter criteria.
              </div>
            ) : (
              filteredQueue.map(({ student, doc }) => {
                const isSelected = selectedItem?.doc.id === doc.id;
                return (
                  <div
                    key={doc.id}
                    onClick={() => setSelectedItem({ student, doc })}
                    className={`p-3.5 rounded-xl border text-xs cursor-pointer transition-all ${
                      isSelected
                        ? 'border-amber-500 bg-amber-50/40 dark:bg-amber-950/20 shadow-xs'
                        : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 bg-white dark:bg-slate-900'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="font-semibold text-slate-900 dark:text-white">
                          {student.fullName}
                        </div>
                        <div className="text-[11px] font-mono text-slate-500">
                          Reg: {student.registrationNo} · {student.program.split(' ')[0]}
                        </div>
                      </div>
                      <div className="text-right">
                        <span className="font-mono font-bold text-slate-800 dark:text-slate-200">
                          {doc.confidenceScore}%
                        </span>
                        <div className="text-[10px] text-slate-400">Confidence</div>
                      </div>
                    </div>

                    <div className="mt-2 text-[11px] font-medium text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                      <FileText className="w-3.5 h-3.5 text-amber-500" />
                      <span>{doc.title}</span>
                    </div>

                    <div className="mt-1 text-[11px] text-slate-500 dark:text-slate-400 line-clamp-2">
                      {doc.aiSummary}
                    </div>

                    <div className="mt-2.5 pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-[10px] text-slate-400">
                      <span>{doc.tamperDetected ? '⚠️ Tamper Detected' : 'Name / OCR Variance'}</span>
                      <span className="font-semibold text-amber-600 dark:text-amber-400">Inspect →</span>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Right: Side-by-Side Review Workbench (8 cols) */}
        <div className="lg:col-span-8 space-y-4">
          {selectedItem ? (
            <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-6 shadow-xs space-y-6">
              {/* Workbench Header */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-200 dark:border-slate-800 gap-4">
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-base font-bold text-slate-900 dark:text-white">
                      Side-by-Side Verification: {selectedItem.doc.title}
                    </h3>
                    <span className="px-2 py-0.5 rounded text-[11px] font-mono font-bold bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300">
                      {selectedItem.doc.confidenceScore}% Confidence
                    </span>
                  </div>
                  <div className="text-xs text-slate-500 mt-1 flex items-center gap-3">
                    <span>Applicant: <strong>{selectedItem.student.fullName}</strong></span>
                    <span>·</span>
                    <span className="font-mono">Reg: {selectedItem.student.registrationNo}</span>
                    <span>·</span>
                    <span>{selectedItem.student.program}</span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-xs font-mono text-slate-400">
                    File: {selectedItem.doc.fileName}
                  </span>
                </div>
              </div>

              {/* Side-by-Side Comparison Container */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Column A: Document Simulated Scan Canvas */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs font-semibold text-slate-700 dark:text-slate-300">
                    <span>Original Document Preview</span>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setShowTamperHeatmap(!showTamperHeatmap)}
                        className={`px-2 py-0.5 rounded text-[10px] font-semibold transition-colors cursor-pointer ${
                          showTamperHeatmap
                            ? 'bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300 border border-amber-300 dark:border-amber-700'
                            : 'bg-slate-100 dark:bg-slate-800 text-slate-500'
                        }`}
                      >
                        Tamper Heatmap {showTamperHeatmap ? 'ON' : 'OFF'}
                      </button>
                      <button
                        type="button"
                        onClick={() => setZoomLevel((z) => (z >= 150 ? 100 : z + 25))}
                        className="px-2 py-0.5 rounded text-[10px] bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-mono hover:bg-slate-200 cursor-pointer"
                      >
                        {zoomLevel}% Zoom
                      </button>
                    </div>
                  </div>

                  <div className="border border-slate-300 dark:border-slate-700 rounded-lg p-4 bg-slate-50 dark:bg-slate-950 font-mono text-[11px] text-slate-800 dark:text-slate-200 space-y-3 min-h-[340px] relative overflow-auto shadow-inner">
                    <div style={{ transform: `scale(${zoomLevel / 100})`, transformOrigin: 'top left', width: `${100 / (zoomLevel / 100)}%` }} className="space-y-3 transition-transform">
                    {/* Watermark / Seal */}
                    <div className="text-center border-b border-slate-300 dark:border-slate-800 pb-2">
                      <div className="font-bold text-xs uppercase tracking-wider text-slate-900 dark:text-white">
                        {selectedItem.doc.extractedData.institutionOrBoard || 'CENTRAL BOARD OF SECONDARY EDUCATION'}
                      </div>
                      <div className="text-[10px] text-slate-500">
                        Senior School Certificate Examination (Class XII)
                      </div>
                    </div>

                    <div className="space-y-1.5 pt-1">
                      <div className="flex justify-between">
                        <span className="text-slate-500">Candidate Name:</span>
                        <span className={`font-bold ${selectedItem.doc.checks.some(c => !c.passed && c.name.includes('Name')) ? 'bg-amber-200 dark:bg-amber-900/60 px-1 rounded' : ''}`}>
                          {selectedItem.doc.extractedData.candidateName || selectedItem.student.fullName}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500">Roll No:</span>
                        <span>{selectedItem.doc.extractedData.rollNumber || selectedItem.student.registrationNo}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500">Date of Birth:</span>
                        <span>{selectedItem.student.dob}</span>
                      </div>
                    </div>

                    {/* Subject Marks Table */}
                    <div className="border border-slate-200 dark:border-slate-800 rounded p-2 bg-white dark:bg-slate-900 space-y-1 text-[10px]">
                      <div className="flex justify-between font-bold border-b border-slate-200 dark:border-slate-800 pb-1">
                        <span>Subject</span>
                        <span>Marks</span>
                      </div>
                      <div className="flex justify-between"><span>English Core</span><span>89</span></div>
                      <div className="flex justify-between"><span>Physics</span><span>88</span></div>
                      <div className="flex justify-between"><span>Chemistry</span><span>87</span></div>
                      <div className="flex justify-between">
                        <span>Mathematics</span>
                        <span className={selectedItem.doc.tamperDetected ? 'bg-red-200 dark:bg-red-950 font-bold text-red-700 px-1 rounded' : ''}>
                          {selectedItem.doc.tamperDetected ? '94 (Altered!)' : '85'}
                        </span>
                      </div>
                      <div className="flex justify-between border-t border-slate-200 dark:border-slate-800 pt-1 font-bold">
                        <span>Aggregate %:</span>
                        <span className={selectedItem.doc.tamperDetected ? 'text-red-600' : ''}>
                          {selectedItem.doc.extractedData.marksOrPercentile || `${selectedItem.student.twelfthMarks}%`}
                        </span>
                      </div>
                    </div>

                    <div className="flex justify-between items-center text-[10px] text-slate-400 pt-2 border-t border-slate-200 dark:border-slate-800">
                      <span>Certified Authenticated Copy</span>
                      <span>Registrar Sign [✓]</span>
                    </div>

                    {selectedItem.doc.tamperDetected && (
                      <div className="p-2 rounded bg-red-100 dark:bg-red-950/60 border border-red-300 dark:border-red-800 text-[11px] text-red-800 dark:text-red-300">
                        🚨 AI Tamper Sensor: Glyph alteration detected in marks section.
                      </div>
                    )}
                    </div>
                  </div>
                </div>

                {/* Column B: Extracted Fields vs Declared Application Values */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs font-semibold text-slate-700 dark:text-slate-300">
                    <span>Field-by-Field Cross Check</span>
                    <span className="text-[10px] text-slate-400">OCR vs Form</span>
                  </div>

                  <div className="border border-slate-200 dark:border-slate-800 rounded-lg overflow-hidden text-xs">
                    <table className="w-full text-left">
                      <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-600 dark:text-slate-400 text-[11px] uppercase font-semibold border-b border-slate-200 dark:border-slate-800">
                        <tr>
                          <th className="py-2 px-3">Field</th>
                          <th className="py-2 px-3">Declared</th>
                          <th className="py-2 px-3">Extracted</th>
                          <th className="py-2 px-3">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-[11px]">
                        <tr>
                          <td className="py-2 px-3 font-medium text-slate-500">Name</td>
                          <td className="py-2 px-3 font-semibold text-slate-900 dark:text-white">
                            {selectedItem.student.fullName}
                          </td>
                          <td className="py-2 px-3 font-mono font-medium">
                            {selectedItem.doc.extractedData.candidateName || selectedItem.student.fullName}
                          </td>
                          <td className="py-2 px-3">
                            {selectedItem.doc.extractedData.candidateName !== selectedItem.student.fullName && selectedItem.doc.extractedData.candidateName ? (
                              <span className="text-amber-600 dark:text-amber-400 font-bold">Variance</span>
                            ) : (
                              <span className="text-emerald-600">Match</span>
                            )}
                          </td>
                        </tr>

                        <tr>
                          <td className="py-2 px-3 font-medium text-slate-500">Roll No</td>
                          <td className="py-2 px-3 font-mono">{selectedItem.student.registrationNo}</td>
                          <td className="py-2 px-3 font-mono">
                            {selectedItem.doc.extractedData.rollNumber || selectedItem.student.registrationNo}
                          </td>
                          <td className="py-2 px-3 text-emerald-600">Match</td>
                        </tr>

                        <tr>
                          <td className="py-2 px-3 font-medium text-slate-500">Marks / Score</td>
                          <td className="py-2 px-3 font-mono font-bold">{selectedItem.student.twelfthMarks}%</td>
                          <td className="py-2 px-3 font-mono">
                            {selectedItem.doc.extractedData.marksOrPercentile || `${selectedItem.student.twelfthMarks}%`}
                          </td>
                          <td className="py-2 px-3">
                            {selectedItem.doc.tamperDetected ? (
                              <span className="text-red-600 font-bold">Discrepancy</span>
                            ) : (
                              <span className="text-emerald-600">Verified</span>
                            )}
                          </td>
                        </tr>

                        <tr>
                          <td className="py-2 px-3 font-medium text-slate-500">DOB</td>
                          <td className="py-2 px-3 font-mono">{selectedItem.student.dob}</td>
                          <td className="py-2 px-3 font-mono">
                            {selectedItem.doc.extractedData.dob || selectedItem.student.dob}
                          </td>
                          <td className="py-2 px-3 text-emerald-600">Match</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>

                  {/* AI Diagnosis */}
                  <div className="p-3.5 rounded-lg bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 text-xs space-y-1.5">
                    <div className="flex items-center gap-1.5 text-amber-700 dark:text-amber-400 font-bold text-xs">
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>Gemini 3.8 Flash Diagnostic Note</span>
                    </div>
                    <p className="text-slate-600 dark:text-slate-400 leading-relaxed text-[11px]">
                      {selectedItem.doc.aiSummary}
                    </p>
                    {selectedItem.doc.tamperDetails && (
                      <p className="text-red-600 dark:text-red-400 text-[11px] font-mono">
                        {selectedItem.doc.tamperDetails}
                      </p>
                    )}
                  </div>
                </div>
              </div>

              {/* Action Console */}
              <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40 space-y-3">
                <div className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                  Officer Adjudication & Remarks
                </div>

                <div>
                  <textarea
                    rows={2}
                    value={officerRemarks}
                    onChange={(e) => setOfficerRemarks(e.target.value)}
                    placeholder="Enter formal verification notes (e.g., 'Name variation verified with secondary matriculation card', or 'Invalid document quality - rejected')..."
                    className="w-full text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 p-2.5 text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-amber-500"
                  />
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                  <div className="flex items-center gap-2 text-xs">
                    <button
                      type="button"
                      onClick={() => setOfficerRemarks('Name abbreviation variance permissible under university admission circular 2026.')}
                      className="text-[11px] text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 underline"
                    >
                      Preset: Name Permissible
                    </button>
                    <span>·</span>
                    <button
                      type="button"
                      onClick={() => setOfficerRemarks('Severe tamper in marks column. Document rejected per fraud policy.')}
                      className="text-[11px] text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 underline"
                    >
                      Preset: Fraud Reject
                    </button>
                  </div>

                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => handleAction('rejected')}
                      className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white font-semibold text-xs rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer"
                    >
                      <XCircle className="w-3.5 h-3.5" />
                      <span>Reject Document</span>
                    </button>

                    <button
                      onClick={() => handleAction('verified')}
                      className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Approve & Verify</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="p-12 text-center bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-500 text-xs">
              Select a document from the queue to start side-by-side inspection.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

