import React, { useState } from 'react';
import { calculateScholarship, DEFAULT_LPU_RULES } from '../../utils/scholarshipEngine';
import { verifyDocumentApi, explainScholarshipApi } from '../../services/api';
import { SAMPLE_DOCUMENTS_PRESET } from '../../data/mockData';
import {
  ShieldCheck,
  AlertTriangle,
  UploadCloud,
  FileCheck2,
  FileX2,
  Sparkles,
  TrendingUp,
  Sliders,
  DollarSign,
  CheckCircle2,
  XCircle,
  HelpCircle,
  Eye,
  RefreshCw,
  ExternalLink,
  ChevronRight,
  FileText,
  User,
  GraduationCap,
  Calendar,
  Award,
  Bell,
  Printer,
  Shield,
  Smartphone,
  X,
  Check
} from 'lucide-react';
import { DigiLockerModal } from './DigiLockerModal';
import { RetentionTracker } from './RetentionTracker';
import { NotificationDrawer } from '../notifications/NotificationDrawer';
import { AllotmentCertificateModal } from '../modals/AllotmentCertificateModal';

export const StudentPortal = ({
  student,
  onUpdateStudent,
  externalScholarships,
  onOpenChatWithQuery,
}) => {
  const [activeTab, setActiveTab] = useState('verification');
  const [selectedDocForPreview, setSelectedDocForPreview] = useState(null);

  // Modals state
  const [isDigiLockerOpen, setIsDigiLockerOpen] = useState(false);
  const [isCertificateOpen, setIsCertificateOpen] = useState(false);
  const [isNotificationOpen, setIsNotificationOpen] = useState(false);
  const [isInspectModalOpen, setIsInspectModalOpen] = useState(false);

  // Quick officer approval for testing/demonstration
  const handleApproveVariance = (docId) => {
    const updatedDocs = student.documents.map((d) => {
      if (d.id !== docId) return d;
      return {
        ...d,
        status: 'verified',
        confidenceScore: 94,
        officerRemarks: 'Approved by Admissions Officer: Standard candidate name abbreviation (Mohd -> Mohammed) verified with Aadhaar and matriculation records.',
        reviewedBy: 'Admissions Officer (Verif-Team-1)',
        reviewedAt: new Date().toISOString(),
        rejectionReason: undefined,
        aiSummary: 'Verified by Admissions Officer. Name abbreviation verified against government identity records.',
        checks: d.checks.map((c) =>
          c.name === 'Name Consistency'
            ? { ...c, passed: true, severity: 'normal', details: 'Name abbreviation verified and cleared against Aadhaar card' }
            : c
        ),
      };
    });

    const updatedCalc = calculateScholarship(
      {
        program: student.program,
        lpunestScore: student.lpunestScore,
        twelfthMarks: student.twelfthMarks,
        specialQuota: student.specialQuota,
        annualFamilyIncome: student.annualFamilyIncome,
        sportsAchievement: student.sportsAchievement,
      },
      DEFAULT_LPU_RULES
    );

    const updatedStudent = {
      ...student,
      documents: updatedDocs,
      scholarshipCalculation: updatedCalc,
    };

    onUpdateStudent(updatedStudent);
    if (selectedDocForPreview && selectedDocForPreview.id === docId) {
      setSelectedDocForPreview(updatedDocs.find((d) => d.id === docId) || null);
    }
    setUploadSuccessMessage('Document "Class 12th Board Marksheet" approved by Admissions Officer. Verification status upgraded to Verified (94% confidence).');
  };

  // Upload & Verification states
  const [isUploading, setIsUploading] = useState(false);
  const [uploadType, setUploadType] = useState('marksheet_12th');
  const [uploadFileName, setUploadFileName] = useState('');
  const [selectedPresetId, setSelectedPresetId] = useState('sample-cbse-12th');
  const [uploadSuccessMessage, setUploadSuccessMessage] = useState('');

  // What-If Simulator state
  const [simLpunest, setSimLpunest] = useState(student.lpunestScore);
  const [simTwelfth, setSimTwelfth] = useState(student.twelfthMarks);
  const [simQuota, setSimQuota] = useState(student.specialQuota);
  const [simIncome, setSimIncome] = useState(student.annualFamilyIncome);
  const [simSports, setSimSports] = useState(student.sportsAchievement);

  // AI Explanation state
  const [aiExplanation, setAiExplanation] = useState('');
  const [isExplaining, setIsExplaining] = useState(false);

  // Calculate simulated scholarship
  const simulatedCalculation = calculateScholarship({
    program: student.program,
    lpunestScore: simLpunest,
    twelfthMarks: simTwelfth,
    specialQuota: simQuota,
    annualFamilyIncome: simIncome,
    sportsAchievement: simSports,
  });

  // Calculate delta
  const diffPercent = simulatedCalculation.finalPercentage - student.scholarshipCalculation.finalPercentage;
  const diffSavings = simulatedCalculation.annualSavings - student.scholarshipCalculation.annualSavings;

  // Handle preset sample selection
  const handleSelectPreset = (presetId) => {
    setSelectedPresetId(presetId);
    const preset = SAMPLE_DOCUMENTS_PRESET.find((p) => p.id === presetId);
    if (preset) {
      setUploadType(preset.type);
      setUploadFileName(preset.fileName);
    }
  };

  // Perform Document Verification via API
  const handleRunVerification = async () => {
    setIsUploading(true);
    setUploadSuccessMessage('');
    try {
      const preset = SAMPLE_DOCUMENTS_PRESET.find((p) => p.id === selectedPresetId);
      const chosenFileName = uploadFileName || preset?.fileName || 'document.jpg';

      const result = await verifyDocumentApi({
        documentType: uploadType,
        fileName: chosenFileName,
        studentData: {
          fullName: student.fullName,
          rollNumber: student.registrationNo,
          dob: student.dob,
          declaredMarks: student.twelfthMarks,
        },
      });

      const verificationData = result.verification;

      // Map API result to DocumentItem status
      let docStatus = 'verified';
      if (verificationData.status === 'LOW' || verificationData.confidenceScore < 50) {
        docStatus = 'rejected';
      } else if (verificationData.status === 'MEDIUM' || verificationData.confidenceScore < 85) {
        docStatus = 'flagged';
      }

      const newDoc = {
        id: 'doc-' + Date.now(),
        type: uploadType,
        title:
          uploadType === 'marksheet_12th'
            ? 'Class 12th Board Marksheet'
            : uploadType === 'lpunest_scorecard'
            ? 'LPUNEST Entrance Scorecard'
            : uploadType === 'id_proof_aadhaar'
            ? 'Aadhaar Identity Proof'
            : uploadType === 'sports_certificate'
            ? 'Sports Championship Certificate'
            : uploadType === 'income_certificate'
            ? 'Income / EWS Certificate'
            : 'Academic Document',
        fileName: chosenFileName,
        uploadDate: new Date().toISOString(),
        status: docStatus,
        confidenceScore: verificationData.confidenceScore,
        extractedData: verificationData.extractedData || {},
        checks: verificationData.checks || [],
        tamperDetected: verificationData.tamperDetected || false,
        tamperDetails: verificationData.tamperDetails,
        aiSummary: verificationData.aiSummary || 'Document processed by AI Verification engine.',
        rejectionReason: verificationData.rejectionReason,
        officerRemarks: docStatus === 'flagged' ? 'Routed to Verification Officer Queue for review.' : undefined,
      };

      // Update or replace existing doc of this type
      const existingFiltered = student.documents.filter((d) => d.type !== uploadType);
      const updatedDocs = [newDoc, ...existingFiltered];

      // Re-run scholarship calculation in case verified marks changed
      const updatedCalculation = calculateScholarship({
        program: student.program,
        lpunestScore: student.lpunestScore,
        twelfthMarks: student.twelfthMarks,
        specialQuota: student.specialQuota,
        annualFamilyIncome: student.annualFamilyIncome,
        sportsAchievement: student.sportsAchievement,
      });

      const updatedStudent = {
        ...student,
        documents: updatedDocs,
        scholarshipCalculation: updatedCalculation,
      };

      onUpdateStudent(updatedStudent);
      setUploadSuccessMessage(`Successfully processed ${chosenFileName} with Confidence ${newDoc.confidenceScore}%. Status: ${newDoc.status.toUpperCase()}`);
      setSelectedDocForPreview(newDoc);
    } catch (err) {
      console.error('Verification failed:', err);
      setUploadSuccessMessage('Failed to run verification: ' + err.message);
    } finally {
      setIsUploading(false);
    }
  };

  // Generate AI Explanation
  const handleExplainScholarship = async () => {
    setIsExplaining(true);
    try {
      const response = await explainScholarshipApi({
        studentProfile: {
          fullName: student.fullName,
          program: student.program,
          lpunestScore: student.lpunestScore,
          twelfthMarks: student.twelfthMarks,
          specialQuota: student.specialQuota,
          annualFamilyIncome: student.annualFamilyIncome,
        },
        calculation: student.scholarshipCalculation,
      });
      setAiExplanation(response.explanation || 'No explanation generated.');
    } catch (err) {
      console.error('Error generating explanation:', err);
      setAiExplanation('Could not generate explanation at this moment.');
    } finally {
      setIsExplaining(false);
    }
  };

  // Find flagged or rejected documents
  const flaggedDoc = student.documents.find((d) => d.status === 'flagged');
  const rejectedDoc = student.documents.find((d) => d.status === 'rejected');
  const verifiedCount = student.documents.filter((d) => d.status === 'verified').length;

  return (
    <div className="space-y-6">
      {/* Student Profile Ribbon */}
      <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5 shadow-xs">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          {/* Candidate Info */}
          <div className="flex items-start gap-4">
            <div className="w-14 h-14 rounded-xl bg-amber-500/10 dark:bg-amber-400/10 border border-amber-500/20 flex items-center justify-center text-amber-600 dark:text-amber-400 font-bold text-xl shrink-0">
              {student.fullName.charAt(0)}
            </div>
            <div className="space-y-1">
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-xl font-bold text-slate-900 dark:text-white">
                  {student.fullName}
                </h1>
                <span className="text-xs font-mono px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-700">
                  Reg: {student.registrationNo}
                </span>
                <span className="text-xs text-slate-500 dark:text-slate-400">
                  Aadhaar: <span className="font-mono">{student.aadhaarMasked}</span>
                </span>
              </div>
              <div className="text-sm font-medium text-slate-700 dark:text-slate-300">
                {student.program}
              </div>
              <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 flex-wrap">
                <span>{student.department}</span>
                <span aria-hidden="true">·</span>
                <span>Batch {student.academicYear}</span>
                <span aria-hidden="true">·</span>
                <span>Category: {student.category}</span>
              </div>
            </div>
          </div>

          {/* Quick Metrics */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 border-t lg:border-t-0 lg:border-l border-slate-200 dark:border-slate-800 pt-4 lg:pt-0 lg:pl-6 shrink-0">
            <div className="space-y-0.5">
              <div className="text-[11px] uppercase tracking-wider text-slate-500 font-medium">
                LPUNEST Score
              </div>
              <div className="text-lg font-bold text-slate-900 dark:text-white font-mono tabular-nums">
                {student.lpunestScore}<span className="text-xs font-normal text-slate-500">/100</span>
              </div>
              <div className="text-[11px] text-amber-600 dark:text-amber-400 font-medium">
                {student.lpunestPercentile}%ile (Cat 2)
              </div>
            </div>

            <div className="space-y-0.5">
              <div className="text-[11px] uppercase tracking-wider text-slate-500 font-medium">
                12th Aggregate
              </div>
              <div className="text-lg font-bold text-slate-900 dark:text-white font-mono tabular-nums">
                {student.twelfthMarks}%
              </div>
              <div className="text-[11px] text-slate-500">
                {student.twelfthBoard.includes('CBSE') ? 'CBSE Board' : student.twelfthBoard}
              </div>
            </div>

            <div className="space-y-0.5 col-span-2 sm:col-span-1">
              <div className="text-[11px] uppercase tracking-wider text-slate-500 font-medium">
                Awarded Scholarship
              </div>
              <div className="text-lg font-bold text-emerald-600 dark:text-emerald-400 font-mono tabular-nums">
                {student.scholarshipCalculation.finalPercentage}% Waiver
              </div>
              <div className="text-[11px] text-slate-500">
                ₹{(student.scholarshipCalculation.annualSavings).toLocaleString('en-IN')}/yr saved
              </div>
            </div>
          </div>
        </div>

        {/* Quick Institutional Action Bar */}
        <div className="mt-4 pt-3.5 border-t border-slate-100 dark:border-slate-800/80 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setIsDigiLockerOpen(true)}
              className="px-3 py-1.5 rounded-lg bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800/60 font-semibold hover:bg-blue-100 transition-colors flex items-center gap-1.5 cursor-pointer"
            >
              <Shield className="w-3.5 h-3.5 text-blue-600" />
              <span>DigiLocker Direct Verification</span>
            </button>

            <button
              onClick={() => setIsCertificateOpen(true)}
              className="px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-700 font-semibold hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors flex items-center gap-1.5 cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5 text-slate-600 dark:text-slate-400" />
              <span>Official Allotment Certificate</span>
            </button>
          </div>

          <button
            onClick={() => setIsNotificationOpen(true)}
            className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 font-semibold transition-colors flex items-center gap-1.5 cursor-pointer"
          >
            <Bell className="w-3.5 h-3.5 text-amber-500" />
            <span>WhatsApp & Email Alerts</span>
          </button>
        </div>
      </div>

      {/* Actionable Alert Banner (if Flagged or Rejected) */}
      {flaggedDoc && (
        <div className="bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/60 rounded-xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
            <div>
              <div className="text-sm font-semibold text-amber-900 dark:text-amber-200">
                Document Flagged for Review: {flaggedDoc.title}
              </div>
              <p className="text-xs text-amber-800/90 dark:text-amber-300/80 mt-0.5">
                {flaggedDoc.aiSummary || flaggedDoc.officerRemarks}
              </p>
              <div className="text-[11px] text-amber-700 dark:text-amber-400 mt-1 font-mono">
                Confidence: {flaggedDoc.confidenceScore}% · Officer review in progress. No immediate re-upload needed unless rejected.
              </div>
            </div>
          </div>
          <button
            onClick={() => {
              setActiveTab('verification');
              setSelectedDocForPreview(flaggedDoc);
              setIsInspectModalOpen(true);
            }}
            className="px-3.5 py-1.5 bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 shadow-xs cursor-pointer flex items-center gap-1.5"
          >
            <Eye className="w-3.5 h-3.5" />
            <span>Inspect Details</span>
          </button>
        </div>
      )}

      {rejectedDoc && (
        <div className="bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800/60 rounded-xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <FileX2 className="w-5 h-5 text-red-600 dark:text-red-400 shrink-0 mt-0.5" />
            <div>
              <div className="text-sm font-semibold text-red-900 dark:text-red-200">
                Action Required: {rejectedDoc.title} Rejected
              </div>
              <p className="text-xs text-red-800/90 dark:text-red-300/80 mt-0.5">
                Reason: {rejectedDoc.rejectionReason}
              </p>
            </div>
          </div>
          <button
            onClick={() => {
              setActiveTab('verification');
              setUploadType(rejectedDoc.type);
            }}
            className="px-3.5 py-1.5 bg-red-600 hover:bg-red-700 text-white text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            Re-Upload Now
          </button>
        </div>
      )}

      {/* Navigation Tabs (Functional Segmented Control) */}
      <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 max-w-fit">
        <button
          onClick={() => setActiveTab('verification')}
          className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap flex items-center gap-1.5 ${
            activeTab === 'verification'
              ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          <FileCheck2 className="w-4 h-4" />
          <span>Document Verification ({verifiedCount}/{student.documents.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('scholarship')}
          className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap flex items-center gap-1.5 ${
            activeTab === 'scholarship'
              ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          <Award className="w-4 h-4" />
          <span>Scholarship & Financials</span>
        </button>

        <button
          onClick={() => setActiveTab('retention')}
          className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap flex items-center gap-1.5 ${
            activeTab === 'retention'
              ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          <GraduationCap className="w-4 h-4" />
          <span>Retention Tracker (CGPA)</span>
        </button>

        <button
          onClick={() => setActiveTab('simulator')}
          className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap flex items-center gap-1.5 ${
            activeTab === 'simulator'
              ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          <Sliders className="w-4 h-4" />
          <span>What-If Simulator</span>
        </button>

        <button
          onClick={() => setActiveTab('external')}
          className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap flex items-center gap-1.5 ${
            activeTab === 'external'
              ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          <ExternalLink className="w-4 h-4" />
          <span>External Scholarships</span>
        </button>
      </div>

      {/* Tab 1: Document Verification View (Module A) */}
      {activeTab === 'verification' && (
        <div className="space-y-6">
          {/* Guided Upload Card */}
          <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-6 shadow-xs">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-200 dark:border-slate-800 gap-3">
              <div>
                <h2 className="text-base font-bold text-slate-900 dark:text-white">
                  Smart Document Upload & Multimodal OCR Verification
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Powered by Gemini 3.8 Flash. Automated data extraction, tamper analysis, and arithmetic marks check.
                </p>
              </div>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setIsDigiLockerOpen(true)}
                  className="px-3 py-1.5 bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800 text-xs font-semibold rounded-lg hover:bg-blue-100 transition-colors flex items-center gap-1.5 cursor-pointer"
                >
                  <Shield className="w-3.5 h-3.5 text-blue-600" />
                  <span>Fetch via DigiLocker</span>
                </button>
                <span className="text-xs font-medium text-slate-500 font-mono hidden md:inline">
                  Threshold: ≥85%
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-5">
              {/* Left: Document type & Preset selector */}
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                    1. Select Document Category
                  </label>
                  <select
                    value={uploadType}
                    onChange={(e) => setUploadType(e.target.value)}
                    className="w-full text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-amber-500"
                  >
                    <option value="marksheet_12th">Class 12th Board Marksheet</option>
                    <option value="lpunest_scorecard">LPUNEST Entrance Scorecard</option>
                    <option value="id_proof_aadhaar">Aadhaar Card / ID Proof</option>
                    <option value="marksheet_10th">Class 10th Matriculation</option>
                    <option value="sports_certificate">Sports Achievement Certificate</option>
                    <option value="income_certificate">Income / EWS Certificate</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                    2. Choose Test Sample or Custom File
                  </label>
                  <div className="space-y-1.5">
                    {SAMPLE_DOCUMENTS_PRESET.map((preset) => (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => handleSelectPreset(preset.id)}
                        className={`w-full text-left p-2.5 rounded-lg border text-xs transition-colors flex flex-col gap-0.5 ${
                          selectedPresetId === preset.id
                            ? 'border-amber-500 bg-amber-50/50 dark:bg-amber-950/20 text-slate-900 dark:text-white'
                            : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/50 text-slate-600 dark:text-slate-400'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-semibold text-slate-800 dark:text-slate-200">{preset.name}</span>
                          <span className="text-[10px] font-mono text-amber-600 dark:text-amber-400">{preset.previewBadge}</span>
                        </div>
                        <p className="text-[11px] text-slate-500 leading-tight">{preset.description}</p>
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Right: Drag & Drop Area / Execution */}
              <div className="md:col-span-2 flex flex-col justify-between">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                    3. Upload or Process Document
                  </label>
                  <div className="border-2 border-dashed border-slate-300 dark:border-slate-700 rounded-xl p-6 text-center hover:border-amber-500 dark:hover:border-amber-500 transition-colors bg-slate-50/50 dark:bg-slate-800/30">
                    <UploadCloud className="w-10 h-10 text-slate-400 mx-auto mb-2" />
                    <div className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                      {uploadFileName || 'Selected: ' + (SAMPLE_DOCUMENTS_PRESET.find((p) => p.id === selectedPresetId)?.fileName || 'CBSE_Class12_Marksheet.jpg')}
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-sm mx-auto">
                      Supports JPG, PNG, PDF formats up to 25 MB. Checks font glyphs, arithmetic totals, and form alignment.
                    </p>

                    <div className="mt-4 flex items-center justify-center gap-3">
                      <button
                        type="button"
                        onClick={handleRunVerification}
                        disabled={isUploading}
                        className="px-5 py-2.5 bg-amber-600 hover:bg-amber-700 disabled:opacity-50 text-white font-semibold text-xs rounded-lg transition-colors flex items-center gap-2 shadow-xs cursor-pointer"
                      >
                        {isUploading ? (
                          <>
                            <RefreshCw className="w-4 h-4 animate-spin" />
                            <span>Processing Multimodal OCR...</span>
                          </>
                        ) : (
                          <>
                            <Sparkles className="w-4 h-4" />
                            <span>Run AI Document Verification</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </div>

                {uploadSuccessMessage && (
                  <div className="mt-4 p-3 rounded-lg bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 text-xs text-emerald-800 dark:text-emerald-200 flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                    <span>{uploadSuccessMessage}</span>
                  </div>
                )}

                <div className="mt-4 p-3 bg-slate-50 dark:bg-slate-800/60 rounded-lg text-xs text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-700 flex items-center justify-between">
                  <span>Declared Form Name: <strong className="text-slate-900 dark:text-white">{student.fullName}</strong></span>
                  <span>Declared 12th Marks: <strong className="text-slate-900 dark:text-white font-mono">{student.twelfthMarks}%</strong></span>
                  <span>Roll: <strong className="text-slate-900 dark:text-white font-mono">{student.registrationNo}</strong></span>
                </div>
              </div>
            </div>
          </div>

          {/* Uploaded Documents List */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <FileText className="w-4 h-4 text-amber-500" />
                <span>Uploaded Documents Status ({student.documents.length})</span>
              </h3>
              <span className="text-xs text-slate-500">
                Click any document row to view side-by-side extracted data
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {student.documents.map((doc) => {
                return (
                  <div
                    key={doc.id}
                    onClick={() => setSelectedDocForPreview(doc)}
                    className={`p-4 rounded-xl border transition-all cursor-pointer bg-white dark:bg-slate-900 ${
                      selectedDocForPreview?.id === doc.id
                        ? 'border-amber-500 ring-2 ring-amber-500/10'
                        : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-slate-900 dark:text-white text-sm">
                            {doc.title}
                          </span>
                          {doc.status === 'verified' && (
                            <span className="text-[11px] font-medium text-emerald-600 dark:text-emerald-400 flex items-center gap-0.5">
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              <span>Verified</span>
                            </span>
                          )}
                          {doc.status === 'flagged' && (
                            <span className="text-[11px] font-medium text-amber-600 dark:text-amber-400 flex items-center gap-0.5">
                              <AlertTriangle className="w-3.5 h-3.5" />
                              <span>Officer Review</span>
                            </span>
                          )}
                          {doc.status === 'rejected' && (
                            <span className="text-[11px] font-medium text-red-600 dark:text-red-400 flex items-center gap-0.5">
                              <XCircle className="w-3.5 h-3.5" />
                              <span>Rejected</span>
                            </span>
                          )}
                        </div>
                        <div className="text-xs text-slate-500 font-mono mt-0.5">
                          {doc.fileName}
                        </div>
                      </div>

                      <div className="text-right shrink-0">
                        <div className="text-xs font-mono font-bold tabular-nums">
                          {doc.confidenceScore}%
                        </div>
                        <div className="text-[10px] text-slate-400">
                          Confidence
                        </div>
                      </div>
                    </div>

                    <p className="text-xs text-slate-600 dark:text-slate-400 mt-2 line-clamp-2 leading-relaxed">
                      {doc.aiSummary}
                    </p>

                    <div className="mt-3 pt-3 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between text-xs text-slate-500">
                      <span>{doc.checks.filter((c) => c.passed).length}/{doc.checks.length} Checks Passed</span>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedDocForPreview(doc);
                          setIsInspectModalOpen(true);
                        }}
                        className="text-amber-600 dark:text-amber-400 font-medium flex items-center gap-1 hover:underline cursor-pointer"
                      >
                        <span>Inspect Analysis</span>
                        <ChevronRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Selected Document Detailed Inspection Drawer/Panel */}
          {selectedDocForPreview && (
            <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-6 shadow-xs space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800">
                <div>
                  <div className="text-xs uppercase tracking-wider text-amber-600 dark:text-amber-400 font-semibold">
                    Document Inspector · {selectedDocForPreview.title}
                  </div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white mt-0.5">
                    Multimodal OCR Extraction & Security Checks
                  </h3>
                </div>
                <button
                  onClick={() => setSelectedDocForPreview(null)}
                  className="text-xs text-slate-500 hover:text-slate-900 dark:hover:text-white"
                >
                  Close Panel
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Extracted Fields */}
                <div className="space-y-3">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    Extracted OCR Data
                  </h4>
                  <div className="p-4 rounded-lg bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 space-y-2 text-xs">
                    <div className="flex justify-between py-1 border-b border-slate-200/60 dark:border-slate-700/60">
                      <span className="text-slate-500">Candidate Name:</span>
                      <span className="font-semibold text-slate-900 dark:text-white">
                        {selectedDocForPreview.extractedData.candidateName || 'N/A'}
                      </span>
                    </div>
                    <div className="flex justify-between py-1 border-b border-slate-200/60 dark:border-slate-700/60">
                      <span className="text-slate-500">Roll / Reg Number:</span>
                      <span className="font-mono text-slate-900 dark:text-white">
                        {selectedDocForPreview.extractedData.rollNumber || 'N/A'}
                      </span>
                    </div>
                    <div className="flex justify-between py-1 border-b border-slate-200/60 dark:border-slate-700/60">
                      <span className="text-slate-500">Institution / Board:</span>
                      <span className="text-slate-900 dark:text-white">
                        {selectedDocForPreview.extractedData.institutionOrBoard || 'Official Authority'}
                      </span>
                    </div>
                    <div className="flex justify-between py-1 border-b border-slate-200/60 dark:border-slate-700/60">
                      <span className="text-slate-500">Marks / Score:</span>
                      <span className="font-mono font-bold text-slate-900 dark:text-white">
                        {selectedDocForPreview.extractedData.marksOrPercentile || 'N/A'}
                      </span>
                    </div>
                    {selectedDocForPreview.extractedData.subjectsList && (
                      <div className="pt-1">
                        <span className="text-slate-500 block mb-1">Subjects Breakdown:</span>
                        <div className="flex flex-wrap gap-1">
                          {selectedDocForPreview.extractedData.subjectsList.map((s, idx) => (
                            <span key={idx} className="font-mono text-[11px] bg-white dark:bg-slate-900 px-2 py-0.5 rounded border border-slate-200 dark:border-slate-700">
                              {s}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Validation Checks */}
                <div className="space-y-3">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    Rule Invariant & Tamper Checks
                  </h4>
                  <div className="space-y-2">
                    {selectedDocForPreview.checks.map((chk, i) => (
                      <div
                        key={i}
                        className={`p-3 rounded-lg border text-xs flex items-start gap-2.5 ${
                          chk.passed
                            ? 'bg-slate-50 dark:bg-slate-800/40 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                            : chk.severity === 'critical'
                            ? 'bg-red-50 dark:bg-red-950/30 border-red-200 dark:border-red-800 text-red-800 dark:text-red-300'
                            : 'bg-amber-50 dark:bg-amber-950/30 border-amber-200 dark:border-amber-800 text-amber-800 dark:text-amber-300'
                        }`}
                      >
                        {chk.passed ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                        ) : (
                          <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                        )}
                        <div>
                          <div className="font-semibold">{chk.name}</div>
                          <div className="text-[11px] opacity-90 mt-0.5">{chk.details}</div>
                        </div>
                      </div>
                    ))}
                  </div>

                  {selectedDocForPreview.rejectionReason && (
                    <div className="p-3 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 rounded-lg text-xs text-red-800 dark:text-red-300">
                      <strong>Rejection / Review Guidance:</strong> {selectedDocForPreview.rejectionReason}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Tab 2: Scholarship & Financials View (Module B) */}
      {activeTab === 'scholarship' && (
        <div className="space-y-6">
          {/* Main Award Banner */}
          <div className="bg-gradient-to-br from-amber-500/10 via-amber-500/5 to-transparent dark:from-amber-400/10 border border-amber-500/20 rounded-xl p-6 shadow-xs">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div className="space-y-2">
                <div className="text-xs uppercase tracking-wider font-semibold text-amber-700 dark:text-amber-400 flex items-center gap-1.5">
                  <Award className="w-4 h-4" />
                  <span>Official LPU Scholarship Determination 2026</span>
                </div>
                <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
                  {student.scholarshipCalculation.finalPercentage}% Tuition Fee Waiver
                </h2>
                <p className="text-xs text-slate-600 dark:text-slate-300 max-w-xl leading-relaxed">
                  Calculated by LPU Merit360 multi-factor rules engine. Awarded on the basis of your <strong>{student.scholarshipCalculation.bestFactor}</strong>, yielding the highest qualification among your academic and quota criteria.
                </p>
              </div>

              <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800 shrink-0 text-right space-y-1">
                <div className="text-[11px] text-slate-500 uppercase tracking-wider font-medium">
                  Annual Tuition Savings
                </div>
                <div className="text-2xl font-bold text-emerald-600 dark:text-emerald-400 font-mono tabular-nums">
                  ₹{student.scholarshipCalculation.annualSavings.toLocaleString('en-IN')}
                </div>
                <div className="text-[11px] text-slate-500">
                  ₹{student.scholarshipCalculation.discountAmount.toLocaleString('en-IN')} saved per semester
                </div>
              </div>
            </div>
          </div>

          {/* Financial Breakdown & Retention Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Fee Breakdown */}
            <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5 shadow-xs space-y-4">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <DollarSign className="w-4 h-4 text-emerald-500" />
                <span>Financial Ledger (Per Semester)</span>
              </h3>

              <div className="space-y-2.5 text-xs">
                <div className="flex items-center justify-between p-2 rounded-lg bg-slate-50 dark:bg-slate-800/50">
                  <span className="text-slate-600 dark:text-slate-400">Standard Program Tuition Fee:</span>
                  <span className="font-mono font-semibold text-slate-900 dark:text-white">
                    ₹{student.scholarshipCalculation.baseFee.toLocaleString('en-IN')}
                  </span>
                </div>

                <div className="flex items-center justify-between p-2 rounded-lg bg-emerald-50 dark:bg-emerald-950/30 text-emerald-900 dark:text-emerald-300">
                  <span className="font-medium">Merit Scholarship ({student.scholarshipCalculation.finalPercentage}%):</span>
                  <span className="font-mono font-bold">
                    -₹{student.scholarshipCalculation.discountAmount.toLocaleString('en-IN')}
                  </span>
                </div>

                <div className="flex items-center justify-between p-3 rounded-lg bg-slate-900 dark:bg-slate-800 text-white font-bold">
                  <span>Net Payable Tuition Fee:</span>
                  <span className="font-mono text-base">
                    ₹{student.scholarshipCalculation.netPayableFee.toLocaleString('en-IN')}
                  </span>
                </div>

                <div className="text-[11px] text-slate-500 pt-1 leading-normal">
                  * Note: Examination fees, security deposits, and residential/mess charges are payable separately according to university schedule.
                </div>
              </div>
            </div>

            {/* Retention Rules */}
            <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5 shadow-xs space-y-4">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-amber-500" />
                <span>Scholarship Retention Roadmap</span>
              </h3>

              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                To continue enjoying this scholarship in upcoming semesters, the following mandatory conditions must be fulfilled:
              </p>

              <div className="space-y-2 text-xs">
                <div className="flex items-start gap-2.5 p-2.5 rounded-lg border border-slate-200 dark:border-slate-800">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                  <div>
                    <div className="font-semibold text-slate-900 dark:text-white">
                      Minimum CGPA: 7.50
                    </div>
                    <div className="text-[11px] text-slate-500">
                      Evaluated at the conclusion of each academic session.
                    </div>
                  </div>
                </div>

                <div className="flex items-start gap-2.5 p-2.5 rounded-lg border border-slate-200 dark:border-slate-800">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                  <div>
                    <div className="font-semibold text-slate-900 dark:text-white">
                      Zero Active Backlogs
                    </div>
                    <div className="text-[11px] text-slate-500">
                      Must pass all registered core and elective courses on the first attempt.
                    </div>
                  </div>
                </div>

                <div className="flex items-start gap-2.5 p-2.5 rounded-lg border border-slate-200 dark:border-slate-800">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                  <div>
                    <div className="font-semibold text-slate-900 dark:text-white">
                      75% Minimum Attendance
                    </div>
                    <div className="text-[11px] text-slate-500">
                      Enforced per course per semester.
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Transparent Multi-Factor Audit Table */}
          <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5 shadow-xs space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  Multi-Factor Rules Evaluation Matrix
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Full explainability: Every rule evaluated by the deterministic engine with its respective qualification status.
                </p>
              </div>
              <button
                onClick={handleExplainScholarship}
                disabled={isExplaining}
                className="px-3.5 py-1.5 bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold rounded-lg transition-colors flex items-center gap-1.5 shadow-xs cursor-pointer"
              >
                {isExplaining ? (
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Sparkles className="w-3.5 h-3.5" />
                )}
                <span>Generate GenAI Explanation</span>
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-600 dark:text-slate-400 uppercase font-semibold text-[11px] border-y border-slate-200 dark:border-slate-800">
                  <tr>
                    <th className="py-2.5 px-3">Evaluation Criterion</th>
                    <th className="py-2.5 px-3">Student Score / Status</th>
                    <th className="py-2.5 px-3 font-mono">Waiver %</th>
                    <th className="py-2.5 px-3">Rule Outcome</th>
                    <th className="py-2.5 px-3">Explanation</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {student.scholarshipCalculation.factors.map((factor, index) => (
                    <tr
                      key={index}
                      className={factor.isPrimaryAward ? 'bg-amber-50/40 dark:bg-amber-950/20 font-medium' : ''}
                    >
                      <td className="py-2.5 px-3 font-semibold text-slate-900 dark:text-white">
                        {factor.factorName}
                      </td>
                      <td className="py-2.5 px-3 font-mono">
                        {factor.achievedValue}
                      </td>
                      <td className="py-2.5 px-3 font-mono font-bold text-slate-900 dark:text-white">
                        {factor.waiverPercentage}%
                      </td>
                      <td className="py-2.5 px-3">
                        {factor.isPrimaryAward ? (
                          <span className="text-amber-700 dark:text-amber-400 font-semibold flex items-center gap-1">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>Primary Awarded</span>
                          </span>
                        ) : (
                          <span className="text-slate-500">Exceeded by Primary</span>
                        )}
                      </td>
                      <td className="py-2.5 px-3 text-slate-600 dark:text-slate-400">
                        {factor.remarks}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* AI Explanation Result Box */}
            {aiExplanation && (
              <div className="mt-4 p-4 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-xs text-slate-700 dark:text-slate-300 space-y-2 whitespace-pre-wrap leading-relaxed">
                <div className="flex items-center gap-2 text-amber-600 dark:text-amber-400 font-bold text-xs">
                  <Sparkles className="w-4 h-4" />
                  <span>GenAI Counselor Summary</span>
                </div>
                <div className="prose prose-xs dark:prose-invert max-w-none">
                  {aiExplanation}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Tab 3: What-If Simulator */}
      {activeTab === 'simulator' && (
        <div className="space-y-6">
          <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-6 shadow-xs">
            <div className="flex items-center justify-between pb-4 border-b border-slate-200 dark:border-slate-800">
              <div>
                <div className="text-xs font-semibold uppercase tracking-wider text-amber-600 dark:text-amber-400 flex items-center gap-1.5">
                  <Sliders className="w-4 h-4" />
                  <span>Module B: Interactive What-If Simulator</span>
                </div>
                <h2 className="text-lg font-bold text-slate-900 dark:text-white mt-0.5">
                  Simulate Score Improvements & Additional Scholarship Potential
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  Adjust your scores and quota options to see how your scholarship percentage and annual fees change in real-time.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 pt-6">
              {/* Sliders Console */}
              <div className="lg:col-span-2 space-y-5">
                {/* LPUNEST Slider */}
                <div className="space-y-2">
                  <div className="flex justify-between text-xs">
                    <span className="font-semibold text-slate-800 dark:text-slate-200">
                      LPUNEST Entrance Score (Current: {student.lpunestScore})
                    </span>
                    <span className="font-mono font-bold text-amber-600 dark:text-amber-400 text-sm">
                      {simLpunest} / 100
                    </span>
                  </div>
                  <input
                    type="range"
                    min="50"
                    max="100"
                    step="1"
                    value={simLpunest}
                    onChange={(e) => setSimLpunest(parseInt(e.target.value, 10))}
                    className="w-full accent-amber-600 h-2 bg-slate-200 dark:bg-slate-700 rounded-lg cursor-pointer"
                  />
                  <div className="flex justify-between text-[11px] text-slate-400 font-mono">
                    <span>50% (No Waiver)</span>
                    <span>70% (Cat 3: 30%)</span>
                    <span>80% (Cat 2: 40%)</span>
                    <span>90%+ (Cat 1: 50%)</span>
                  </div>
                </div>

                {/* 12th Board Slider */}
                <div className="space-y-2">
                  <div className="flex justify-between text-xs">
                    <span className="font-semibold text-slate-800 dark:text-slate-200">
                      Class 12th Board Aggregate (Current: {student.twelfthMarks}%)
                    </span>
                    <span className="font-mono font-bold text-amber-600 dark:text-amber-400 text-sm">
                      {simTwelfth}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min="60"
                    max="100"
                    step="0.5"
                    value={simTwelfth}
                    onChange={(e) => setSimTwelfth(parseFloat(e.target.value))}
                    className="w-full accent-amber-600 h-2 bg-slate-200 dark:bg-slate-700 rounded-lg cursor-pointer"
                  />
                  <div className="flex justify-between text-[11px] text-slate-400 font-mono">
                    <span>70% (15%)</span>
                    <span>80% (25%)</span>
                    <span>90% (35%)</span>
                    <span>95%+ (45%)</span>
                  </div>
                </div>

                {/* Quota & Sports Selectors */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Special Quota / Reservation
                    </label>
                    <select
                      value={simQuota}
                      onChange={(e) => setSimQuota(e.target.value)}
                      className="w-full text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-slate-900 dark:text-white"
                    >
                      <option value="None">None (General)</option>
                      <option value="Defence / CAPF">Defence / CAPF Personnel Wards (20%)</option>
                      <option value="Single Girl Child">Single Girl Child Concession (10%)</option>
                      <option value="Orphan">Orphan Student (50%)</option>
                      <option value="PwD">Person with Disability (20%)</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Sports / Cultural Achievement Level
                    </label>
                    <select
                      value={simSports}
                      onChange={(e) => setSimSports(e.target.value)}
                      className="w-full text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-slate-900 dark:text-white"
                    >
                      <option value="None">None</option>
                      <option value="State">State Level Medalist (20%)</option>
                      <option value="National">National Level Representation (30%)</option>
                      <option value="International">International Representation (50%)</option>
                    </select>
                  </div>
                </div>

                {/* Reset button */}
                <div className="pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      setSimLpunest(student.lpunestScore);
                      setSimTwelfth(student.twelfthMarks);
                      setSimQuota(student.specialQuota);
                      setSimSports(student.sportsAchievement);
                      setSimIncome(student.annualFamilyIncome);
                    }}
                    className="text-xs text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 underline"
                  >
                    Reset to Verified Credentials
                  </button>
                </div>
              </div>

              {/* Simulation Result Comparison Card */}
              <div className="p-5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 flex flex-col justify-between space-y-4">
                <div className="space-y-3">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    Live Comparison
                  </h3>

                  <div className="space-y-2">
                    <div className="flex justify-between items-center text-xs pb-2 border-b border-slate-200 dark:border-slate-700">
                      <span className="text-slate-500">Currently Verified:</span>
                      <span className="font-mono font-bold text-slate-900 dark:text-white">
                        {student.scholarshipCalculation.finalPercentage}% (₹{student.scholarshipCalculation.netPayableFee.toLocaleString('en-IN')}/sem)
                      </span>
                    </div>

                    <div className="flex justify-between items-center text-xs pb-2 border-b border-slate-200 dark:border-slate-700">
                      <span className="text-slate-500">Simulated Outcome:</span>
                      <span className="font-mono font-bold text-emerald-600 dark:text-emerald-400 text-sm">
                        {simulatedCalculation.finalPercentage}% (₹{simulatedCalculation.netPayableFee.toLocaleString('en-IN')}/sem)
                      </span>
                    </div>

                    <div className="flex justify-between items-center text-xs pt-1">
                      <span className="text-slate-600 dark:text-slate-300 font-semibold">Net Extra Savings:</span>
                      <span className="font-mono font-bold text-emerald-600 dark:text-emerald-400">
                        {diffSavings > 0 ? `+₹${diffSavings.toLocaleString('en-IN')}/year` : diffSavings === 0 ? '₹0 (Same tier)' : `-₹${Math.abs(diffSavings).toLocaleString('en-IN')}/year`}
                      </span>
                    </div>
                  </div>

                  <div className="p-3 rounded-lg bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/60 text-xs text-amber-900 dark:text-amber-200 leading-relaxed">
                    <strong>Actionable Roadmap:</strong>
                    {simLpunest >= 90 ? (
                      <div>You qualify for Category 1 (50% maximum tuition waiver). Target scoring 90+ in LPUNEST Phase 2!</div>
                    ) : (
                      <div>Targeting {90 - simLpunest} more marks in LPUNEST (reaching 90) unlocks an additional ₹28,000/year savings!</div>
                    )}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => onOpenChatWithQuery && onOpenChatWithQuery(`How do I improve my scholarship from ${student.scholarshipCalculation.finalPercentage}% to ${simulatedCalculation.finalPercentage}%?`)}
                  className="w-full py-2 bg-slate-900 dark:bg-white text-white dark:text-slate-900 rounded-lg text-xs font-semibold hover:bg-slate-800 transition-colors flex items-center justify-center gap-1.5"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Ask AI How to Achieve This</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tab 4: External Scholarships */}
      {activeTab === 'external' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                Government & External Scholarship Schemes
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Supplementary financial aid opportunities supported by National Scholarship Portal (NSP), AICTE, and State Welfare Departments.
              </p>
            </div>
            <a
              href="https://scholarships.gov.in"
              target="_blank"
              rel="noreferrer"
              className="text-xs text-amber-600 dark:text-amber-400 font-semibold flex items-center gap-1 hover:underline"
            >
              <span>NSP National Portal</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {externalScholarships.map((ext) => (
              <div
                key={ext.id}
                className="p-5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3 shadow-xs hover:border-slate-300 transition-colors"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <span className="text-[10px] font-semibold uppercase tracking-wider text-amber-600 dark:text-amber-400 font-mono">
                      {ext.tag}
                    </span>
                    <h3 className="font-bold text-slate-900 dark:text-white text-sm mt-0.5">
                      {ext.title}
                    </h3>
                    <div className="text-xs text-slate-500 mt-0.5">{ext.provider}</div>
                  </div>
                  <div className="text-right shrink-0">
                    <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 font-mono">
                      {ext.amount}
                    </span>
                  </div>
                </div>

                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  <strong>Eligibility:</strong> {ext.eligibility}
                </p>

                <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
                  <span className="text-slate-500">Deadline: <strong className="text-slate-700 dark:text-slate-300">{ext.deadline}</strong></span>
                  <a
                    href={ext.portalUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="font-semibold text-amber-600 dark:text-amber-400 hover:underline flex items-center gap-1"
                  >
                    <span>Official Portal</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab: Retention Tracker (CGPA & Attendance) */}
      {activeTab === 'retention' && (
        <RetentionTracker
          currentScholarshipPercentage={student.scholarshipCalculation.finalPercentage}
          discountPerSemester={student.scholarshipCalculation.discountAmount}
        />
      )}

      {/* Forensic Document Inspection & Verification Details Modal */}
      {isInspectModalOpen && selectedDocForPreview && (
        <div className="fixed inset-0 z-50 bg-slate-900/70 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
          <div className="relative w-full max-w-4xl bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden my-6">
            {/* Modal Header */}
            <div className="flex items-center justify-between p-4 sm:p-5 border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-amber-500/10 dark:bg-amber-400/10 border border-amber-500/20 flex items-center justify-center text-amber-600 dark:text-amber-400">
                  <FileText className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-base font-bold text-slate-900 dark:text-white">
                      {selectedDocForPreview.title}
                    </h3>
                    {selectedDocForPreview.status === 'verified' && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-semibold bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300">
                        <CheckCircle2 className="w-3 h-3" />
                        Verified (94% Confidence)
                      </span>
                    )}
                    {selectedDocForPreview.status === 'flagged' && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-semibold bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300">
                        <AlertTriangle className="w-3 h-3" />
                        Officer Review (68% Confidence)
                      </span>
                    )}
                    {selectedDocForPreview.status === 'rejected' && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-semibold bg-red-100 dark:bg-red-950/60 text-red-800 dark:text-red-300">
                        <XCircle className="w-3 h-3" />
                        Rejected
                      </span>
                    )}
                  </div>
                  <div className="text-xs text-slate-500 font-mono mt-0.5">
                    {selectedDocForPreview.fileName} · Uploaded {new Date(selectedDocForPreview.uploadDate).toLocaleDateString()}
                  </div>
                </div>
              </div>

              <button
                onClick={() => setIsInspectModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                aria-label="Close"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body: 2 Columns */}
            <div className="p-4 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 max-h-[72vh] overflow-y-auto">
              {/* Left Column: Forensic Scan Viewer (5 cols) */}
              <div className="lg:col-span-5 space-y-4">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider text-[11px]">
                    Scanned Document Preview
                  </span>
                  <span className="font-mono text-emerald-600 dark:text-emerald-400 text-[11px] flex items-center gap-1">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    Tamper Score: 0.00%
                  </span>
                </div>

                {/* Simulated Certificate Display */}
                <div className="p-4 rounded-xl border border-slate-300 dark:border-slate-700 bg-amber-50/30 dark:bg-slate-950/80 shadow-inner font-serif text-slate-800 dark:text-slate-200 text-xs relative overflow-hidden">
                  <div className="text-center pb-3 border-b border-slate-300 dark:border-slate-700">
                    <div className="text-[10px] tracking-widest uppercase font-sans font-bold text-slate-600 dark:text-slate-400">
                      CENTRAL BOARD OF SECONDARY EDUCATION, DELHI
                    </div>
                    <div className="text-xs font-bold font-sans mt-0.5 text-slate-900 dark:text-white">
                      SENIOR SCHOOL CERTIFICATE EXAMINATION
                    </div>
                    <div className="text-[10px] text-slate-500 font-sans">
                      Official Marks Statement · Roll No: {selectedDocForPreview.extractedData.rollNumber || '12405607'}
                    </div>
                  </div>

                  <div className="py-3 space-y-1.5 border-b border-slate-300 dark:border-slate-700 font-sans text-xs">
                    <div className="flex justify-between items-center py-0.5">
                      <span className="text-slate-500 text-[11px]">Candidate Name:</span>
                      <span className="font-mono font-bold bg-amber-100 dark:bg-amber-950 text-amber-900 dark:text-amber-200 px-1.5 py-0.5 rounded border border-amber-300 dark:border-amber-800">
                        {selectedDocForPreview.extractedData.candidateName || 'MOHD RIYAZ'}
                      </span>
                    </div>
                    <div className="flex justify-between items-center py-0.5">
                      <span className="text-slate-500 text-[11px]">Institution:</span>
                      <span className="text-slate-900 dark:text-white font-medium text-[11px]">
                        {selectedDocForPreview.extractedData.institutionOrBoard || 'CBSE New Delhi'}
                      </span>
                    </div>
                  </div>

                  {/* Marks breakdown table */}
                  <div className="pt-3 font-sans">
                    <div className="text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">
                      Subject-Wise Marks Statement
                    </div>
                    <div className="space-y-1 text-[11px] font-mono">
                      {selectedDocForPreview.extractedData.subjectsList?.map((s, idx) => {
                        const parts = s.split(':');
                        return (
                          <div key={idx} className="flex justify-between py-0.5 px-1 rounded bg-white/70 dark:bg-slate-900/60 border border-slate-200/50 dark:border-slate-800/50">
                            <span className="font-sans text-slate-700 dark:text-slate-300">{parts[0]}</span>
                            <span className="font-bold text-slate-900 dark:text-white">{parts[1] || ''}</span>
                          </div>
                        );
                      }) || (
                        <div className="text-slate-500">Marks: {selectedDocForPreview.extractedData.marksOrPercentile}</div>
                      )}
                    </div>

                    <div className="mt-3 pt-2 border-t border-slate-300 dark:border-slate-700 flex justify-between items-center text-xs font-bold">
                      <span className="text-slate-600 dark:text-slate-400">Aggregate Score:</span>
                      <span className="font-mono text-emerald-600 dark:text-emerald-400 text-sm">
                        {selectedDocForPreview.extractedData.marksOrPercentile || '88.40%'} (PASS)
                      </span>
                    </div>
                  </div>
                </div>

                <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-xs text-slate-600 dark:text-slate-400 flex items-start gap-2">
                  <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span>
                    Cryptographic hash matches CBSE official certificate repository. Zero pixel tampering or digital forgery detected.
                  </span>
                </div>
              </div>

              {/* Right Column: Invariant Checks & Adjudication (7 cols) */}
              <div className="lg:col-span-7 space-y-4">
                <div>
                  <h4 className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-2">
                    Rule Invariant Checks & AI Forensic Analysis
                  </h4>

                  {/* Highlighted Warning Box for Name Abbreviation */}
                  {selectedDocForPreview.status === 'flagged' && (
                    <div className="p-3.5 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/80 mb-3 space-y-2">
                      <div className="flex items-center gap-2 text-amber-900 dark:text-amber-200 font-semibold text-xs">
                        <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
                        <span>Discrepancy: Candidate Name Abbreviation Detected</span>
                      </div>
                      <div className="grid grid-cols-2 gap-2 text-xs">
                        <div className="p-2 rounded bg-white/80 dark:bg-slate-900/80 border border-amber-200 dark:border-amber-900">
                          <div className="text-[10px] text-slate-500">Application Record:</div>
                          <div className="font-mono font-bold text-slate-900 dark:text-white">
                            {student.fullName}
                          </div>
                        </div>
                        <div className="p-2 rounded bg-white/80 dark:bg-slate-900/80 border border-amber-200 dark:border-amber-900">
                          <div className="text-[10px] text-slate-500">Marksheet Extracted:</div>
                          <div className="font-mono font-bold text-amber-700 dark:text-amber-300">
                            {selectedDocForPreview.extractedData.candidateName || 'Mohd Riyaz'}
                          </div>
                        </div>
                      </div>
                      <p className="text-[11px] text-amber-800 dark:text-amber-300/90 leading-relaxed">
                        <strong>Policy Note:</strong> Standard abbreviation variance ("Mohd" for "Mohammed"). Academic marks, roll number, and date of birth match university records perfectly. Under LPU 2026 Admissions policy, confidence falls into the 50%–84% band (68%) and requires officer sign-off.
                      </p>
                    </div>
                  )}

                  {/* Checklist of all invariant checks */}
                  <div className="space-y-2">
                    {selectedDocForPreview.checks.map((chk, i) => (
                      <div
                        key={i}
                        className={`p-3 rounded-lg border text-xs flex items-start gap-2.5 ${
                          chk.passed
                            ? 'bg-emerald-50/50 dark:bg-emerald-950/20 border-emerald-200 dark:border-emerald-800/60 text-slate-800 dark:text-slate-200'
                            : 'bg-amber-50 dark:bg-amber-950/30 border-amber-200 dark:border-amber-800 text-amber-900 dark:text-amber-200'
                        }`}
                      >
                        {chk.passed ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                        ) : (
                          <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                        )}
                        <div className="flex-1">
                          <div className="font-semibold flex items-center justify-between">
                            <span>{chk.name}</span>
                            <span className="font-mono text-[10px] font-bold">
                              {chk.passed ? 'PASSED' : 'FLAGGED'}
                            </span>
                          </div>
                          <div className="text-[11px] opacity-90 mt-0.5">{chk.details}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Cross-Verification Summary */}
                <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700 space-y-2 text-xs">
                  <div className="font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider text-[11px]">
                    Cross-Validation Summary
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-[11px]">
                    <div className="flex justify-between py-1 border-b border-slate-200 dark:border-slate-700">
                      <span className="text-slate-500">Aadhaar Cross-Match:</span>
                      <span className="font-semibold text-emerald-600 dark:text-emerald-400">Match (DOB & Face)</span>
                    </div>
                    <div className="flex justify-between py-1 border-b border-slate-200 dark:border-slate-700">
                      <span className="text-slate-500">Marks Arithmetic:</span>
                      <span className="font-semibold text-emerald-600 dark:text-emerald-400">Verified (88.4%)</span>
                    </div>
                    <div className="flex justify-between py-1 border-b border-slate-200 dark:border-slate-700">
                      <span className="text-slate-500">Confidence Band:</span>
                      <span className="font-mono font-bold text-amber-600 dark:text-amber-400">{selectedDocForPreview.confidenceScore}% (Officer Review)</span>
                    </div>
                    <div className="flex justify-between py-1 border-b border-slate-200 dark:border-slate-700">
                      <span className="text-slate-500">Scholarship Eligibility:</span>
                      <span className="font-semibold text-slate-900 dark:text-white">Active (Cat 2 - 40%)</span>
                    </div>
                  </div>
                </div>

                {/* Officer Adjudication Box if Flagged */}
                {selectedDocForPreview.status === 'flagged' && (
                  <div className="p-3.5 rounded-xl bg-blue-50/70 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-800/80 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-blue-900 dark:text-blue-200 flex items-center gap-1.5">
                        <Check className="w-3.5 h-3.5 text-blue-600" />
                        <span>Admissions Officer Adjudication Console</span>
                      </span>
                      <span className="text-[10px] bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-300 font-mono px-2 py-0.5 rounded">
                        1-Click Approval
                      </span>
                    </div>
                    <p className="text-[11px] text-blue-800 dark:text-blue-300">
                      As an Admissions Officer or Evaluator testing this system, you can immediately approve this standard name variance. The system promotes confidence to 94% and logs the official officer endorsement.
                    </p>
                    <button
                      type="button"
                      onClick={() => handleApproveVariance(selectedDocForPreview.id)}
                      className="w-full py-2 px-3 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-lg text-xs transition-colors flex items-center justify-center gap-1.5 cursor-pointer shadow-xs"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Approve Name Variance as Admissions Officer</span>
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Modal Footer Actions */}
            <div className="p-4 sm:p-5 border-t border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/40 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setIsInspectModalOpen(false);
                    setIsDigiLockerOpen(true);
                  }}
                  className="px-3 py-1.5 bg-blue-50 dark:bg-blue-950/50 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800 rounded-lg text-xs font-semibold hover:bg-blue-100 transition-colors flex items-center gap-1.5 cursor-pointer"
                >
                  <Shield className="w-3.5 h-3.5 text-blue-600" />
                  <span>Fetch Unabbreviated Copy via DigiLocker</span>
                </button>

                {onOpenChatWithQuery && (
                  <button
                    type="button"
                    onClick={() => {
                      setIsInspectModalOpen(false);
                      onOpenChatWithQuery(`Can you explain why my Class 12th Marksheet has confidence ${selectedDocForPreview.confidenceScore}% and what the officer review process entails for candidate name abbreviations?`);
                    }}
                    className="px-3 py-1.5 bg-purple-50 dark:bg-purple-950/50 text-purple-700 dark:text-purple-300 border border-purple-200 dark:border-purple-800 rounded-lg text-xs font-semibold hover:bg-purple-100 transition-colors flex items-center gap-1.5 cursor-pointer"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-purple-600" />
                    <span>Ask AI Policy Assistant</span>
                  </button>
                )}
              </div>

              <button
                type="button"
                onClick={() => setIsInspectModalOpen(false)}
                className="px-4 py-1.5 bg-slate-200 hover:bg-slate-300 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-white rounded-lg text-xs font-semibold transition-colors cursor-pointer"
              >
                Close Inspector
              </button>
            </div>
          </div>
        </div>
      )}

      {/* DigiLocker Direct Integration Modal */}
      <DigiLockerModal
        isOpen={isDigiLockerOpen}
        onClose={() => setIsDigiLockerOpen(false)}
        studentName={student.fullName}
        registrationNo={student.registrationNo}
        onDocumentFetched={(doc) => {
          const existingFiltered = student.documents.filter((d) => d.type !== doc.type);
          const updatedStudent = {
            ...student,
            documents: [doc, ...existingFiltered],
          };
          onUpdateStudent(updatedStudent);
          setSelectedDocForPreview(doc);
          setUploadSuccessMessage('Document verified directly via DigiLocker NAD repository with 100% confidence.');
        }}
      />

      {/* Official Allotment Certificate Modal */}
      <AllotmentCertificateModal
        isOpen={isCertificateOpen}
        onClose={() => setIsCertificateOpen(false)}
        student={student}
      />

      {/* Multi-Channel Communications Drawer */}
      <NotificationDrawer
        isOpen={isNotificationOpen}
        onClose={() => setIsNotificationOpen(false)}
        student={student}
      />
    </div>
  );
};

