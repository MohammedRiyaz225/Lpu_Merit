import React, { useState, useRef, useEffect } from 'react';
import { sendChatMessageApi } from '../../services/api';
import {
  MessageSquare,
  X,
  Send,
  Sparkles,
  Bot,
  User,
  Globe,
  Maximize2,
  Minimize2,
  RefreshCw,
  HelpCircle
} from 'lucide-react';

export const GenAiAssistant = ({
  student,
  initialQuery,
  onClearInitialQuery,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [language, setLanguage] = useState('English');
  const [inputMessage, setInputMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const [messages, setMessages] = useState([
    {
      id: 'welcome',
      sender: 'assistant',
      text: `Welcome to LPU Merit360! I am your AI Admissions & Scholarship Counselor. I can assist you with your document verification status, clarify why any document was flagged or rejected, explain your scholarship calculation, and guide you in English, Hindi, or Punjabi. How can I help you today?`,
      timestamp: new Date().toISOString(),
      language: 'English',
    },
  ]);

  const messagesEndRef = useRef(null);

  // Auto scroll to bottom
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (isOpen) {
      scrollToBottom();
    }
  }, [messages, isOpen]);

  // Handle external query trigger (e.g. from What-If simulator)
  useEffect(() => {
    if (initialQuery) {
      setIsOpen(true);
      handleSendMessage(initialQuery);
      if (onClearInitialQuery) onClearInitialQuery();
    }
  }, [initialQuery]);

  const handleSendMessage = async (textToSend) => {
    const query = textToSend || inputMessage;
    if (!query.trim() || isLoading) return;

    const userMsg = {
      id: 'msg-' + Date.now(),
      sender: 'user',
      text: query,
      timestamp: new Date().toISOString(),
      language,
    };

    setMessages((prev) => [...prev, userMsg]);
    if (!textToSend) setInputMessage('');
    setIsLoading(true);

    try {
      const response = await sendChatMessageApi({
        message: query,
        language,
        contextData: {
          name: student.fullName,
          program: student.program,
          lpunestScore: student.lpunestScore,
          twelfthMarks: student.twelfthMarks,
          awardedScholarship: `${student.scholarshipCalculation.finalPercentage}% Tuition Fee Waiver`,
          docStatus: `${student.documents.filter((d) => d.status === 'verified').length} Verified, ${student.documents.filter((d) => d.status === 'flagged').length} Flagged`,
        },
      });

      const assistantMsg = {
        id: 'reply-' + Date.now(),
        sender: 'assistant',
        text: response.reply,
        timestamp: new Date().toISOString(),
        language,
      };

      setMessages((prev) => [...prev, assistantMsg]);
    } catch (err) {
      console.error('Chat error:', err);
      const errorMsg = {
        id: 'error-' + Date.now(),
        sender: 'assistant',
        text: 'I apologize, but I encountered an issue connecting to the knowledge base. Please check back in a moment or contact admissions@lpu.in.',
        timestamp: new Date().toISOString(),
        language,
      };
      setMessages((prev) => [...prev, errorMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  const quickPrompts = [
    {
      en: 'Why was my 12th marksheet flagged?',
      hi: 'मेरी 12वीं की मार्कशीट क्यों फ्लैग हुई?',
      pa: 'ਮੇਰੀ 12ਵੀਂ ਦੀ ਮਾਰਕਸ਼ੀਟ ਕਿਉਂ ਫਲੈਗ ਹੋਈ?',
    },
    {
      en: 'How to get 50% scholarship (Category 1)?',
      hi: '50% छात्रवृत्ति (Category 1) कैसे प्राप्त करें?',
      pa: '50% ਸਕਾਲਰਸ਼ਿਪ ਕਿਵੇਂ ਪ੍ਰਾਪਤ ਕਰੀਏ?',
    },
    {
      en: 'Rules to retain my scholarship across semesters?',
      hi: 'छात्रवृत्ति बनाए रखने के क्या नियम हैं?',
      pa: 'ਸਕਾਲਰਸ਼ਿਪ ਬਰਕਰਾਰ ਰੱਖਣ ਦੇ ਕੀ ਨਿਯਮ ਹਨ?',
    },
    {
      en: 'What sports certificates are accepted by LPU?',
      hi: 'एलपीयू में कौन से खेल प्रमाण पत्र मान्य हैं?',
      pa: 'ਐਲਪੀਯੂ ਵਿੱਚ ਕਿਹੜੇ ਖੇਡ ਸਰਟੀਫਿਕੇਟ ਮਨਜ਼ੂਰ ਹਨ?',
    },
  ];

  return (
    <>
      {/* Floating Action Button */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="fixed bottom-6 right-6 z-40 p-3.5 bg-amber-600 hover:bg-amber-700 text-white rounded-full shadow-xl transition-all flex items-center gap-2 group cursor-pointer"
          aria-label="Open LPU Merit AI Assistant"
        >
          <Sparkles className="w-5 h-5 group-hover:scale-110 transition-transform" />
          <span className="text-xs font-bold pr-1 hidden sm:inline">LPU Merit AI</span>
        </button>
      )}

      {/* Chat Drawer / Modal */}
      {isOpen && (
        <div
          className={`fixed bottom-4 right-4 z-50 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xl flex flex-col transition-all overflow-hidden ${
            isExpanded
              ? 'w-[95vw] sm:w-[680px] h-[85vh]'
              : 'w-[95vw] sm:w-[420px] h-[580px]'
          }`}
        >
          {/* Header */}
          <div className="flex items-center justify-between px-4 py-3 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/90 shrink-0">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-amber-500/10 dark:bg-amber-400/10 border border-amber-500/20 flex items-center justify-center text-amber-600 dark:text-amber-400 font-bold">
                <Bot className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                  <span>LPU Merit Assistant</span>
                  <span className="text-[10px] font-mono text-amber-600 dark:text-amber-400 font-semibold bg-amber-50 dark:bg-amber-950/60 px-1.5 py-0.2 rounded">
                    Gemini 3.8
                  </span>
                </h3>
                <p className="text-[11px] text-slate-500">
                  Multilingual Admissions & Policy Guide
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1">
              <button
                onClick={() => setIsExpanded(!isExpanded)}
                className="p-1.5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 rounded-md transition-colors"
                title={isExpanded ? 'Collapse' : 'Expand'}
              >
                {isExpanded ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
              </button>
              <button
                onClick={() => setIsOpen(false)}
                className="p-1.5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 rounded-md transition-colors"
                title="Close chat"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Language Selector Bar */}
          <div className="flex items-center justify-between px-4 py-2 border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/40 text-xs shrink-0">
            <span className="text-slate-500 flex items-center gap-1 text-[11px]">
              <Globe className="w-3.5 h-3.5" />
              <span>Language / ਭਾਸ਼ਾ / भाषा:</span>
            </span>

            <div className="flex items-center gap-1 p-0.5 bg-slate-200/60 dark:bg-slate-800 rounded-md">
              <button
                onClick={() => setLanguage('English')}
                className={`px-2 py-0.5 rounded text-[11px] font-medium transition-colors ${
                  language === 'English'
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs font-semibold'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                English
              </button>
              <button
                onClick={() => setLanguage('Hindi')}
                className={`px-2 py-0.5 rounded text-[11px] font-medium transition-colors ${
                  language === 'Hindi'
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs font-semibold'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                हिंदी
              </button>
              <button
                onClick={() => setLanguage('Punjabi')}
                className={`px-2 py-0.5 rounded text-[11px] font-medium transition-colors ${
                  language === 'Punjabi'
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs font-semibold'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                ਪੰਜਾਬੀ
              </button>
            </div>
          </div>

          {/* Messages Scroll Area */}
          <div className="flex-1 p-4 overflow-y-auto space-y-4 text-xs">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex gap-2.5 ${
                  msg.sender === 'user' ? 'justify-end' : 'justify-start'
                }`}
              >
                {msg.sender === 'assistant' && (
                  <div className="w-6 h-6 rounded-full bg-amber-500/10 text-amber-600 flex items-center justify-center shrink-0 mt-0.5">
                    <Bot className="w-3.5 h-3.5" />
                  </div>
                )}

                <div
                  className={`max-w-[85%] p-3 rounded-xl leading-relaxed whitespace-pre-wrap ${
                    msg.sender === 'user'
                      ? 'bg-amber-600 text-white rounded-br-xs'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 rounded-bl-xs border border-slate-200 dark:border-slate-700/60'
                  }`}
                >
                  {msg.text}
                </div>

                {msg.sender === 'user' && (
                  <div className="w-6 h-6 rounded-full bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300 flex items-center justify-center shrink-0 mt-0.5">
                    <User className="w-3.5 h-3.5" />
                  </div>
                )}
              </div>
            ))}

            {isLoading && (
              <div className="flex items-center gap-2 text-slate-400 text-xs pl-8">
                <RefreshCw className="w-3.5 h-3.5 animate-spin text-amber-500" />
                <span>Generating policy-grounded guidance...</span>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Quick Prompts Carousel */}
          <div className="px-3 py-2 border-t border-slate-100 dark:border-slate-800 bg-slate-50/40 dark:bg-slate-900/20 overflow-x-auto whitespace-nowrap shrink-0 flex items-center gap-1.5 scrollbar-none">
            {quickPrompts.map((qp, idx) => {
              const label =
                language === 'Hindi' ? qp.hi : language === 'Punjabi' ? qp.pa : qp.en;
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleSendMessage(label)}
                  className="px-2.5 py-1 text-[11px] rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:border-amber-500 hover:text-amber-600 transition-colors shrink-0"
                >
                  {label}
                </button>
              );
            })}
          </div>

          {/* Input Box */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSendMessage();
            }}
            className="p-3 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shrink-0 flex items-center gap-2"
          >
            <input
              type="text"
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              placeholder={
                language === 'Hindi'
                  ? 'छात्रवृत्ति या दस्तावेज़ सत्यापन के बारे में पूछें...'
                  : language === 'Punjabi'
                  ? 'ਸਕਾਲਰਸ਼ਿਪ ਜਾਂ ਦਸਤਾਵੇਜ਼ ਬਾਰੇ ਸਵਾਲ ਪੁੱਛੋ...'
                  : 'Ask about document flags, LPUNEST slabs, fee savings...'
              }
              className="flex-1 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 px-3.5 py-2.5 text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-hidden focus:ring-2 focus:ring-amber-500"
            />
            <button
              type="submit"
              disabled={isLoading || !inputMessage.trim()}
              className="p-2.5 bg-amber-600 hover:bg-amber-700 disabled:opacity-40 text-white rounded-xl transition-colors shrink-0 cursor-pointer"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}
    </>
  );
};

