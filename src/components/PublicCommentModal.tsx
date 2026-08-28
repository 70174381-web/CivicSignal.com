import React, { useState } from 'react';
import { 
  X, 
  Sparkles, 
  Copy, 
  Check, 
  Mail, 
  Mic 
} from 'lucide-react';
import { CivicDecision, PublicCommentDraft } from '../types';
import { trackPublicCommentDrafted, trackEvent } from '../utils/analytics';

interface PublicCommentModalProps {
  decision: CivicDecision | null;
  residentAddress: string;
  onClose: () => void;
}

export const PublicCommentModal: React.FC<PublicCommentModalProps> = ({
  decision,
  residentAddress,
  onClose,
}) => {
  const [stance, setStance] = useState<string>('Strongly Support');
  const [residentNotes, setResidentNotes] = useState('');
  const [loading, setLoading] = useState(false);
  const [draft, setDraft] = useState<PublicCommentDraft | null>(null);
  const [copiedSubject, setCopiedSubject] = useState(false);
  const [copiedBody, setCopiedBody] = useState(false);

  if (!decision) return null;

  const handleGenerate = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/draft-comment', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          decision,
          stance,
          residentNotes,
          residentAddress,
          language: 'English',
        }),
      });
      const data = await res.json();
      if (data.draft) {
        setDraft(data.draft);
        trackPublicCommentDrafted(decision.id, 'constructive', stance);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const copySubject = () => {
    if (!draft) return;
    navigator.clipboard.writeText(draft.subject);
    trackEvent('copy_comment_subject', { decision_id: decision.id });
    setCopiedSubject(true);
    setTimeout(() => setCopiedSubject(false), 2000);
  };

  const copyBody = () => {
    if (!draft) return;
    navigator.clipboard.writeText(draft.body);
    trackEvent('copy_comment_body', { decision_id: decision.id });
    setCopiedBody(true);
    setTimeout(() => setCopiedBody(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#162737]/80 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 animate-in fade-in duration-150">
      <div 
        className="bg-white dark:bg-[#1D3144] text-[#162737] dark:text-[#F7F9FB] w-full max-w-3xl border border-[#688CA5]/25 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh] transition-colors duration-200"
        role="dialog"
        aria-labelledby="comment-modal-title"
      >
        {/* Header */}
        <div className="p-5 border-b border-[#688CA5]/20 bg-[#F4F7F9] dark:bg-[#162737] flex items-center justify-between">
          <div>
            <h3 id="comment-modal-title" className="text-lg font-poppins font-bold flex items-center gap-2 text-[#162737] dark:text-[#F7F9FB]">
              Draft Public Comment & Hearing Testimony
            </h3>
            <p className="text-xs font-inter text-[#536B82] dark:text-[#8EAEC6] mt-0.5">
              Submit your perspective directly to the clerk and council members of {decision.governingBody}
            </p>
          </div>
          <button
            id="close-comment-modal-btn"
            type="button"
            onClick={onClose}
            className="p-2 text-[#536B82] dark:text-[#8EAEC6] hover:text-[#162737] dark:hover:text-[#F7F9FB] rounded-lg border border-[#688CA5]/30 hover:bg-[#F4F7F9] dark:hover:bg-[#233B52] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-5 bg-white dark:bg-[#1D3144] font-inter">
          {/* Target Docket Summary */}
          <div className="p-4 bg-[#F4F7F9] dark:bg-[#162737] rounded-xl border border-[#688CA5]/25 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
            <div>
              <span className="font-poppins font-bold uppercase tracking-wider text-[#48C3B5] text-[10px] block">
                Target Legislative Matter
              </span>
              <div className="font-poppins font-bold text-[#162737] dark:text-[#F7F9FB] text-sm mt-0.5">
                {decision.title}
              </div>
              <div className="text-[#536B82] dark:text-[#8EAEC6] text-[11px] mt-0.5">
                Docket #{decision.decisionNumber} • {decision.governingBody}
              </div>
            </div>
            {decision.publicCommentDeadline && (
              <div className="bg-[#162737] border border-[#E84855]/40 px-3 py-1.5 rounded-lg text-[#E84855] font-poppins font-bold uppercase tracking-wider text-[11px] shrink-0 text-center shadow-xs">
                Deadline: {decision.publicCommentDeadline}
              </div>
            )}
          </div>

          {/* Configuration Form */}
          <div className="space-y-4">
            <div>
              <label className="block font-poppins text-[11px] font-bold uppercase tracking-wider text-[#536B82] dark:text-[#8EAEC6] mb-2">
                1. Select your stance
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {[
                  { label: 'Strongly Support', display: 'Strongly Support', activeCls: 'bg-[#162737] text-emerald-400 border-emerald-500' },
                  { label: 'Support with Amendments', display: 'Amendments', activeCls: 'bg-[#162737] text-[#48C3B5] border-[#48C3B5]' },
                  { label: 'Oppose / Concern', display: 'Concerns', activeCls: 'bg-[#162737] text-amber-400 border-amber-500' },
                  { label: 'Strongly Oppose', display: 'Oppose', activeCls: 'bg-[#162737] text-[#E84855] border-[#E84855]' },
                ].map((item) => (
                  <button
                    key={item.label}
                    type="button"
                    onClick={() => setStance(item.label)}
                    className={`px-3 py-2.5 text-xs font-poppins font-bold uppercase tracking-wider transition-all rounded-xl cursor-pointer border ${
                      stance === item.label
                        ? `${item.activeCls} shadow-xs ring-2 ring-[#48C3B5]`
                        : 'bg-[#162737] text-[#8EAEC6] border-[#304B65] hover:bg-[#233B52] hover:text-[#F7F9FB]'
                    }`}
                  >
                    {item.display}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block font-poppins text-[11px] font-bold uppercase tracking-wider text-[#536B82] dark:text-[#8EAEC6] mb-1.5">
                2. Your perspective or questions (optional)
              </label>
              <textarea
                value={residentNotes}
                onChange={(e) => setResidentNotes(e.target.value)}
                placeholder="e.g. As a resident living 2 blocks away, I want to make sure pedestrian crosswalks and traffic signals are installed before construction starts..."
                rows={3}
                className="w-full p-3.5 bg-[#F4F7F9] dark:bg-[#162737] text-[#162737] dark:text-[#F7F9FB] placeholder-[#688CA5] text-xs sm:text-sm font-inter rounded-xl border border-[#688CA5]/30 focus:border-[#48C3B5] focus:outline-hidden transition-all"
              />
            </div>

            {/* Primary Button: Signal Red */}
            <button
              id="generate-comment-btn"
              type="button"
              onClick={handleGenerate}
              disabled={loading}
              className="w-full py-3 bg-[#E84855] hover:bg-[#D63946] disabled:opacity-50 text-white font-poppins text-xs font-bold uppercase tracking-wider rounded-xl transition-all cursor-pointer flex items-center justify-center gap-2 shadow-lg shadow-[#E84855]/25"
            >
              <Sparkles className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
              <span>{loading ? 'Drafting Official Testimony...' : 'Draft Official Testimony'}</span>
            </button>
          </div>

          {/* Generated Testimony Output */}
          {draft && (
            <div className="p-4 sm:p-5 bg-[#F4F7F9] dark:bg-[#162737] rounded-xl border border-[#688CA5]/25 space-y-4 animate-in fade-in">
              <div className="flex items-center justify-between border-b border-[#688CA5]/20 pb-3">
                <div className="flex items-center gap-2">
                  <Mail className="w-4 h-4 text-[#48C3B5]" />
                  <span className="font-poppins text-xs font-bold uppercase tracking-wider text-[#162737] dark:text-[#F7F9FB]">
                    Official Submission Draft
                  </span>
                </div>
                <div className="text-xs text-[#536B82] dark:text-[#8EAEC6]">
                  Target: <strong className="text-[#162737] dark:text-[#F7F9FB]">{draft.submissionTargetEmail || 'Clerk of the Board'}</strong>
                </div>
              </div>

              {/* Subject Line */}
              <div className="space-y-1">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-poppins font-bold uppercase tracking-wider text-[#536B82] dark:text-[#8EAEC6]">
                    Subject Line
                  </span>
                  <button
                    type="button"
                    onClick={copySubject}
                    className="text-[10px] font-poppins font-bold uppercase text-[#48C3B5] hover:underline flex items-center gap-1 cursor-pointer"
                  >
                    {copiedSubject ? <Check className="w-3 h-3 text-[#48C3B5]" /> : <Copy className="w-3 h-3" />}
                    <span>{copiedSubject ? 'Copied!' : 'Copy Subject'}</span>
                  </button>
                </div>
                <div className="p-2.5 bg-white dark:bg-[#1D3144] rounded-lg border border-[#688CA5]/30 text-xs font-mono text-[#162737] dark:text-[#F7F9FB] font-bold">
                  {draft.subject}
                </div>
              </div>

              {/* Body Text */}
              <div className="space-y-1">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-poppins font-bold uppercase tracking-wider text-[#536B82] dark:text-[#8EAEC6]">
                    Formal Testimony Body
                  </span>
                  <button
                    type="button"
                    onClick={copyBody}
                    className="text-[10px] font-poppins font-bold uppercase text-[#48C3B5] hover:underline flex items-center gap-1 cursor-pointer"
                  >
                    {copiedBody ? <Check className="w-3 h-3 text-[#48C3B5]" /> : <Copy className="w-3 h-3" />}
                    <span>{copiedBody ? 'Copied!' : 'Copy Body'}</span>
                  </button>
                </div>
                <div className="p-3.5 bg-white dark:bg-[#1D3144] rounded-lg border border-[#688CA5]/30 text-xs sm:text-sm font-inter text-[#162737] dark:text-[#F7F9FB] leading-relaxed whitespace-pre-wrap font-normal">
                  {draft.body}
                </div>
              </div>

              {/* 2-Minute Verbal Podium Talking Points */}
              {draft.talkingPoints && draft.talkingPoints.length > 0 && (
                <div className="p-3.5 bg-white dark:bg-[#1D3144] rounded-lg border border-[#E84855]/30 space-y-2">
                  <div className="flex items-center gap-2 text-[#E84855] text-xs font-poppins font-bold uppercase tracking-wider">
                    <Mic className="w-4 h-4" />
                    <span>2-Minute Podium Talking Points</span>
                  </div>
                  <ul className="space-y-1 font-inter text-xs text-[#162737] dark:text-[#F7F9FB]">
                    {draft.talkingPoints.map((point, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <span className="text-[#E84855] font-bold">•</span>
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 bg-[#F4F7F9] dark:bg-[#162737] border-t border-[#688CA5]/20 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 bg-[#162737] hover:bg-[#233B52] text-[#F7F9FB] rounded-lg font-poppins text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer border border-[#304B65]"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
