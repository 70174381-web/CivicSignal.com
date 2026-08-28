import React, { useState } from 'react';
import { 
  ExternalLink, 
  MapPin, 
  ShieldCheck,
  Video,
  FileText, 
  Share2, 
  Bookmark, 
  Check,
  ChevronDown,
  ChevronUp
} from 'lucide-react';
import { CivicDecision } from '../types';

interface DecisionCardProps {
  decision: CivicDecision;
  index?: number;
  onOpenDetail: (decision: CivicDecision) => void;
  onOpenAskAi: (decision: CivicDecision) => void;
  onOpenDraftComment: (decision: CivicDecision) => void;
  isSaved?: boolean;
  onToggleSave?: (decisionId: string) => void;
}

export const DecisionCard: React.FC<DecisionCardProps> = ({
  decision,
  index = 1,
  onOpenDetail,
  onOpenAskAi,
  onOpenDraftComment,
  isSaved = false,
  onToggleSave,
}) => {
  const [expanded, setExpanded] = useState(false);
  const [copiedToast, setCopiedToast] = useState(false);

  const formattedIndex = index < 10 ? `0${index}` : `${index}`;

  const copySummary = (e: React.MouseEvent) => {
    e.stopPropagation();
    const textToCopy = `${decision.title}\n\nSummary: ${decision.plainEnglishSummary}\n\nOfficial Source: ${decision.source.url}`;
    navigator.clipboard.writeText(textToCopy);
    setCopiedToast(true);
    setTimeout(() => setCopiedToast(false), 2000);
  };

  const getSourceTypeLabel = (type: string) => {
    switch (type) {
      case 'meeting_video':
        return 'Meeting Video Recording';
      case 'agenda_pdf':
        return 'Agenda & Staff Report (PDF)';
      case 'ordinance_doc':
        return 'Enacted Ordinance Document';
      case 'minutes':
        return 'Official Meeting Minutes';
      case 'portal_legistar':
        return 'Legistar Public Record';
      default:
        return 'Municipal Record & Docket';
    }
  };

  const getStatusBadge = () => {
    switch (decision.status) {
      case 'approved':
        return (
          <span className="font-mono text-xs px-2.5 py-0.5 rounded bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30 flex items-center gap-1.5 font-medium">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
            Passed
          </span>
        );
      case 'public_comment':
        return (
          <span className="font-mono text-xs px-2.5 py-0.5 rounded bg-[#e8563c]/15 text-[#e8563c] border border-[#e8563c]/30 flex items-center gap-1.5 font-medium">
            <span className="w-1.5 h-1.5 rounded-full bg-[#e8563c] animate-pulse"></span>
            Public comment open
          </span>
        );
      case 'in_committee':
        return (
          <span className="font-mono text-xs px-2.5 py-0.5 rounded bg-[#2ba89c]/15 text-[#2ba89c] border border-[#2ba89c]/30 flex items-center gap-1.5 font-medium">
            <span className="w-1.5 h-1.5 rounded-full bg-[#2ba89c]"></span>
            In Committee
          </span>
        );
      default:
        return (
          <span className="font-mono text-xs px-2.5 py-0.5 rounded bg-[var(--line-light)]/40 dark:bg-[var(--line-dark)] text-[#5c6b7f] dark:text-[#8b97a8] border border-[var(--line-light)] dark:border-[var(--line-dark)] font-medium">
            {decision.statusLabel || decision.status}
          </span>
        );
    }
  };

  return (
    <article
      id={`decision-card-${decision.id}`}
      className="group bg-white dark:bg-[#071522] border border-[var(--line-light)] dark:border-[var(--line-dark)] hover:border-[#2ba89c] rounded-lg p-5 sm:p-7 flex flex-col justify-between transition-all shadow-xs relative"
    >
      <div className="flex gap-4 sm:gap-6">
        {/* Left Column: Number Index */}
        <div className="flex flex-col items-center shrink-0 w-8 sm:w-10 pt-0.5">
          <span className="font-mono text-sm sm:text-base font-semibold text-[#2ba89c] bg-[#2ba89c]/10 border border-[#2ba89c]/30 w-8 sm:w-10 h-8 sm:h-10 rounded flex items-center justify-center">
            {formattedIndex}
          </span>
          <div className="w-px flex-1 bg-[var(--line-light)] dark:bg-[var(--line-dark)] group-hover:bg-[#2ba89c]/30 transition-colors mt-3 min-h-[40px]"></div>
        </div>

        {/* Right Column: Docket Information */}
        <div className="flex-1 flex flex-col min-w-0">
          
          {/* Meta Bar */}
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <div className="flex items-center flex-wrap gap-2">
              <span className="font-mono text-xs px-2.5 py-0.5 rounded bg-[#f4f1ea] dark:bg-[#0b1b2e] text-[#1c2430] dark:text-[#f4f1ea] border border-[var(--line-light)] dark:border-[var(--line-dark)] font-medium">
                {decision.governingBody}
              </span>
              
              <span 
                id={`verified-source-badge-${decision.id}`}
                className="inline-flex items-center gap-1 font-mono text-[11px] text-[#2ba89c] bg-[#2ba89c]/10 px-2 py-0.5 rounded border border-[#2ba89c]/30"
              >
                <ShieldCheck className="w-3 h-3 text-[#2ba89c] shrink-0" />
                <span>Verified Source</span>
              </span>

              <span className="font-mono text-xs text-[#5c6b7f] dark:text-[#8b97a8]">
                #{decision.decisionNumber}
              </span>

              {decision.location.distanceMiles !== undefined && (
                <span className="font-mono text-xs text-[#b8432f] dark:text-[#e8563c] bg-[#e8563c]/10 px-2 py-0.5 rounded">
                  {decision.location.distanceMiles < 0.1 ? 'In your block' : `${decision.location.distanceMiles} mi away`}
                </span>
              )}
            </div>

            <div>{getStatusBadge()}</div>
          </div>

          {/* Title with Fraunces serif */}
          <h2
            onClick={() => onOpenDetail(decision)}
            className="text-lg sm:text-xl font-fraunces font-medium text-[#1c2430] dark:text-[#f4f1ea] hover:text-[#2ba89c] transition-colors cursor-pointer mb-2.5 leading-snug"
          >
            {decision.title}
          </h2>

          {/* Location & Hearing Timing */}
          <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-[#5c6b7f] dark:text-[#8b97a8] mb-3.5">
            <span className="flex items-center gap-1 text-[#1c2430] dark:text-[#f4f1ea]">
              <MapPin className="w-3.5 h-3.5 text-[#e8563c] shrink-0" />
              <strong>{decision.location.addressOrArea}</strong> ({decision.location.neighborhood})
            </span>
            <span>•</span>
            <span>Hearing: {decision.meetingDate}</span>
            {decision.publicCommentDeadline && (
              <>
                <span>•</span>
                <span className="text-[#e8563c] font-semibold">
                  Comment deadline: {decision.publicCommentDeadline}
                </span>
              </>
            )}
          </div>

          {/* Plain English Body */}
          <p className="text-sm sm:text-base leading-relaxed text-[#384556] dark:text-[#cbd5e1] font-inter mb-4">
            {decision.plainEnglishSummary}
          </p>

          {/* Impact Breakdown Boxes */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4">
            <div className="bg-[#f4f1ea]/80 dark:bg-[#0b1b2e] p-3.5 rounded border-l-3 border-[#2ba89c] border border-[var(--line-light)] dark:border-[var(--line-dark)]">
              <span className="font-mono text-xs uppercase tracking-wider text-[#2ba89c] block mb-1 font-semibold">
                Who is affected
              </span>
              <p className="font-inter text-xs sm:text-sm text-[#1c2430] dark:text-[#f4f1ea] leading-snug">
                {decision.impactHighlights.whoIsAffected}
              </p>
            </div>

            <div className="bg-[#f4f1ea]/80 dark:bg-[#0b1b2e] p-3.5 rounded border-l-3 border-[#e8563c] border border-[var(--line-light)] dark:border-[var(--line-dark)]">
              <span className="font-mono text-xs uppercase tracking-wider text-[#e8563c] block mb-1 font-semibold">
                Financial Impact
              </span>
              <p className="font-inter text-xs sm:text-sm text-[#1c2430] dark:text-[#f4f1ea] leading-snug">
                {decision.impactHighlights.financialImpact}
              </p>
            </div>
          </div>

          {/* Collapsible Key Directives */}
          {expanded && (
            <div className="border-t border-[var(--line-light)] dark:border-[var(--line-dark)] pt-3.5 mb-4 space-y-3">
              <div>
                <span className="font-mono text-xs uppercase tracking-wider text-[#1c2430] dark:text-[#f4f1ea] block mb-2 font-semibold">
                  Directives & Key Points
                </span>
                <ul className="space-y-1.5 text-xs sm:text-sm font-inter text-[#1c2430] dark:text-[#f4f1ea]">
                  {decision.keyTakeaways.map((item, i) => (
                    <li key={i} className="flex items-start gap-2 bg-[#f4f1ea]/60 dark:bg-[#0b1b2e] p-2 rounded border border-[var(--line-light)] dark:border-[var(--line-dark)]">
                      <span className="text-[#2ba89c] font-bold">•</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                <div className="p-3 bg-emerald-500/5 rounded border border-emerald-500/20">
                  <span className="font-mono text-xs uppercase text-emerald-600 dark:text-emerald-400 block mb-1 font-semibold">
                    Expected Benefits
                  </span>
                  <ul className="space-y-1 text-xs font-inter text-[#1c2430] dark:text-[#f4f1ea]">
                    {decision.impactHighlights.pros.map((p, i) => (
                      <li key={i} className="flex items-start gap-1.5">
                        <span className="text-emerald-500 font-bold">✓</span>
                        <span>{p}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {decision.impactHighlights.consOrConcerns.length > 0 && (
                  <div className="p-3 bg-amber-500/5 rounded border border-amber-500/20">
                    <span className="font-mono text-xs uppercase text-amber-600 dark:text-amber-400 block mb-1 font-semibold">
                      Community Concerns
                    </span>
                    <ul className="space-y-1 text-xs font-inter text-[#1c2430] dark:text-[#f4f1ea]">
                      {decision.impactHighlights.consOrConcerns.map((c, i) => (
                        <li key={i} className="flex items-start gap-1.5">
                          <span className="text-amber-500 font-bold">•</span>
                          <span>{c}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Toggle Expand Link */}
          <button
            type="button"
            id={`toggle-expand-${decision.id}`}
            onClick={() => setExpanded(!expanded)}
            className="font-mono text-xs text-[#2ba89c] hover:underline flex items-center gap-1 mb-4 cursor-pointer self-start"
          >
            <span>{expanded ? 'Hide full details' : 'Read full analysis & directives'}</span>
            {expanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </button>

          {/* Bottom Line: Source Link & Action Buttons */}
          <div className="flex flex-col gap-3 pt-3.5 border-t border-[var(--line-light)] dark:border-[var(--line-dark)]">
            {/* Official Source Link Card */}
            <div className="bg-[#f4f1ea] dark:bg-[#0b1b2e] border border-[var(--line-light)] dark:border-[var(--line-dark)] rounded p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
              <div className="flex items-start sm:items-center gap-2.5 min-w-0">
                {decision.source.type === 'meeting_video' ? (
                  <div className="p-1.5 rounded bg-[#2ba89c]/15 text-[#2ba89c] shrink-0">
                    <Video className="w-4 h-4" />
                  </div>
                ) : (
                  <div className="p-1.5 rounded bg-[#2ba89c]/15 text-[#2ba89c] shrink-0">
                    <FileText className="w-4 h-4" />
                  </div>
                )}
                <div className="text-xs font-inter min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-mono font-semibold text-[#2ba89c] text-[11px]">
                      {getSourceTypeLabel(decision.source.type)}
                    </span>
                    {decision.source.displayLocationText && (
                      <span className="font-mono text-[10px] font-bold px-1.5 py-0.5 rounded bg-[#2ba89c]/20 text-[#2ba89c] border border-[#2ba89c]/30">
                        {decision.source.displayLocationText}
                      </span>
                    )}
                    <span className="text-[#5c6b7f] dark:text-[#8b97a8] text-[11px] font-mono">
                      {decision.source.sourceDomain || 'Official Government Portal'}
                    </span>
                  </div>
                  <div className="text-[#1c2430] dark:text-[#8b97a8] text-[11px] truncate max-w-[280px] sm:max-w-[420px] font-mono mt-0.5" title={decision.source.title}>
                    {decision.source.title}
                  </div>
                  {decision.source.linkAccuracyNote && (
                    <div className="text-[#2ba89c] text-[10px] font-mono mt-0.5 flex items-center gap-1">
                      <span>{decision.source.linkAccuracyNote}</span>
                    </div>
                  )}
                </div>
              </div>

              <a
                id={`source-link-${decision.id}`}
                href={decision.source.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 bg-[#2ba89c] hover:bg-[#259388] text-[#071522] font-inter text-xs font-semibold rounded transition-colors shrink-0 cursor-pointer shadow-xs"
                title={`Open official record at verified primary source: ${decision.source.url}`}
              >
                <span>Read Official Document</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>

            {/* Action Buttons Row */}
            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              <span className="text-[11px] font-mono text-[#5c6b7f] dark:text-[#8b97a8]">
                Published {decision.source.publicationDate} • {decision.source.sourceDomain || 'Municipal Ledger'}
              </span>

              <div className="flex items-center flex-wrap gap-2">
                <button
                  id={`ask-ai-btn-${decision.id}`}
                  type="button"
                  onClick={() => onOpenAskAi(decision)}
                  className="px-3 py-1.5 text-xs font-inter font-medium text-[#1c2430] dark:text-[#f4f1ea] bg-[#f4f1ea] dark:bg-[#0b1b2e] hover:bg-[#e8e3d6] dark:hover:bg-[#122336] rounded border border-[var(--line-light)] dark:border-[var(--line-dark)] transition-colors cursor-pointer"
                >
                  Ask Question
                </button>

                <button
                  id={`draft-comment-btn-${decision.id}`}
                  type="button"
                  onClick={() => onOpenDraftComment(decision)}
                  className="px-3 py-1.5 text-xs font-inter font-medium text-[#e8563c] bg-[#e8563c]/10 hover:bg-[#e8563c]/20 rounded border border-[#e8563c]/30 transition-colors cursor-pointer"
                >
                  Draft Comment
                </button>

                <button
                  id={`share-btn-${decision.id}`}
                  type="button"
                  onClick={copySummary}
                  className="p-1.5 text-[#5c6b7f] dark:text-[#8b97a8] hover:text-[#1c2430] dark:hover:text-[#f4f1ea] bg-[#f4f1ea] dark:bg-[#0b1b2e] rounded border border-[var(--line-light)] dark:border-[var(--line-dark)] transition-colors cursor-pointer"
                  title="Share summary"
                >
                  {copiedToast ? <Check className="w-4 h-4 text-[#2ba89c]" /> : <Share2 className="w-4 h-4" />}
                </button>

                {onToggleSave && (
                  <button
                    id={`save-btn-${decision.id}`}
                    type="button"
                    onClick={() => onToggleSave(decision.id)}
                    className={`p-1.5 rounded border transition-colors cursor-pointer ${
                      isSaved
                        ? 'bg-[#e8563c] text-white border-[#e8563c]'
                        : 'bg-[#f4f1ea] dark:bg-[#0b1b2e] text-[#5c6b7f] dark:text-[#8b97a8] hover:text-[#1c2430] dark:hover:text-[#f4f1ea] border-[var(--line-light)] dark:border-[var(--line-dark)]'
                    }`}
                    title={isSaved ? 'Remove from saved' : 'Save docket'}
                  >
                    <Bookmark className={`w-4 h-4 ${isSaved ? 'fill-white text-white' : ''}`} />
                  </button>
                )}

                <button
                  id={`view-detail-btn-${decision.id}`}
                  type="button"
                  onClick={() => onOpenDetail(decision)}
                  className="px-3.5 py-1.5 text-xs font-inter font-semibold text-[#071522] bg-[#e8563c] hover:bg-[#f0664b] rounded transition-colors cursor-pointer shadow-xs"
                >
                  Full Docket
                </button>
              </div>
            </div>

          </div>

        </div>
      </div>
    </article>
  );
};

