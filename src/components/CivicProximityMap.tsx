import React, { useState } from 'react';
import { 
  MapPin, 
  Home, 
  ExternalLink, 
  Send
} from 'lucide-react';
import { CivicDecision, UserCivicProfile } from '../types';
import { useLanguage } from '../i18n/LanguageContext';

interface CivicProximityMapProps {
  profile: UserCivicProfile;
  decisions: CivicDecision[];
  onSelectDecision: (decision: CivicDecision) => void;
  onOpenDraftComment: (decision: CivicDecision) => void;
}

export const CivicProximityMap: React.FC<CivicProximityMapProps> = ({
  profile,
  decisions,
  onSelectDecision,
  onOpenDraftComment,
}) => {
  const { t } = useLanguage();
  const [selectedPinId, setSelectedPinId] = useState<string | null>(
    decisions.length > 0 ? decisions[0].id : null
  );

  const selectedDecision = decisions.find((d) => d.id === selectedPinId) || decisions[0];

  // Generate deterministic offset positions for decisions on the radar map based on index / distance
  const getCoordinatesForDecision = (decision: CivicDecision, index: number) => {
    const angle = (index * (360 / Math.max(decisions.length, 1)) + 30) * (Math.PI / 180);
    const distRatio = Math.min((decision.location.distanceMiles || 0.5) / (profile.radiusMiles || 3), 0.95);
    // Radius in percentage (15% to 42% from center)
    const r = 12 + distRatio * 32;
    const x = 50 + r * Math.cos(angle);
    const y = 50 + r * Math.sin(angle);
    return { x, y };
  };

  return (
    <section id="civic-proximity-map" className="w-full">
      <div className="bg-white dark:bg-[#1D3144] border border-[#688CA5]/25 rounded-2xl shadow-xl overflow-hidden transition-colors duration-200 text-[#162737] dark:text-[#F7F9FB]">
        {/* Map Header */}
        <div className="p-5 sm:p-6 border-b border-[#688CA5]/20 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 bg-[#F4F7F9] dark:bg-[#162737]">
          <div>
            <span className="font-poppins text-[10px] font-bold uppercase tracking-wider text-[#48C3B5] block mb-1">
              {t('viewProximityMap')}
            </span>
            <h2 className="text-xl sm:text-2xl font-poppins font-bold text-[#162737] dark:text-[#F7F9FB] flex items-center gap-2">
              Civic Impact Proximity Radar
            </h2>
            <p className="text-xs font-inter text-[#536B82] dark:text-[#8EAEC6] mt-1 font-normal">
              Visualizing verified council votes and zoning actions centered around{' '}
              <strong className="text-[#162737] dark:text-[#F7F9FB] font-semibold">{profile.address || profile.neighborhood || profile.city}</strong>
            </p>
          </div>
          <div className="flex items-center gap-2 font-poppins text-xs font-bold uppercase tracking-wider text-[#48C3B5] bg-[#162737] px-4 py-2 rounded-xl border border-[#304B65] shadow-xs">
            <span className="inline-block w-2.5 h-2.5 rounded-full bg-[#E84855] animate-ping"></span>
            <span>Range: {profile.radiusMiles} mi</span>
          </div>
        </div>

        {/* Map Canvas & Side Inspector Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 min-h-[520px]">
          {/* Radar Schematic Stage (7 cols) */}
          <div className="lg:col-span-7 bg-[#162737] p-6 flex items-center justify-center relative overflow-hidden select-none min-h-[420px]">
            {/* Background grid lines & subtle glow */}
            <div className="absolute inset-0 opacity-20 bg-[radial-gradient(#48c3b5_1px,transparent_1px)] [background-size:24px_24px]"></div>

            {/* Radar rings */}
            <div className="relative w-full max-w-[420px] aspect-square flex items-center justify-center">
              {/* Outer Ring 100% */}
              <div className="absolute inset-0 rounded-full border border-[#48C3B5]/30 flex items-center justify-center">
                <span className="absolute top-2.5 text-[10px] font-mono text-[#48C3B5] uppercase tracking-widest font-bold bg-[#162737]/90 px-2 py-0.5 rounded border border-[#48C3B5]/30">
                  {profile.radiusMiles} mi perimeter
                </span>
              </div>

              {/* Mid Ring 60% */}
              <div className="absolute inset-[20%] rounded-full border border-dashed border-[#688CA5]/40 flex items-center justify-center">
                <span className="absolute top-1 text-[9px] font-mono text-[#8EAEC6] font-medium bg-[#162737]/90 px-1.5 rounded">
                  {(profile.radiusMiles * 0.5).toFixed(1)} mi
                </span>
              </div>

              {/* Inner Ring 30% */}
              <div className="absolute inset-[40%] rounded-full border border-[#48C3B5]/40"></div>

              {/* Radar Crosshairs */}
              <div className="absolute top-0 bottom-0 left-1/2 w-px bg-[#688CA5]/20"></div>
              <div className="absolute left-0 right-0 top-1/2 h-px bg-[#688CA5]/20"></div>

              {/* Center Resident Marker */}
              <div className="absolute z-20 flex flex-col items-center">
                <div className="w-9 h-9 rounded-full bg-[#E84855] border-2 border-white flex items-center justify-center text-white shadow-xl shadow-[#E84855]/40 scale-110">
                  <Home className="w-5 h-5" />
                </div>
                <span className="mt-1 px-2.5 py-0.5 bg-[#162737] border border-[#48C3B5]/50 text-[#48C3B5] text-[10px] font-poppins font-bold uppercase tracking-wider rounded-md shadow-md">
                  Your Location
                </span>
              </div>

              {/* Decision Pins */}
              {decisions.map((decision, idx) => {
                const { x, y } = getCoordinatesForDecision(decision, idx);
                const isSelected = decision.id === (selectedDecision?.id || selectedPinId);

                return (
                  <button
                    key={decision.id}
                    id={`radar-pin-${decision.id}`}
                    type="button"
                    onClick={() => {
                      setSelectedPinId(decision.id);
                    }}
                    style={{ left: `${x}%`, top: `${y}%` }}
                    className={`absolute -translate-x-1/2 -translate-y-1/2 z-30 transition-transform cursor-pointer group/pin ${
                      isSelected ? 'scale-125 z-40' : 'hover:scale-115'
                    }`}
                    title={`${decision.title} (${decision.location.distanceMiles} mi)`}
                  >
                    <div
                      className={`w-7 h-7 rounded-xl border flex items-center justify-center text-[11px] font-bold font-mono transition-all shadow-md ${
                        isSelected
                          ? 'bg-[#E84855] text-white border-white ring-4 ring-[#E84855]/40 scale-110'
                          : 'bg-[#1D3144] text-[#48C3B5] border-[#48C3B5] group-hover/pin:bg-[#48C3B5] group-hover/pin:text-[#162737]'
                      }`}
                    >
                      {idx + 1}
                    </div>

                    {/* Floating mini tooltips */}
                    <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 hidden group-hover/pin:block whitespace-nowrap z-50 pointer-events-none">
                      <div className="bg-[#162737] text-white border border-[#48C3B5]/40 text-[11px] font-inter px-3 py-1.5 rounded-xl shadow-2xl">
                        <div className="font-bold max-w-[180px] truncate">{decision.title}</div>
                        <div className="text-[#48C3B5] font-medium">{decision.location.distanceMiles} mi away</div>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Decision Inspector Panel (5 cols) */}
          <div className="lg:col-span-5 border-t lg:border-t-0 lg:border-l border-[#688CA5]/25 p-5 sm:p-7 flex flex-col justify-between bg-white dark:bg-[#1D3144]">
            {selectedDecision ? (
              <div className="space-y-4">
                <div className="flex items-center justify-between border-b border-[#688CA5]/20 pb-3.5">
                  <span className="text-[11px] font-mono font-bold bg-[#162737] text-[#48C3B5] px-3 py-1 rounded-lg border border-[#304B65] shadow-xs">
                    Docket {selectedDecision.decisionNumber}
                  </span>
                  <span className="text-xs font-inter font-semibold text-[#E84855] bg-[#162737] px-2.5 py-1 rounded-lg border border-[#E84855]/40 shadow-xs">
                    {selectedDecision.location.distanceMiles} {t('milesAway')}
                  </span>
                </div>

                <div>
                  <span className="text-[10px] font-poppins font-bold uppercase tracking-wider text-[#536B82] dark:text-[#8EAEC6] block mb-1">
                    {selectedDecision.governingBody}
                  </span>
                  <h3 className="font-poppins text-xl font-bold text-[#162737] dark:text-[#F7F9FB] leading-snug">
                    {selectedDecision.title}
                  </h3>
                </div>

                <div className="p-3.5 bg-[#F4F7F9] dark:bg-[#162737] rounded-xl border border-[#688CA5]/25 text-xs font-inter text-[#162737] dark:text-[#F7F9FB] flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-[#E84855] shrink-0" />
                  <span>
                    <strong className="text-[#162737] dark:text-[#F7F9FB] font-semibold">{selectedDecision.location.addressOrArea}</strong> ({selectedDecision.location.neighborhood})
                  </span>
                </div>

                <p className="text-sm font-inter text-[#162737] dark:text-[#F7F9FB] leading-relaxed font-normal">
                  {selectedDecision.plainEnglishSummary}
                </p>

                <div className="p-3.5 bg-[#F4F7F9] dark:bg-[#162737] rounded-xl border-l-4 border-[#48C3B5] border border-[#688CA5]/20 text-xs space-y-1">
                  <span className="font-poppins text-[10px] font-bold uppercase tracking-wider text-[#48C3B5] block">
                    {t('whoIsAffected')}
                  </span>
                  <p className="text-[#162737] dark:text-[#F7F9FB] font-inter font-medium">
                    {selectedDecision.impactHighlights.whoIsAffected}
                  </p>
                </div>

                {selectedDecision.impactHighlights.actionRequired && (
                  <div className="p-3.5 bg-[#F4F7F9] dark:bg-[#162737] rounded-xl border border-[#48C3B5]/40 text-xs font-inter text-[#162737] dark:text-[#F7F9FB]">
                    <strong className="font-poppins uppercase text-[10px] font-bold tracking-wider block mb-0.5 text-[#48C3B5]">
                      {t('residentActionRequired')}
                    </strong>
                    {selectedDecision.impactHighlights.actionRequired}
                  </div>
                )}
              </div>
            ) : (
              <div className="text-center py-12 text-[#536B82] dark:text-[#8EAEC6] font-inter text-sm">
                No decision currently selected. Click a pin on the radar map to view details.
              </div>
            )}

            {selectedDecision && (
              <div className="pt-4 border-t border-[#688CA5]/20 flex items-center justify-between gap-2 mt-4">
                <button
                  type="button"
                  onClick={() => onOpenDraftComment(selectedDecision)}
                  className="px-4 py-2.5 bg-[#162737] hover:bg-[#233B52] text-[#E84855] rounded-xl border border-[#E84855]/40 font-poppins text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer flex items-center gap-1.5 shadow-xs"
                >
                  <Send className="w-4 h-4 text-[#E84855]" />
                  <span>{t('btnDraftComment')}</span>
                </button>

                {/* Primary Button: Signal Red */}
                <button
                  type="button"
                  onClick={() => onSelectDecision(selectedDecision)}
                  className="px-5 py-2.5 bg-[#E84855] hover:bg-[#D63946] text-white rounded-xl font-poppins text-xs font-bold uppercase tracking-wider transition-all cursor-pointer flex items-center gap-2 shadow-md hover:scale-[1.02] active:scale-[0.98]"
                >
                  <span>{t('btnFullDocket')}</span>
                  <ExternalLink className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
