import React, { useState } from 'react';
import { MessageSquare, Mail, Smartphone, Bell, X, CheckCheck, Clock, ExternalLink } from 'lucide-react';

export const NotificationDrawer = ({
  isOpen,
  onClose,
  student,
}) => {
  const [activeChannel, setActiveChannel] = useState('all');

  const notifications = [
    {
      id: 'notif-1',
      channel: 'whatsapp',
      timestamp: 'Just now',
      title: 'WhatsApp Official Alert: LPU Merit360',
      message: `Dear ${student.fullName},\nYour application has been processed by LPU Merit360! Based on your LPUNEST Score (${student.lpunestScore}/100), you have been awarded a 40% Tuition Fee Waiver (Category 2). Total fee savings: ₹${(student.scholarshipCalculation.annualSavings).toLocaleString('en-IN')}/year.\n\nView details in your student portal.`,
      status: 'delivered',
      tag: 'Scholarship Awarded',
    },
    {
      id: 'notif-2',
      channel: 'email',
      timestamp: '2 hours ago',
      title: 'Official Notification: Document Verification Update',
      message: `Dear ${student.fullName} (Registration No: ${student.registrationNo}),\nYour Class 12th Board Marksheet was reviewed by the admissions committee. A minor spelling variant was noted and placed in the Officer Verification Queue for final sign-off. No action is required from your side at this stage.`,
      status: 'read',
      tag: 'Admissions Desk',
    },
    {
      id: 'notif-3',
      channel: 'sms',
      timestamp: 'Yesterday',
      title: 'SMS Alert: LPUNEST Phase II Registration',
      message: `LPU Alert: Aiming for Category 1 (50% fee waiver)? Phase II registration is open. Score 90+ to elevate your scholarship by an extra ₹28,000/year. Apply on nest.lpu.in`,
      status: 'delivered',
      tag: 'What-If Advice',
    },
  ];

  if (!isOpen) return null;

  const filtered = notifications.filter(
    (n) => activeChannel === 'all' || n.channel === activeChannel
  );

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-900/40 backdrop-blur-xs">
      <div className="w-full max-w-md bg-white dark:bg-slate-900 h-full shadow-2xl border-l border-slate-200 dark:border-slate-800 flex flex-col">
        {/* Header */}
        <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between bg-slate-50 dark:bg-slate-900/90">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-amber-500/10 text-amber-600 flex items-center justify-center">
              <Bell className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-bold text-slate-900 dark:text-white text-sm">
                Multi-Channel Communications
              </h3>
              <p className="text-[11px] text-slate-500">
                WhatsApp API & Automated Email Feeds
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 rounded-lg"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Channel Filter */}
        <div className="flex items-center gap-1 p-2 border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50 text-xs">
          <button
            onClick={() => setActiveChannel('all')}
            className={`px-3 py-1 rounded-md transition-colors ${
              activeChannel === 'all'
                ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs font-semibold'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            All Alerts ({notifications.length})
          </button>
          <button
            onClick={() => setActiveChannel('whatsapp')}
            className={`px-3 py-1 rounded-md transition-colors flex items-center gap-1 ${
              activeChannel === 'whatsapp'
                ? 'bg-emerald-500 text-white shadow-xs font-semibold'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            <Smartphone className="w-3.5 h-3.5" />
            <span>WhatsApp</span>
          </button>
          <button
            onClick={() => setActiveChannel('email')}
            className={`px-3 py-1 rounded-md transition-colors flex items-center gap-1 ${
              activeChannel === 'email'
                ? 'bg-blue-600 text-white shadow-xs font-semibold'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            <Mail className="w-3.5 h-3.5" />
            <span>Email</span>
          </button>
        </div>

        {/* Notifications list */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4 text-xs">
          {filtered.map((n) => (
            <div
              key={n.id}
              className={`p-4 rounded-xl border text-xs space-y-2 transition-all ${
                n.channel === 'whatsapp'
                  ? 'border-emerald-200 dark:border-emerald-900/60 bg-emerald-50/30 dark:bg-emerald-950/20'
                  : n.channel === 'email'
                  ? 'border-blue-200 dark:border-blue-900/60 bg-blue-50/30 dark:bg-blue-950/20'
                  : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded font-mono ${
                  n.channel === 'whatsapp'
                    ? 'bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300'
                    : n.channel === 'email'
                    ? 'bg-blue-100 dark:bg-blue-950 text-blue-800 dark:text-blue-300'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                }`}>
                  {n.tag || n.channel}
                </span>
                <span className="text-[10px] text-slate-400 font-mono flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  <span>{n.timestamp}</span>
                </span>
              </div>

              <div className="font-semibold text-slate-900 dark:text-white">
                {n.title}
              </div>

              <p className="text-slate-600 dark:text-slate-300 leading-relaxed whitespace-pre-wrap text-[11px]">
                {n.message}
              </p>

              <div className="pt-2 border-t border-slate-200/60 dark:border-slate-800/60 flex items-center justify-between text-[10px] text-slate-400">
                <span className="flex items-center gap-1 text-emerald-600 dark:text-emerald-400 font-medium">
                  <CheckCheck className="w-3.5 h-3.5" />
                  <span>Delivered via Celery Queue</span>
                </span>
                <span className="font-mono">API Status: 200 OK</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

