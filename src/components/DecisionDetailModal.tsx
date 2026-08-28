import React, { useState, useEffect } from 'react';
import { 
  X, 
  ExternalLink, 
  MapPin, 
  ShieldCheck,
  Video,
  FileText, 
  Sparkles, 
  Send, 
  Share2, 
  Bookmark, 
  Check,
  FileDown,
  Loader2
} from 'lucide-react';
import { CivicDecision } from '../types';
import { exportDecisionToPdf } from '../utils/pdfExport';
import { trackDecisionView, trackDecisionExportPdf, trackEvent } from '../utils/analytics';

interface DecisionDetailModalProps {
  decision: CivicDecision | null;
  residentAddress: string;
  onClose: () => void;
  onOpenAskAi: (decision: CivicDecision) => void;
  onOpenDraftComment: (decision: CivicDecision) => void;
  isSaved?: boolean;
  onToggleSave?: (decisionId: string) => void;
}

export const DecisionDetailModal: React.FC<DecisionDetailModalProps> = ({
  decision,
  onClose,
  onOpenAskAi,
  onOpenDraftComment,
  isSaved = false,
  onToggleSave,
}) => {
  const [copiedToast, setCopiedToast] = useState(false);
  const [isExportingPdf, setIsExportingPdf] = useState(false);
  const [pdfSuccessToast, setPdfSuccessToast] = useState(false);

  useEffect(() => {
    if (decision) {
      trackDecisionView({
        id: decision.id,
        title: decision.title,
        category: decision.category,
        decisionNumber: decision.decisionNumber,
        city: decision.location.city,
      });
    }
  }, [decision]);

  if (!decision) return null;

  const getSourceTypeLabel = (type: string) => {
    switch (type) {
      case 'meeting_video':
        return 'Official Video Recording';
      case 'agenda_pdf':
        return 'Official Agenda PDF';
      default:
        return 'Municipal Docket';
    }
  };

  const handleShare = () => {
    const textToCopy = `${decision.title}\n\nSummary:\n${decision.plainEnglishSummary}\n\nOfficial Source: ${decision.source.url}`;
    navigator.clipboard.writeText(textToCopy);
    trackEvent('share_civic_decision', {
      decision_id: decision.id,
      decision_number: decision.decisionNumber,
    });
    setCopiedToast(true);
    setTimeout(() => setCopiedToast(false), 2000);
  };

  const handleExportPdf = () => {
    if (isExportingPdf) return;
    setIsExportingPdf(true);

    try {
      exportDecisionToPdf(decision);
      trackDecisionExportPdf({
        id: decision.id,
        title: decision.title,
        decisionNumber: decision.decisionNumber,
      });
      setPdfSuccessToast(true);
      setTimeout(() => setPdfSuccessToast(false), 2500);
    } catch (err) {
      console.error('Failed to export PDF:', err);
    } finally {
      setIsExportingPdf(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#162737]/80 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 animate-in fade-in duration-150">
      <div 
        className="bg-white dark:bg-[#1D3144] text-[#162737] dark:text-[#F7F9FB] w-full max-w-3xl border border-[#688CA5]/25 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[92vh] transition-colors duration-200"
        role="dialog"
        aria-labelledby="decision-detail-title"
      >
        {/* Modal Top Header */}
        <div className="p-5 sm:p-7 border-b border-[#688CA5]/20 bg-[#F4F7F9] dark:bg-[#162737] flex items-start justify-between gap-4">
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2 mb-2.5 flex-wrap font-inter">
              <span className="px-3 py-1 text-[11px] font-mono font-bold bg-[#162737] text-[#48C3B5] uppercase rounded-lg border border-[#304B65] shadow-xs">
                Docket #{decision.decisionNumber}
              </span>
              <span className="text-xs text-[#536B82] dark:text-[#8EAEC6] font-poppins font-bold uppercase tracking-wider">
                {decision.governingBody}
              </span>

              {/* Verified Source Badge */}
              <span 
                id="modal-verified-source-badge"
                className="inline-flex items-center gap-1 bg-[#162737] text-[#48C3B5] border border-[#48C3B5]/40 text-[10px] font-poppins font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-lg shadow-xs"
                title="Verified against government records and published dockets"
              >
                <ShieldCheck className="w-3.5 h-3.5 text-[#48C3B5] shrink-0" />
                <span>Verified Source</span>
              </span>

              <span className="text-[#688CA5]">•</span>
              <span className="text-xs text-[#536B82] dark:text-[#8EAEC6] font-inter font-normal">
                Decided on {decision.meetingDate}
              </span>
            </div>

            <h3 id="decision-detail-title" className="text-xl sm:text-2xl font-poppins font-bold leading-snug text-[#162737] dark:text-[#F7F9FB]">
              {decision.title}
            </h3>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {/* Quick Header Export to PDF Button */}
            <button
              type="button"
              id="header-export-pdf-btn"
              onClick={handleExportPdf}
              disabled={isExportingPdf}
              className="p-2 text-[#48C3B5] hover:text-[#36B4A6] rounded-xl border border-[#48C3B5]/40 hover:bg-[#48C3B5]/10 transition-all shrink-0 cursor-pointer"
              title="Export clean summary to PDF for offline reading"
              aria-label="Export to PDF"
            >
              {pdfSuccessToast ? (
                <Check className="w-5 h-5 text-[#48C3B5]" />
              ) : isExportingPdf ? (
                <Loader2 className="w-5 h-5 animate-spin text-[#48C3B5]" />
              ) : (
                <FileDown className="w-5 h-5" />
              )}
            </button>

            <button
              id="close-decision-detail-btn"
              type="button"
              onClick={onClose}
              className="p-2 text-[#536B82] dark:text-[#8EAEC6] hover:text-[#162737] dark:hover:text-[#F7F9FB] rounded-xl border border-[#688CA5]/30 hover:bg-[#F4F7F9] dark:hover:bg-[#233B52] transition-colors shrink-0 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-7 space-y-5 bg-white dark:bg-[#1D3144] font-inter">
          {/* Location & Status Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 p-4 bg-[#F4F7F9] dark:bg-[#162737] rounded-xl border border-[#688CA5]/25 text-xs">
            <div className="flex items-center gap-2 text-[#162737] dark:text-[#F7F9FB] flex-wrap">
              <MapPin className="w-4 h-4 text-[#E84855] shrink-0" />
              <span>
                <strong className="uppercase text-[10px] font-poppins font-bold text-[#536B82] dark:text-[#8EAEC6]">Location:</strong> {decision.location.addressOrArea} ({decision.location.neighborhood}, {decision.location.city})
              </span>
              {decision.location.distanceMiles !== undefined && (
                <span className="font-poppins font-bold text-[#E84855] bg-[#162737] px-2.5 py-1 rounded-md text-[10px] uppercase border border-[#E84855]/30 shadow-xs">
                  {decision.location.distanceMiles} miles away
                </span>
              )}
            </div>

            <div className="flex items-center gap-2">
              <span className="font-poppins text-[10px] font-bold uppercase tracking-wider px-3 py-1 rounded-lg bg-[#162737] text-[#8EAEC6] border border-[#304B65] shadow-xs">
                {decision.status === 'approved' ? 'Passed' : decision.status === 'public_comment' ? 'Public Comment Open' : 'In Committee'}
              </span>
            </div>
          </div>

          {/* Plain English Translation Section */}
          <div className="p-5 bg-[#F4F7F9] dark:bg-[#162737] rounded-xl border border-[#688CA5]/25 space-y-3 relative">
            <div className="flex items-center justify-between gap-2 border-b border-[#688CA5]/15 pb-2">
              <div className="font-poppins text-[11px] font-bold uppercase tracking-wider text-[#48C3B5] flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Plain English Summary</span>
              </div>

              {/* Inline PDF Action */}
              <button
                type="button"
                id="inline-export-pdf-btn"
                onClick={handleExportPdf}
                disabled={isExportingPdf}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-mono font-semibold rounded-lg bg-[#48C3B5]/10 hover:bg-[#48C3B5]/20 text-[#48C3B5] border border-[#48C3B5]/30 transition-colors cursor-pointer"
                title="Export clean summary to PDF for offline reading"
              >
                {pdfSuccessToast ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Saved!</span>
                  </>
                ) : isExportingPdf ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Exporting...</span>
                  </>
                ) : (
                  <>
                    <FileDown className="w-3.5 h-3.5" />
                    <span>Export PDF</span>
                  </>
                )}
              </button>
            </div>

            <p className="text-base font-inter text-[#162737] dark:text-[#F7F9FB] leading-relaxed font-normal pt-1">
              {decision.plainEnglishSummary}
            </p>

            {/* Vote tally if available */}
            {decision.voteTally && (
              <div className="p-3.5 bg-white dark:bg-[#1D3144] rounded-xl border border-[#688CA5]/30 text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-2 font-inter">
                <span className="font-poppins font-bold uppercase tracking-wider text-[#536B82] dark:text-[#8EAEC6]">
                  Official Roll Call Vote
                </span>
                <div className="flex items-center gap-4">
                  <span className="font-bold text-emerald-600 dark:text-emerald-400">Yes: {decision.voteTally.yes}</span>
                  <span className="font-bold text-[#E84855]">No: {decision.voteTally.no}</span>
                  {decision.voteTally.details && (
                    <span className="text-[#536B82] dark:text-[#8EAEC6] italic">({decision.voteTally.details})</span>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Impact Breakdown Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-[#F4F7F9] dark:bg-[#162737] p-4 rounded-xl border-l-4 border-[#48C3B5] border border-[#688CA5]/20 space-y-1">
              <span className="font-poppins text-[10px] font-bold uppercase tracking-wider text-[#48C3B5] block mb-1">
                Who is affected
              </span>
              <p className="font-inter text-sm text-[#162737] dark:text-[#F7F9FB] leading-relaxed">
                {decision.impactHighlights.whoIsAffected}
              </p>
            </div>

            <div className="bg-[#F4F7F9] dark:bg-[#162737] p-4 rounded-xl border-l-4 border-[#E84855] border border-[#688CA5]/20 space-y-1">
              <span className="font-poppins text-[10px] font-bold uppercase tracking-wider text-[#E84855] block mb-1">
                Financial Impact
              </span>
              <p className="font-inter text-sm text-[#162737] dark:text-[#F7F9FB] leading-relaxed">
                {decision.impactHighlights.financialImpact}
              </p>
            </div>
          </div>

          {/* Key Takeaways & Community Considerations */}
          <div className="bg-[#F4F7F9] dark:bg-[#162737] p-4 sm:p-5 rounded-xl border border-[#688CA5]/25 space-y-4">
            <div>
              <span className="font-poppins text-[10px] font-bold uppercase tracking-wider text-[#536B82] dark:text-[#8EAEC6] block mb-2">
                Directives & Key Points
              </span>
              <ul className="space-y-1.5 font-inter text-sm text-[#162737] dark:text-[#F7F9FB]">
                {decision.keyTakeaways.map((point, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="text-[#48C3B5] font-bold mt-0.5">—</span>
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-3 border-t border-[#688CA5]/20">
              <div className="p-4 bg-white dark:bg-[#1D3144] rounded-xl border border-[#688CA5]/25">
                <span className="font-poppins text-[10px] font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400 block mb-2">
                  Expected Benefits
                </span>
                <ul className="space-y-1.5 font-inter text-xs text-[#162737] dark:text-[#F7F9FB]">
                  {decision.impactHighlights.pros.map((pro, i) => (
                    <li key={i} className="flex items-start gap-1.5 font-medium">
                      <span className="text-emerald-500 font-bold shrink-0">✓</span>
                      <span>{pro}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {decision.impactHighlights.consOrConcerns.length > 0 && (
                <div className="p-4 bg-white dark:bg-[#1D3144] rounded-xl border border-[#688CA5]/25">
                  <span className="font-poppins text-[10px] font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400 block mb-2">
                    Community Concerns
                  </span>
                  <ul className="space-y-1.5 font-inter text-xs text-[#162737] dark:text-[#F7F9FB]">
                    {decision.impactHighlights.consOrConcerns.map((con, i) => (
                      <li key={i} className="flex items-start gap-1.5 font-medium">
                        <span className="text-amber-500 font-bold shrink-0">•</span>
                        <span>{con}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            {decision.impactHighlights.actionRequired && (
              <div className="p-4 bg-white dark:bg-[#1D3144] rounded-xl border border-[#48C3B5]/40 text-xs font-inter text-[#162737] dark:text-[#F7F9FB]">
                <strong className="font-poppins uppercase text-[10px] font-bold tracking-wider block mb-0.5 text-[#48C3B5]">
                  Resident Action Required:
                </strong>
                {decision.impactHighlights.actionRequired}
              </div>
            )}
          </div>

          {/* Official Source Link Card with Verified Source Badge & Direct URL */}
          <div className="bg-[#F4F7F9] dark:bg-[#162737] text-[#162737] dark:text-[#F7F9FB] p-5 sm:p-6 rounded-2xl border border-[#688CA5]/25 space-y-4 shadow-md">
            <div className="flex flex-wrap items-center justify-between gap-2 font-inter border-b border-[#688CA5]/20 pb-3">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="inline-flex items-center gap-1.5 bg-[#162737] text-[#48C3B5] border border-[#48C3B5]/40 px-3 py-1 text-xs font-poppins font-bold uppercase tracking-wider rounded-lg shadow-xs">
                  <ShieldCheck className="w-4 h-4 text-[#48C3B5]" />
                  <span>Verified Source</span>
                </span>
                <span className="text-xs text-[#536B82] dark:text-[#8EAEC6] font-mono font-bold">
                  {decision.source.sourceDomain || 'Government Public Records'}
                </span>
              </div>
              <span className="text-xs text-[#536B82] dark:text-[#8EAEC6] font-normal">
                Published {decision.source.publicationDate}
              </span>
            </div>

            <div className="flex items-start gap-3.5">
              <div className="p-3 bg-[#162737] rounded-xl border border-[#304B65] text-[#48C3B5] shrink-0 mt-0.5 shadow-xs">
                {decision.source.type === 'meeting_video' ? (
                  <Video className="w-6 h-6" />
                ) : (
                  <FileText className="w-6 h-6" />
                )}
              </div>
              <div className="space-y-1 flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-[11px] font-poppins font-bold uppercase tracking-wider text-[#536B82] dark:text-[#8EAEC6]">
                    {getSourceTypeLabel(decision.source.type)}
                  </span>
                  {decision.source.displayLocationText && (
                    <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-[#48C3B5]/20 text-[#48C3B5] border border-[#48C3B5]/30">
                      {decision.source.displayLocationText}
                    </span>
                  )}
                </div>
                <h5 className="font-poppins text-base font-bold text-[#162737] dark:text-[#F7F9FB] leading-snug">
                  {decision.source.title}
                </h5>
                <p className="font-inter text-xs text-[#536B82] dark:text-[#8EAEC6]">
                  Official Repository: <strong className="text-[#162737] dark:text-[#F7F9FB] font-semibold">{decision.source.portalName}</strong>
                </p>
                {decision.source.linkAccuracyNote && (
                  <p className="font-mono text-xs text-[#48C3B5] pt-0.5">
                    {decision.source.linkAccuracyNote}
                  </p>
                )}
              </div>
            </div>

            <div className="pt-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-t border-[#688CA5]/20">
              <div className="text-xs text-[#536B82] dark:text-[#8EAEC6] font-inter">
                <span>Direct deep-link to primary government registry: </span>
                <span className="font-mono font-semibold text-[#162737] dark:text-[#F7F9FB]">{decision.source.sourceDomain || decision.source.portalName}</span>
              </div>
              <a
                id="modal-official-source-link"
                href={decision.source.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-[#48C3B5] hover:bg-[#36B4A6] text-[#162737] font-poppins text-xs font-bold uppercase tracking-wider rounded-xl transition-all cursor-pointer shrink-0 shadow-md hover:scale-102"
                title={`Open official primary document at ${decision.source.url}`}
              >
                <FileText className="w-4 h-4 text-[#162737]" />
                <span>Read Official Document</span>
                <ExternalLink className="w-3.5 h-3.5 text-[#162737]" />
              </a>
            </div>
          </div>
        </div>

        {/* Modal Footer Actions */}
        <div className="p-4 sm:p-5 bg-[#F4F7F9] dark:bg-[#162737] border-t border-[#688CA5]/20 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 w-full sm:w-auto flex-wrap">
            {/* Direct Official Document Deep Link in Footer */}
            <a
              id="footer-read-official-doc-btn"
              href={decision.source.url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-3.5 py-2.5 bg-[#162737] hover:bg-[#233B52] text-[#48C3B5] hover:text-[#36B4A6] rounded-xl border border-[#48C3B5]/50 font-poppins text-xs font-bold uppercase tracking-wider transition-all cursor-pointer shadow-xs hover:scale-102"
              title={`Read primary official record at ${decision.source.url}`}
            >
              <ExternalLink className="w-4 h-4 text-[#48C3B5]" />
              <span>Read Official Document</span>
            </a>

            {/* Ask AI */}
            <button
              id="detail-ask-ai-btn"
              type="button"
              onClick={() => {
                onClose();
                onOpenAskAi(decision);
              }}
              className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-3.5 py-2.5 bg-[#162737] hover:bg-[#233B52] text-[#F7F9FB] rounded-xl border border-[#304B65] font-poppins text-xs font-bold uppercase tracking-wider transition-all cursor-pointer shadow-xs hover:scale-102"
            >
              <Sparkles className="w-4 h-4 text-[#48C3B5]" />
              <span>Ask Question</span>
            </button>

            {/* Draft comment */}
            <button
              id="detail-draft-comment-btn"
              type="button"
              onClick={() => {
                onClose();
                onOpenDraftComment(decision);
              }}
              className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-3.5 py-2.5 bg-[#162737] hover:bg-[#233B52] text-[#E84855] rounded-xl border border-[#E84855]/40 font-poppins text-xs font-bold uppercase tracking-wider transition-all cursor-pointer shadow-xs hover:scale-102"
            >
              <Send className="w-4 h-4 text-[#E84855]" />
              <span>Draft Comment</span>
            </button>

            {/* Main Export to PDF Button */}
            <button
              id="detail-export-pdf-btn"
              type="button"
              onClick={handleExportPdf}
              disabled={isExportingPdf}
              className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-3.5 py-2.5 bg-[#48C3B5] hover:bg-[#36B4A6] text-[#162737] rounded-xl font-poppins text-xs font-bold uppercase tracking-wider transition-all cursor-pointer shadow-md hover:scale-102"
              title="Download a clean, readable PDF document of this summary for offline reading"
            >
              {pdfSuccessToast ? (
                <>
                  <Check className="w-4 h-4 text-[#162737]" />
                  <span>PDF Downloaded!</span>
                </>
              ) : isExportingPdf ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin text-[#162737]" />
                  <span>Generating PDF...</span>
                </>
              ) : (
                <>
                  <FileDown className="w-4 h-4 text-[#162737]" />
                  <span>Export to PDF</span>
                </>
              )}
            </button>
          </div>

          <div className="flex items-center gap-2.5 w-full sm:w-auto justify-end">
            <button
              type="button"
              onClick={handleShare}
              className="p-2.5 bg-[#162737] hover:bg-[#233B52] text-[#8EAEC6] hover:text-[#F7F9FB] rounded-xl border border-[#304B65] transition-all cursor-pointer shadow-xs hover:scale-105"
              title="Share summary"
            >
              {copiedToast ? <Check className="w-4 h-4 text-[#48C3B5]" /> : <Share2 className="w-4 h-4" />}
            </button>

            {onToggleSave && (
              <button
                type="button"
                onClick={() => onToggleSave(decision.id)}
                className={`p-2.5 rounded-xl border transition-all cursor-pointer shadow-xs hover:scale-105 ${
                  isSaved
                    ? 'bg-[#E84855] text-white border-[#E84855]'
                    : 'bg-[#162737] text-[#8EAEC6] hover:text-[#F7F9FB] border-[#304B65] hover:bg-[#233B52]'
                }`}
                title={isSaved ? 'Remove from saved' : 'Save docket'}
              >
                <Bookmark className="w-4 h-4" />
              </button>
            )}

            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 bg-[#162737] hover:bg-[#233B52] text-[#F7F9FB] rounded-xl font-poppins text-xs font-bold uppercase tracking-wider transition-all cursor-pointer shadow-xs hover:scale-102 border border-[#304B65]"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

