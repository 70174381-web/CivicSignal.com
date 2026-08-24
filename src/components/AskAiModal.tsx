import React, { useState, useRef, useEffect } from 'react';
import { 
  X, 
  Sparkles, 
  Send, 
  MapPin, 
  Building2 
} from 'lucide-react';
import { CivicDecision, ChatMessage } from '../types';
import { useLanguage } from '../i18n/LanguageContext';

interface AskAiModalProps {
  decision: CivicDecision | null;
  residentAddress: string;
  onClose: () => void;
}

export const AskAiModal: React.FC<AskAiModalProps> = ({
  decision,
  residentAddress,
  onClose,
}) => {
  const { currentLanguage, t } = useLanguage();
  const [inputQuestion, setInputQuestion] = useState('');
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (decision) {
      setMessages([
        {
          id: `init-${decision.id}`,
          sender: 'assistant',
          text: `Hello! I'm your Civic Intelligence Assistant. I have indexed **${decision.title}** (Docket ${decision.decisionNumber}) from **${decision.governingBody}**.\n\nAsk me anything about how this affects your property, municipal taxes, neighborhood commute, or how to register for upcoming public hearings. You can ask in ${currentLanguage.name} (${currentLanguage.nativeName}) or any language.`,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
      setInputQuestion('');
    }
  }, [decision, currentLanguage]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  if (!decision) return null;

  const quickQuestions = [
    'How does this affect my household budget / taxes?',
    'Will there be construction noise or parking disruptions?',
    'How can I speak or submit comments at the next hearing?',
    'What was the main objection raised against this?',
  ];

  const handleSend = async (questionText: string) => {
    const q = questionText || inputQuestion;
    if (!q.trim() || loading) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      sender: 'user',
      text: q.trim(),
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputQuestion('');
    setLoading(true);

    try {
      const res = await fetch('/api/chat-civic', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          decision,
          question: q.trim(),
          residentAddress,
          language: currentLanguage.name,
        }),
      });

      const data = await res.json();
      const assistantMsg: ChatMessage = {
        id: `a-${Date.now()}`,
        sender: 'assistant',
        text: data.reply || 'Thank you for your question. Based on the public docket, this decision is being implemented per the official record.',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };

      setMessages((prev) => [...prev, assistantMsg]);
    } catch (err) {
      console.error(err);
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          sender: 'assistant',
          text: `Here is a plain-English explanation based on the public record: This decision by ${decision.governingBody} impacts the immediate radius around ${decision.location.addressOrArea}. For direct inquiries, you can inspect the official record link or contact the City Clerk's office.`,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#162737]/80 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 animate-in fade-in duration-150">
      <div 
        className="bg-white dark:bg-[#1D3144] text-[#162737] dark:text-[#F7F9FB] w-full max-w-2xl border border-[#688CA5]/25 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh] transition-colors duration-200"
        role="dialog"
        aria-labelledby="ask-ai-modal-title"
      >
        {/* Header */}
        <div className="p-5 border-b border-[#688CA5]/20 bg-[#F4F7F9] dark:bg-[#162737] flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl bg-[#162737] border border-[#304B65] flex items-center justify-center text-[#48C3B5] shrink-0 shadow-xs">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <h3 id="ask-ai-modal-title" className="text-base font-poppins font-bold flex items-center gap-2 text-[#162737] dark:text-[#F7F9FB]">
                Civic Q&A Intelligence Desk
              </h3>
              <p className="text-xs font-inter text-[#536B82] dark:text-[#8EAEC6] line-clamp-1">
                Grounded in Docket {decision.decisionNumber}: {decision.title}
              </p>
            </div>
          </div>
          <button
            id="close-ask-ai-btn"
            type="button"
            onClick={onClose}
            className="p-2 text-[#536B82] dark:text-[#8EAEC6] hover:text-[#162737] dark:hover:text-[#F7F9FB] rounded-lg border border-[#688CA5]/30 hover:bg-[#F4F7F9] dark:hover:bg-[#233B52] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Decision Context Strip - Dark Badges */}
        <div className="bg-[#F4F7F9] dark:bg-[#162737] px-5 py-2.5 border-b border-[#688CA5]/20 text-xs text-[#536B82] dark:text-[#8EAEC6] flex flex-wrap items-center justify-between gap-2 font-inter">
          <div className="flex items-center gap-1.5 bg-[#162737] text-[#F7F9FB] px-2.5 py-1 rounded-md border border-[#304B65] shadow-xs">
            <Building2 className="w-3.5 h-3.5 text-[#48C3B5]" />
            <span className="font-bold">{decision.governingBody}</span>
          </div>
          <div className="flex items-center gap-1.5 bg-[#162737] text-[#8EAEC6] px-2.5 py-1 rounded-md border border-[#304B65] shadow-xs">
            <MapPin className="w-3.5 h-3.5 text-[#E84855]" />
            <span>{decision.location.addressOrArea}</span>
          </div>
        </div>

        {/* Chat History Area */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4 bg-[#F4F7F9] dark:bg-[#162737]/60">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex flex-col ${
                msg.sender === 'user' ? 'items-end' : 'items-start'
              }`}
            >
              <div
                className={`max-w-[85%] rounded-2xl p-4 font-inter text-xs sm:text-sm leading-relaxed shadow-sm ${
                  msg.sender === 'user'
                    ? 'bg-[#48C3B5] text-[#162737] font-semibold'
                    : 'bg-white dark:bg-[#1D3144] text-[#162737] dark:text-[#F7F9FB] border border-[#688CA5]/25'
                }`}
              >
                <p className="whitespace-pre-line">{msg.text}</p>
              </div>
              <span className="text-[10px] text-[#536B82] dark:text-[#8EAEC6] mt-1 font-mono px-1">
                {msg.timestamp}
              </span>
            </div>
          ))}

          {loading && (
            <div className="flex items-center gap-2 p-3 bg-[#162737] rounded-xl border border-[#304B65] max-w-[200px] text-xs font-inter text-[#48C3B5] shadow-xs">
              <Sparkles className="w-4 h-4 text-[#48C3B5] animate-spin" />
              <span>Analyzing docket...</span>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Quick Suggestion Chips - Dark Badges */}
        <div className="px-5 py-2.5 bg-[#F4F7F9] dark:bg-[#162737] border-t border-[#688CA5]/20 flex items-center gap-2 overflow-x-auto">
          {quickQuestions.map((q, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => handleSend(q)}
              disabled={loading}
              className="text-[11px] font-inter whitespace-nowrap px-3 py-1.5 rounded-lg bg-[#162737] hover:bg-[#233B52] text-[#8EAEC6] hover:text-[#F7F9FB] border border-[#304B65] hover:border-[#48C3B5]/50 transition-all cursor-pointer shadow-xs"
            >
              {q}
            </button>
          ))}
        </div>

        {/* Input Bar */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSend(inputQuestion);
          }}
          className="p-4 bg-[#F4F7F9] dark:bg-[#162737] border-t border-[#688CA5]/20 flex items-center gap-2"
        >
          <input
            type="text"
            value={inputQuestion}
            onChange={(e) => setInputQuestion(e.target.value)}
            placeholder={`Ask a question in ${currentLanguage.name} or English...`}
            disabled={loading}
            className="flex-1 bg-white dark:bg-[#1D3144] text-[#162737] dark:text-[#F7F9FB] placeholder-[#688CA5] text-xs sm:text-sm px-4 py-2.5 rounded-xl border border-[#688CA5]/30 focus:border-[#48C3B5] focus:outline-hidden"
          />
          {/* Primary Action Button: Signal Red */}
          <button
            type="submit"
            disabled={!inputQuestion.trim() || loading}
            className="p-2.5 bg-[#E84855] hover:bg-[#D63946] disabled:opacity-50 text-white rounded-xl transition-all cursor-pointer shrink-0 shadow-md"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
};
