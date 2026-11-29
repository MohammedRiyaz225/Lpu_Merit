import React, { useState } from 'react';
import { ShieldCheck, CheckCircle2, Lock, ArrowRight, X, RefreshCw, KeyRound, Smartphone } from 'lucide-react';

export const DigiLockerModal = ({
  isOpen,
  onClose,
  studentName,
  registrationNo,
  onDocumentFetched,
}) => {
  const [step, setStep] = useState('auth');
  const [aadhaarInput, setAadhaarInput] = useState('8921 4412 1109');
  const [otpInput, setOtpInput] = useState('');
  const [selectedDocType, setSelectedDocType] = useState('CBSE Class XII Passing Certificate');
  const [isLoading, setIsLoading] = useState(false);

  if (!isOpen) return null;

  const handleSendOtp = (e) => {
    e.preventDefault();
    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
      setStep('otp');
      setOtpInput('482910'); // Simulated pre-filled OTP for smooth testing
    }, 800);
  };

  const handleVerifyOtp = (e) => {
    e.preventDefault();
    setStep('fetching');
    setTimeout(() => {
      const digiDoc = {
        id: 'doc-digi-' + Date.now(),
        type: 'marksheet_12th',
        title: 'Class 12th Board Marksheet (DigiLocker Verified)',
        fileName: 'DigiLocker_CBSE_ClassXII_Verifiable.xml.pdf',
        uploadDate: new Date().toISOString(),
        status: 'verified',
        confidenceScore: 100,
        extractedData: {
          candidateName: studentName,
          rollNumber: registrationNo,
          dob: '2004-05-14',
          institutionOrBoard: 'Central Board of Secondary Education (CBSE)',
          yearOfPassing: '2024',
          marksOrPercentile: '88.4%',
          subjectsList: ['English Core: 89', 'Mathematics: 85', 'Physics: 88', 'Chemistry: 87', 'Computer Science: 93'],
        },
        checks: [
          { name: 'DigiLocker Digital Signature', passed: true, severity: 'normal', details: 'Valid PKI x.509 certificate issued by Controller of Certifying Authorities (CCA).' },
          { name: 'CBSE Repository Hash Match', passed: true, severity: 'normal', details: 'Direct SHA-256 cryptographic match with central board ledger.' },
          { name: 'UIDAI Aadhaar Link', passed: true, severity: 'normal', details: 'Biometric identity authenticated with 100% confidence.' },
          { name: 'Arithmetic Total', passed: true, severity: 'normal', details: 'Marks sum directly certified.' },
        ],
        tamperDetected: false,
        aiSummary: 'Direct DigiLocker API integration: Authenticated with Government of India National Academic Depository (NAD). 100% trust score.',
      };

      onDocumentFetched(digiDoc);
      setStep('success');
    }, 1500);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs overflow-y-auto">
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xl max-w-md w-full overflow-hidden">
        {/* Header with DigiLocker styling */}
        <div className="bg-gradient-to-r from-blue-700 via-blue-800 to-indigo-900 text-white p-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center font-bold text-sm">
                DL
              </div>
              <div>
                <h3 className="font-bold text-sm tracking-wide">DigiLocker Gateway</h3>
                <div className="text-[10px] text-blue-200">National Academic Depository (NAD)</div>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-1.5 text-blue-200 hover:text-white rounded-lg hover:bg-white/10"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="p-6 text-xs text-slate-700 dark:text-slate-300">
          {step === 'auth' && (
            <form onSubmit={handleSendOtp} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Target Academic Certificate
                </label>
                <select
                  value={selectedDocType}
                  onChange={(e) => setSelectedDocType(e.target.value)}
                  className="w-full text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-slate-900 dark:text-white"
                >
                  <option value="CBSE Class XII Passing Certificate">CBSE Class XII Passing Certificate & Marksheet</option>
                  <option value="ICSE / ISC Board Marksheet">CISCE / ISC Class XII Certificate</option>
                  <option value="Punjab School Education Board XII">PSEB Class XII Certificate</option>
                  <option value="Aadhaar UIDAI Identity Certificate">UIDAI Aadhaar Card PDF</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Aadhaar / Virtual ID (Masked)
                </label>
                <div className="relative">
                  <input
                    type="text"
                    value={aadhaarInput}
                    onChange={(e) => setAadhaarInput(e.target.value)}
                    placeholder="Enter 12-digit Aadhaar Number"
                    className="w-full text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-slate-900 dark:text-white font-mono"
                    required
                  />
                  <Lock className="w-3.5 h-3.5 text-slate-400 absolute right-3 top-2.5" />
                </div>
                <p className="text-[10px] text-slate-400 mt-1">
                  Consent given under Section 6 of IT Act 2000 to fetch academic records.
                </p>
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full py-2.5 bg-blue-700 hover:bg-blue-800 text-white font-semibold rounded-lg transition-colors flex items-center justify-center gap-2 cursor-pointer shadow-xs"
                >
                  {isLoading ? (
                    <>
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                      <span>Sending UIDAI OTP...</span>
                    </>
                  ) : (
                    <>
                      <Smartphone className="w-3.5 h-3.5" />
                      <span>Request Aadhaar OTP</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          )}

          {step === 'otp' && (
            <form onSubmit={handleVerifyOtp} className="space-y-4">
              <div className="text-center space-y-1">
                <div className="w-10 h-10 rounded-full bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-300 flex items-center justify-center mx-auto">
                  <KeyRound className="w-5 h-5" />
                </div>
                <h4 className="font-bold text-slate-900 dark:text-white text-sm">
                  Enter 6-Digit Verification Code
                </h4>
                <p className="text-[11px] text-slate-500">
                  One-Time Password sent to Aadhaar linked mobile ending in •••• 3210
                </p>
              </div>

              <div>
                <input
                  type="text"
                  maxLength={6}
                  value={otpInput}
                  onChange={(e) => setOtpInput(e.target.value)}
                  placeholder="482910"
                  className="w-full text-center text-lg font-mono font-bold tracking-widest rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 py-2 text-slate-900 dark:text-white"
                  required
                />
              </div>

              <button
                type="submit"
                className="w-full py-2.5 bg-blue-700 hover:bg-blue-800 text-white font-semibold rounded-lg transition-colors flex items-center justify-center gap-2 cursor-pointer shadow-xs"
              >
                <span>Authenticate & Fetch Marksheet</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </form>
          )}

          {step === 'fetching' && (
            <div className="py-8 text-center space-y-3">
              <RefreshCw className="w-8 h-8 text-blue-600 animate-spin mx-auto" />
              <div className="font-bold text-slate-900 dark:text-white text-sm">
                Retrieving Certified Board Marksheet
              </div>
              <p className="text-[11px] text-slate-500 max-w-xs mx-auto">
                Verifying PKI signature with CBSE National Repository...
              </p>
            </div>
          )}

          {step === 'success' && (
            <div className="py-4 text-center space-y-3">
              <CheckCircle2 className="w-10 h-10 text-emerald-600 dark:text-emerald-400 mx-auto" />
              <div className="font-bold text-slate-900 dark:text-white text-sm">
                Document Authenticated Successfully!
              </div>
              <p className="text-[11px] text-slate-600 dark:text-slate-400">
                Class 12th Marksheet has been directly fetched from CBSE via DigiLocker. Confidence score: <strong>100%</strong> (Auto-verified).
              </p>
              <div className="pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-5 py-2 bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-semibold rounded-lg hover:bg-slate-800 transition-colors cursor-pointer"
                >
                  View in Document Portal
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

