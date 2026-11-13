import React from 'react';
import { Award, CheckCircle2, ShieldCheck, Printer, Download, X, QrCode } from 'lucide-react';

export const AllotmentCertificateModal = ({
  isOpen,
  onClose,
  student,
}) => {
  if (!isOpen) return null;

  const handlePrint = () => {
    window.print();
  };

  const certificateNo = `LPU/MERIT360/2026/${student.registrationNo}`;
  const issueDate = new Date().toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs overflow-y-auto">
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xl max-w-2xl w-full overflow-hidden flex flex-col">
        {/* Actions Bar */}
        <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between bg-slate-50 dark:bg-slate-900/90 print:hidden">
          <div className="text-xs font-semibold text-slate-700 dark:text-slate-300">
            Official Allotment Certificate
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="px-3 py-1.5 bg-amber-600 hover:bg-amber-700 text-white rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print / Download</span>
            </button>
            <button
              onClick={onClose}
              className="p-1.5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 rounded-lg"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Certificate Canvas */}
        <div className="p-8 bg-white text-slate-900 space-y-6 font-serif border-8 border-double border-amber-900/20 m-4 rounded-lg shadow-sm">
          {/* Institution Header */}
          <div className="text-center space-y-1 border-b-2 border-slate-900/10 pb-4">
            <div className="text-xs tracking-widest uppercase font-sans text-amber-800 font-bold">
              Lovely Professional University
            </div>
            <div className="text-lg font-bold tracking-tight text-slate-900 font-sans">
              Office of Admissions & Financial Aid
            </div>
            <div className="text-xs font-sans text-slate-500">
              Jalandhar - Delhi G.T. Road, Phagwara, Punjab (India) - 144411
            </div>
            <div className="text-[11px] font-mono text-slate-400 pt-1">
              Ref No: {certificateNo} · Issue Date: {issueDate}
            </div>
          </div>

          {/* Title */}
          <div className="text-center space-y-1">
            <h2 className="text-xl font-bold uppercase tracking-wider text-slate-900 font-sans">
              Scholarship Allotment & Document Verification Certificate
            </h2>
            <p className="text-xs font-sans italic text-slate-600">
              Granted under LPU Merit360 Automated Verification Policy 2026
            </p>
          </div>

          {/* Statement */}
          <div className="text-xs font-sans leading-relaxed text-slate-700 space-y-3">
            <p>
              This is to certify that <strong>{student.fullName}</strong>, bearing University Registration Number{' '}
              <strong className="font-mono">{student.registrationNo}</strong>, has successfully submitted their academic credentials and undergone automated multimodal verification for admission into the{' '}
              <strong>{student.program}</strong> program for the Academic Session <strong>{student.academicYear}</strong>.
            </p>

            {/* Financial Details Table */}
            <div className="border border-slate-300 rounded-lg overflow-hidden my-4 text-xs">
              <table className="w-full text-left font-sans">
                <thead className="bg-slate-100 font-semibold border-b border-slate-300 text-[11px]">
                  <tr>
                    <th className="p-2.5">Parameter</th>
                    <th className="p-2.5">Verified Record</th>
                    <th className="p-2.5">Financial Implication</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  <tr>
                    <td className="p-2.5 font-medium">Entrance Merit Factor</td>
                    <td className="p-2.5 font-mono">{student.scholarshipCalculation.bestFactor}</td>
                    <td className="p-2.5 font-bold text-emerald-700 font-mono">
                      {student.scholarshipCalculation.finalPercentage}% Tuition Fee Waiver
                    </td>
                  </tr>
                  <tr>
                    <td className="p-2.5 font-medium">Base Tuition Fee</td>
                    <td className="p-2.5 font-mono">₹{student.scholarshipCalculation.baseFee.toLocaleString('en-IN')}/sem</td>
                    <td className="p-2.5 font-mono">-₹{student.scholarshipCalculation.discountAmount.toLocaleString('en-IN')} / semester</td>
                  </tr>
                  <tr className="bg-slate-50 font-bold">
                    <td className="p-2.5">Net Payable Tuition Fee</td>
                    <td className="p-2.5 font-mono">Semester Term Fee</td>
                    <td className="p-2.5 font-mono text-slate-900">
                      ₹{student.scholarshipCalculation.netPayableFee.toLocaleString('en-IN')} / semester
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            <p>
              <strong>Retention Conditions:</strong> The awardee must maintain a minimum cumulative CGPA of <strong>7.50</strong> with zero backlogs and at least <strong>75%</strong> attendance in every subsequent term.
            </p>
          </div>

          {/* Signatures & QR */}
          <div className="pt-6 border-t border-slate-200 flex items-center justify-between font-sans text-xs">
            <div className="flex items-center gap-3">
              <div className="w-14 h-14 border border-slate-300 rounded p-1 flex items-center justify-center bg-slate-50">
                <QrCode className="w-12 h-12 text-slate-800" />
              </div>
              <div className="text-[10px] text-slate-500 space-y-0.5">
                <div>Scan to verify digital signature</div>
                <div className="font-mono">CCA-India PKI Validated</div>
                <div className="text-emerald-700 font-semibold">Status: Officially Allotted</div>
              </div>
            </div>

            <div className="text-right space-y-1">
              <div className="font-script text-lg text-slate-800 italic">Dr. K. S. Bawa</div>
              <div className="font-bold text-slate-900 text-[11px]">Registrar (Admissions & Evaluation)</div>
              <div className="text-[10px] text-slate-500">Lovely Professional University</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

