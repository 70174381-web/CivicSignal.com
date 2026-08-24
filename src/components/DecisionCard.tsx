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
  Globe
} from 'lucide-react';
import { CivicDecision } from '../types';
import { useLanguage } from '../i18n/LanguageContext';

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
  const { language, currentLanguage, t } = useLanguage();
  const [expanded, setExpanded] = useState(false);
  const [copiedToast, setCopiedToast] = useState(false);
  const [translatedDecision, setTranslatedDecision] = useState<CivicDecision | null>(null);
  const [isTranslating, setIsTranslating] = useState(false);

  const activeDecision = translatedDecision || decision;
  const formattedIndex = index < 10 ? `0${index}` : `${index}`;

  const copySummary = (e: React.MouseEvent) => {
    e.stopPropagation();
    const textToCopy = `${activeDecision.title}\n\nSummary: ${activeDecision.plainEnglishSummary}\n\nOfficial Source: ${activeDecision.source.url}`;
    navigator.clipboard.writeText(textToCopy);
    setCopiedToast(true);
    setTimeout(() => setCopiedToast(false), 2000);
  };

  const handleTranslateDecision = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (translatedDecision) {
      setTranslatedDecision(null);
      return;
    }

    if (language === 'en') return;

    try {
      setIsTranslating(true);
      const res = await fetch('/api/translate-decision', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ decision, targetLanguage: currentLanguage.name }),
      });
      const data = await res.json();
      if (data.decision) {
        setTranslatedDecision(data.decision);
      }
    } catch (err) {
      console.warn('Failed to translate decision:', err);
    } finally {
      setIsTranslating(false);
    }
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

  // Status/Live Indicators: Signal Red for Open Comment / New Decision, Wave Teal for In Progress / Monitoring
  const getStatusBadge = () => {
    switch (activeDecision.status) {
      case 'approved':
        return (
          <span className="font-poppins text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-md bg-[#162737] text-emerald-400 border border-emerald-500/40 shadow-xs flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
            {t('statusApproved')}
          </span>
        );
      case 'public_comment':
        return (
          <span className="font-poppins text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-md bg-[#162737] text-[#E84855] border border-[#E84855]/50 shadow-xs flex items-center gap-1.5 animate-pulse">
            <span className="w-1.5 h-1.5 rounded-full bg-[#E84855]"></span>
            {t('statusOpenComment')}
          </span>
        );
      case 'in_committee':
        return (
          <span className="font-poppins text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-md bg-[#162737] text-[#48C3B5] border border-[#48C3B5]/50 shadow-xs flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-[#48C3B5]"></span>
            {t('statusInCommittee')}
          </span>
        );
      default:
        return (
          <span className="font-poppins text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-md bg-[#162737] text-[#8EAEC6] border border-[#304B65] shadow-xs">
            {activeDecision.statusLabel || activeDecision.status}
          </span>
        );
    }
  };

  return (
    <article
      id={`decision-card-${activeDecision.id}`}
      className="group bg-white dark:bg-[#1D3144] border border-[#688CA5]/25 hover:border-[#162737] dark:hover:border-[#48C3B5] rounded-2xl p-5 sm:p-7 flex flex-col justify-between transition-all duration-200 shadow-md dark:shadow-xl text-[#162737] dark:text-[#F7F9FB] relative overflow-hidden"
    >
      {/* Subtle brand accent bar on hover */}
      <div className="absolute left-0 top-0 bottom-0 w-1 bg-transparent group-hover:bg-[#48C3B5] transition-colors"></div>

      <div className="flex gap-4 sm:gap-6">
        {/* Left Column: Index Badge & Vertical Line (Dark Badge) */}
        <div className="flex flex-col items-center shrink-0 w-9 sm:w-11 pt-0.5">
          <span className="text-xl sm:text-2xl font-mono font-bold text-[#48C3B5] bg-[#162737] border border-[#304B65] group-hover:border-[#48C3B5] w-9 sm:w-11 h-9 sm:h-11 rounded-xl flex items-center justify-center shadow-xs transition-colors">
            {formattedIndex}
          </span>
          <div className="w-0.5 flex-1 bg-[#233B52] dark:bg-[#233B52] group-hover:bg-[#48C3B5]/40 transition-colors mt-3 min-h-[50px]"></div>
        </div>

        {/* Right Column: Full Docket Content */}
        <div className="flex-1 flex flex-col min-w-0">
          {/* Metadata Top Bar - Dark High-Contrast Badges */}
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <div className="flex items-center flex-wrap gap-2 font-inter">
              <span className="bg-[#162737] text-[#F7F9FB] text-[10px] px-2.5 py-1 rounded-lg uppercase tracking-wider font-poppins font-bold border border-[#304B65] shadow-xs">
                {activeDecision.governingBody}
              </span>
              
              {/* Verified Source Badge */}
              <span 
                id={`verified-source-badge-${activeDecision.id}`}
                className="inline-flex items-center gap-1.5 bg-[#162737] text-[#48C3B5] border border-[#48C3B5]/40 text-[10px] font-poppins font-bold uppercase tracking-wider px-2.5 py-1 rounded-lg shadow-xs"
                title={`Authentic municipal record from ${activeDecision.source.portalName}`}
              >
                <ShieldCheck className="w-3.5 h-3.5 text-[#48C3B5] shrink-0" />
                <span>{t('verifiedSource')}</span>
              </span>

              <span className="text-[#688CA5]">•</span>
              <span className="text-[11px] font-mono text-[#8EAEC6] uppercase font-bold bg-[#162737] px-2 py-0.5 rounded border border-[#304B65] shadow-xs">
                {t('docketNumber')} {activeDecision.decisionNumber}
              </span>
              {activeDecision.location.distanceMiles !== undefined && (
                <>
                  <span className="text-[#688CA5]">•</span>
                  <span className="text-[11px] font-inter font-semibold uppercase tracking-wider text-[#E84855] bg-[#162737] px-2 py-0.5 rounded border border-[#E84855]/40 shadow-xs">
                    {activeDecision.location.distanceMiles < 0.1 ? t('inYourBlock') : `${activeDecision.location.distanceMiles} ${t('milesAway')}`}
                  </span>
                </>
              )}
            </div>

            <div className="flex items-center gap-2">
              {/* Translate button if non-English */}
              {language !== 'en' && (
                <button
                  type="button"
                  onClick={handleTranslateDecision}
                  disabled={isTranslating}
                  className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-[10px] font-poppins font-bold uppercase tracking-wider transition-all cursor-pointer border ${
                    translatedDecision
                      ? 'bg-[#48C3B5] text-[#162737] border-[#48C3B5]'
                      : 'bg-[#162737] text-[#48C3B5] border-[#48C3B5]/40 hover:bg-[#233B52]'
                  }`}
                  title="Translate with AI"
                >
                  <Globe className="w-3.5 h-3.5" />
                  <span>
                    {isTranslating
                      ? t('translating')
                      : translatedDecision
                      ? t('originalText')
                      : `${currentLanguage.flag} ${t('translateThisDecision')} ${currentLanguage.nativeName}`}
                  </span>
                </button>
              )}

              <div>{getStatusBadge()}</div>
            </div>
          </div>

          {/* Headline: Poppins Bold */}
          <h2
            onClick={() => onOpenDetail(activeDecision)}
            className="text-xl sm:text-2xl font-poppins font-bold tracking-tight text-[#162737] dark:text-[#F7F9FB] hover:text-[#48C3B5] transition-colors cursor-pointer mb-2.5 leading-snug"
          >
            {activeDecision.title}
          </h2>

          {/* Location & Hearing Timing */}
          <div className="flex flex-wrap items-center gap-2.5 text-xs font-inter text-[#536B82] dark:text-[#8EAEC6] mb-3.5">
            <span className="flex items-center gap-1.5 bg-[#162737] text-[#F7F9FB] px-2.5 py-1 rounded-lg border border-[#304B65] shadow-xs">
              <MapPin className="w-3.5 h-3.5 text-[#E84855] shrink-0" />
              <strong className="text-[#F7F9FB] font-semibold">{activeDecision.location.addressOrArea}</strong> ({activeDecision.location.neighborhood})
            </span>
            <span className="text-[#688CA5]">•</span>
            <span className="font-medium text-[#536B82] dark:text-[#8EAEC6]">
              {t('decidedOn')} {activeDecision.meetingDate}
            </span>
            {activeDecision.publicCommentDeadline && (
              <>
                <span className="text-[#688CA5]">•</span>
                <span className="font-bold text-[#E84855] bg-[#162737] px-2.5 py-1 rounded-lg text-[10px] uppercase tracking-wider border border-[#E84855]/40 shadow-xs">
                  {t('commentClosesOn')} {activeDecision.publicCommentDeadline}
                </span>
              </>
            )}
          </div>

          {/* Plain English Body Paragraph */}
          <p className="text-base sm:text-lg leading-relaxed text-[#162737] dark:text-[#F7F9FB] font-inter mb-4 font-normal">
            {activeDecision.plainEnglishSummary}
          </p>

          {/* Impact Breakdown Boxes */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 mb-4">
            <div className="bg-[#F4F7F9] dark:bg-[#162737] p-4 rounded-xl border-l-4 border-[#48C3B5] border border-[#688CA5]/20 shadow-xs">
              <span className="font-poppins text-[10px] font-bold uppercase tracking-wider text-[#48C3B5] block mb-1.5">
                {t('whoIsAffected')}
              </span>
              <p className="font-inter text-xs sm:text-sm font-medium text-[#162737] dark:text-[#F7F9FB] leading-snug">
                {activeDecision.impactHighlights.whoIsAffected}
              </p>
            </div>

            <div className="bg-[#F4F7F9] dark:bg-[#162737] p-4 rounded-xl border-l-4 border-[#E84855] border border-[#688CA5]/20 shadow-xs">
              <span className="font-poppins text-[10px] font-bold uppercase tracking-wider text-[#E84855] block mb-1.5">
                {t('financialImpact')}
              </span>
              <p className="font-inter text-xs sm:text-sm font-medium text-[#162737] dark:text-[#F7F9FB] leading-snug">
                {activeDecision.impactHighlights.financialImpact}
              </p>
            </div>
          </div>

          {/* Collapsible Key Directives */}
          {expanded && (
            <div className="border-t border-[#688CA5]/20 pt-4 mb-4 space-y-3.5">
              <div>
                <span className="font-poppins text-[11px] font-bold uppercase tracking-wider text-[#162737] dark:text-[#F7F9FB] block mb-2">
                  {t('legislativeDirectives')}
                </span>
                <ul className="space-y-2 text-xs sm:text-sm font-inter text-[#162737] dark:text-[#F7F9FB]">
                  {activeDecision.keyTakeaways.map((item, i) => (
                    <li key={i} className="flex items-start gap-2 bg-[#F4F7F9] dark:bg-[#162737] p-2.5 rounded-lg border border-[#688CA5]/20">
                      <span className="text-[#48C3B5] font-bold mt-0.5">•</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Expected benefits & concerns */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-2">
                <div className="p-4 bg-[#F4F7F9] dark:bg-emerald-950/20 rounded-xl border border-emerald-500/30">
                  <span className="font-poppins text-[10px] font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400 block mb-1.5">
                    {t('expectedBenefits')}
                  </span>
                  <ul className="space-y-1.5 text-xs font-inter text-[#162737] dark:text-[#F7F9FB]">
                    {activeDecision.impactHighlights.pros.map((p, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <span className="text-emerald-500 font-bold">✓</span>
                        <span>{p}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {activeDecision.impactHighlights.consOrConcerns.length > 0 && (
                  <div className="p-4 bg-[#F4F7F9] dark:bg-amber-950/20 rounded-xl border border-amber-500/30">
                    <span className="font-poppins text-[10px] font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400 block mb-1.5">
                      {t('reportedConcerns')}
                    </span>
                    <ul className="space-y-1.5 text-xs font-inter text-[#162737] dark:text-[#F7F9FB]">
                      {activeDecision.impactHighlights.consOrConcerns.map((c, i) => (
                        <li key={i} className="flex items-start gap-2">
                          <span className="text-amber-500 font-bold">•</span>
                          <span>{c}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>

              {activeDecision.impactHighlights.actionRequired && (
                <div className="p-4 bg-[#F4F7F9] dark:bg-[#162737] rounded-xl border border-[#48C3B5]/40 text-xs font-inter text-[#162737] dark:text-[#F7F9FB]">
                  <strong className="font-poppins uppercase text-[10px] font-bold tracking-wider block mb-1 text-[#48C3B5]">
                    {t('residentActionRequired')}
                  </strong>
                  {activeDecision.impactHighlights.actionRequired}
                </div>
              )}
            </div>
          )}

          {/* Toggle Expand: Wave Teal link */}
          <button
            type="button"
            id={`toggle-expand-${activeDecision.id}`}
            onClick={() => setExpanded(!expanded)}
            className="font-poppins text-xs font-bold uppercase tracking-wider text-[#48C3B5] hover:text-[#36B4A6] flex items-center gap-1 mb-4 cursor-pointer self-start hover:underline"
          >
            <span>{expanded ? t('lessAnalysis') : t('moreAnalysis')}</span>
          </button>

          {/* Editorial Bottom Line: Official Link & Controls */}
          <div className="flex flex-col gap-3.5 pt-4 border-t border-[#688CA5]/20">
            {/* Official Source Link Card */}
            <div className="bg-[#F4F7F9] dark:bg-[#162737] border border-[#688CA5]/25 rounded-xl p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-xs">
              <div className="flex items-start sm:items-center gap-3">
                {activeDecision.source.type === 'meeting_video' ? (
                  <div className="p-2 rounded-lg bg-[#48C3B5] text-[#162737] shrink-0">
                    <Video className="w-4 h-4" />
                  </div>
                ) : (
                  <div className="p-2 rounded-lg bg-[#48C3B5] text-[#162737] shrink-0">
                    <FileText className="w-4 h-4" />
                  </div>
                )}
                <div className="text-xs font-inter">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-poppins font-bold text-[#48C3B5] uppercase tracking-wider text-[10px] bg-[#162737] px-2.5 py-0.5 rounded border border-[#304B65] shadow-xs">
                      {getSourceTypeLabel(activeDecision.source.type)}
                    </span>
                    <span className="text-[#536B82] dark:text-[#8EAEC6] font-medium text-[11px]">
                      {activeDecision.source.portalName}
                    </span>
                  </div>
                  <div className="text-[#162737] dark:text-[#8EAEC6] text-[11px] truncate max-w-[280px] sm:max-w-[420px] font-mono mt-1 font-semibold">
                    {activeDecision.source.title}
                  </div>
                </div>
              </div>

              {/* Secondary link / button: Wave Teal */}
              <a
                id={`source-link-${activeDecision.id}`}
                href={activeDecision.source.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 px-4 py-2 bg-[#48C3B5] hover:bg-[#36B4A6] text-[#162737] font-poppins text-xs font-bold uppercase tracking-wider rounded-xl transition-all shrink-0 cursor-pointer shadow-md hover:scale-[1.02] active:scale-[0.98]"
                title={`Open official record at ${activeDecision.source.url}`}
              >
                <span>{t('viewOfficialSource')}</span>
                <ExternalLink className="w-4 h-4" />
              </a>
            </div>

            {/* Action Buttons Row - Dark Badges for secondary actions */}
            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              <span className="text-[11px] font-inter text-[#536B82] dark:text-[#8EAEC6] font-normal">
                {t('publishedOn')} {activeDecision.source.publicationDate} • {activeDecision.source.sourceDomain || 'Official Municipal Record'}
              </span>

              <div className="flex items-center flex-wrap gap-2">
                {/* Ask Question: Dark Badge Button */}
                <button
                  id={`ask-ai-btn-${activeDecision.id}`}
                  type="button"
                  onClick={() => onOpenAskAi(activeDecision)}
                  className="px-3.5 py-2 text-xs font-poppins font-bold uppercase tracking-wider text-[#F7F9FB] bg-[#162737] hover:bg-[#233B52] rounded-xl border border-[#304B65] transition-colors cursor-pointer shadow-xs"
                >
                  {t('btnAskQuestion')}
                </button>

                {/* Draft Public Comment: Dark Badge Button with Signal Red accent */}
                <button
                  id={`draft-comment-btn-${activeDecision.id}`}
                  type="button"
                  onClick={() => onOpenDraftComment(activeDecision)}
                  className="px-3.5 py-2 text-xs font-poppins font-bold uppercase tracking-wider text-[#E84855] bg-[#162737] hover:bg-[#233B52] rounded-xl border border-[#E84855]/40 transition-colors cursor-pointer shadow-xs"
                >
                  {t('btnDraftComment')}
                </button>

                {/* Share Button: Dark Badge Button */}
                <button
                  id={`share-btn-${activeDecision.id}`}
                  type="button"
                  onClick={copySummary}
                  className="p-2 text-[#8EAEC6] hover:text-[#F7F9FB] bg-[#162737] hover:bg-[#233B52] rounded-xl border border-[#304B65] transition-colors cursor-pointer shadow-xs"
                  title={t('copySummary')}
                >
                  {copiedToast ? <Check className="w-4 h-4 text-[#48C3B5]" /> : <Share2 className="w-4 h-4" />}
                </button>

                {/* Bookmark Button: Dark Badge Button */}
                {onToggleSave && (
                  <button
                    id={`save-btn-${activeDecision.id}`}
                    type="button"
                    onClick={() => onToggleSave(activeDecision.id)}
                    className={`p-2 rounded-xl border transition-colors cursor-pointer shadow-xs ${
                      isSaved
                        ? 'bg-[#E84855] text-white border-[#E84855]'
                        : 'bg-[#162737] text-[#8EAEC6] hover:text-[#F7F9FB] border-[#304B65] hover:bg-[#233B52]'
                    }`}
                    title={isSaved ? t('savedDecision') : t('saveDecision')}
                  >
                    <Bookmark className={`w-4 h-4 ${isSaved ? 'fill-white text-white' : ''}`} />
                  </button>
                )}

                {/* Primary Button: Signal Red Background, White Text */}
                <button
                  id={`view-detail-btn-${activeDecision.id}`}
                  type="button"
                  onClick={() => onOpenDetail(activeDecision)}
                  className="px-4 py-2 text-xs font-poppins font-bold uppercase tracking-wider text-white bg-[#E84855] hover:bg-[#D63946] rounded-xl transition-all cursor-pointer shadow-md hover:scale-[1.02] active:scale-[0.98]"
                >
                  {t('btnFullDocket')}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </article>
  );
};
