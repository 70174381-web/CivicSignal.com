import React, { useState, useEffect } from 'react';
import { 
  ArrowRight, 
  MapPin, 
  FileText, 
  Sparkles, 
  ExternalLink,
  ShieldCheck,
  Check
} from 'lucide-react';

interface HeroSectionProps {
  currentAddress: string;
  onAddressSubmit: (address: string) => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  currentAddress,
  onAddressSubmit,
}) => {
  const [addressInput, setAddressInput] = useState(currentAddress || '1240 Market Street, San Francisco');
  const [activeState, setActiveState] = useState<'dense' | 'clean'>('dense');
  const [reducedMotion, setReducedMotion] = useState(false);

  // Sync with newly detected or updated address
  useEffect(() => {
    if (currentAddress) {
      setAddressInput(currentAddress);
    }
  }, [currentAddress]);

  // Check prefers-reduced-motion
  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mediaQuery.matches);

    const handler = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mediaQuery.addEventListener('change', handler);
    return () => mediaQuery.removeEventListener('change', handler);
  }, []);

  // 6-second state switcher for the hero transformation metaphor (unless user prefers reduced motion)
  useEffect(() => {
    if (reducedMotion) {
      setActiveState('clean');
      return;
    }

    const interval = setInterval(() => {
      setActiveState((prev) => (prev === 'dense' ? 'clean' : 'dense'));
    }, 4500);

    return () => clearInterval(interval);
  }, [reducedMotion]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (addressInput.trim()) {
      onAddressSubmit(addressInput.trim());
    }
  };

  return (
    <section 
      id="hero-section"
      className="relative bg-[#0b1b2e] text-[#f4f1ea] pt-12 pb-20 px-4 sm:px-8 border-b border-[rgba(244,241,234,0.12)] overflow-hidden"
    >
      {/* Subtle architectural grid background overlay */}
      <div className="absolute inset-0 opacity-[0.03] pointer-events-none bg-[radial-gradient(#f4f1ea_1px,transparent_1px)] [background-size:32px_32px]"></div>

      <div className="max-w-7xl mx-auto relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
          
          {/* Left Column: Headline, Copy, Address Input, Micro-note */}
          <div className="lg:col-span-6 space-y-6">

            {/* Main Display Headline */}
            <h1 className="font-fraunces text-3xl sm:text-4xl lg:text-5xl font-medium leading-[1.12] text-[#f4f1ea] tracking-tight">
              Local government,{' '}
              <span className="text-[#e8563c] font-fraunces">translated</span> for the
              people it affects.
            </h1>

            {/* Editorial Supporting Description */}
            <p className="font-inter text-base sm:text-lg text-[#8b97a8] leading-relaxed max-w-xl">
              City councils pass ordinances that change your rent, your commute, and your neighborhood every week. CivicSignal turns dense bureaucratic agendas into plain English alerts you can actually use.
            </p>

            {/* Address Input & Coral CTA */}
            <form onSubmit={handleSubmit} className="pt-2">
              <div className="flex flex-col sm:flex-row items-stretch gap-2.5 p-1.5 bg-[#071522] rounded-xl border border-[rgba(244,241,234,0.18)] focus-within:border-[#2ba89c] shadow-2xl transition-all max-w-xl">
                <div className="flex items-center gap-2.5 px-3.5 flex-1 py-2 sm:py-0">
                  <MapPin className="w-4 h-4 text-[#e8563c] shrink-0" />
                  <input
                    id="hero-address-input"
                    type="text"
                    value={addressInput}
                    onChange={(e) => setAddressInput(e.target.value)}
                    placeholder="Enter your address or neighborhood..."
                    className="w-full bg-transparent text-xs sm:text-sm font-inter text-[#f4f1ea] placeholder-[#8b97a8] outline-hidden"
                  />
                </div>
                <button
                  id="hero-cta-btn"
                  type="submit"
                  className="px-5 py-3 bg-[#e8563c] hover:bg-[#f0664b] text-[#071522] font-inter text-xs sm:text-sm font-semibold rounded-lg transition-all flex items-center justify-center gap-2 cursor-pointer shrink-0 shadow-md"
                >
                  <span>Show me what affects me</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>

              {/* Monospace Muted Guarantee Note */}
              <div className="flex items-center gap-2 mt-3 text-xs font-mono text-[#8b97a8]">
                <span className="w-1.5 h-1.5 rounded-full bg-[#2ba89c]"></span>
                <span>Verified official municipal council records updated in real time.</span>
              </div>
            </form>

            {/* Quick stats counter */}
            <div className="pt-4 flex items-center gap-6 border-t border-[rgba(244,241,234,0.1)] text-xs font-mono text-[#8b97a8]">
              <div>
                <span className="text-[#f4f1ea] font-semibold block text-sm">100%</span>
                <span>Direct Verified Sources</span>
              </div>
              <div className="w-px h-6 bg-[rgba(244,241,234,0.1)]"></div>
              <div>
                <span className="text-[#2ba89c] font-semibold block text-sm">0.1 - 10 mi</span>
                <span>Custom Radar Radius</span>
              </div>
              <div className="w-px h-6 bg-[rgba(244,241,234,0.1)]"></div>
              <div>
                <span className="text-[#e8563c] font-semibold block text-sm">Plain English</span>
                <span>No Legislative Jargon</span>
              </div>
            </div>

          </div>

          {/* Right Column: Hero Visual Metaphor Animation (Dense Agenda -> Plain English Card) */}
          <div className="lg:col-span-6 flex justify-center lg:justify-end">
            <div className="w-full max-w-lg relative">
              
              {/* Decorative Frame glow */}
              <div className="absolute -inset-1.5 bg-gradient-to-r from-[#2ba89c]/20 to-[#e8563c]/20 rounded-2xl blur-lg opacity-60"></div>

              {/* Main Visual Container */}
              <div className="relative bg-[#071522] border border-[rgba(244,241,234,0.16)] rounded-xl p-6 sm:p-7 shadow-2xl overflow-hidden min-h-[380px] flex flex-col justify-between">
                
                {/* Visual Header bar with state toggle indicator */}
                <div className="flex items-center justify-between pb-4 border-b border-[rgba(244,241,234,0.1)] mb-4">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#e8563c]"></span>
                    <span className="w-2.5 h-2.5 rounded-full bg-[#2ba89c]"></span>
                    <span className="w-2.5 h-2.5 rounded-full bg-[#8b97a8]"></span>
                    <span className="font-mono text-[11px] text-[#8b97a8] ml-2">
                      MUNICIPAL RECORD CONVERSION
                    </span>
                  </div>

                  {/* Manual toggle pill to explore metaphor */}
                  <div className="flex items-center bg-[#0b1b2e] p-0.5 rounded-md border border-[rgba(244,241,234,0.1)] font-mono text-[10px]">
                    <button
                      type="button"
                      onClick={() => setActiveState('dense')}
                      className={`px-2 py-0.5 rounded cursor-pointer transition-all ${
                        activeState === 'dense' ? 'bg-[#8b97a8]/20 text-[#f4f1ea] font-bold' : 'text-[#8b97a8]'
                      }`}
                    >
                      Raw Docket
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveState('clean')}
                      className={`px-2 py-0.5 rounded cursor-pointer transition-all ${
                        activeState === 'clean' ? 'bg-[#2ba89c] text-[#071522] font-bold' : 'text-[#8b97a8]'
                      }`}
                    >
                      Translated
                    </button>
                  </div>
                </div>

                {/* State 1: Dense, redacted-looking document (gray line blocks simulating an agenda PDF) */}
                <div 
                  className={`transition-all duration-700 space-y-3.5 ${
                    activeState === 'dense' 
                      ? 'opacity-100 scale-100 relative' 
                      : 'opacity-0 scale-95 absolute inset-x-6 top-18 pointer-events-none'
                  }`}
                >
                  <div className="flex items-center justify-between bg-[#0b1b2e] p-2 rounded border border-[rgba(244,241,234,0.08)] font-mono text-[11px] text-[#8b97a8]">
                    <div className="flex items-center gap-2">
                      <FileText className="w-3.5 h-3.5 text-[#8b97a8]" />
                      <span>BOARD OF SUPERVISORS DOCKET NO. 26-0819</span>
                    </div>
                    <span className="text-[10px] bg-red-950/60 text-red-400 px-1.5 py-0.5 rounded border border-red-800/40">
                      LEGALESE (PAGE 12 OF 284)
                    </span>
                  </div>

                  {/* Simulated dense official text blocks */}
                  <div className="space-y-2 font-mono text-[11px] text-[#8b97a8]/70 leading-relaxed bg-[#0b1b2e]/60 p-4 rounded-lg border border-[rgba(244,241,234,0.06)]">
                    <p className="tracking-tighter">
                      ORDINANCE NO. 2026-441-Z: AN ORDINANCE AMENDING CHAPTER 17 OF THE MUNICIPAL PLANNING AND LAND USE CODE RELATIVE TO REZONING PARCEL APN-408-112 ADJACENT TO OAKLAND & 4TH AVENUE FROM RH-1 (RESIDENTIAL SINGLE-FAMILY) TO R-3-MX (MEDIUM-DENSITY MIXED-USE RESIDENTIAL AND GROUND-FLOOR COMMERCIAL)...
                    </p>
                    
                    {/* Simulated redacted grey bars */}
                    <div className="space-y-1.5 pt-2">
                      <div className="h-2.5 bg-[#8b97a8]/25 rounded w-full"></div>
                      <div className="h-2.5 bg-[#8b97a8]/20 rounded w-11/12"></div>
                      <div className="h-2.5 bg-[#8b97a8]/25 rounded w-4/5"></div>
                      <div className="h-2.5 bg-[#8b97a8]/15 rounded w-full"></div>
                    </div>

                    <div className="pt-2 flex items-center justify-between font-mono text-[10px] text-[#8b97a8]">
                      <span>ROLL CALL: AYES 5 (WONG, MARTINEZ, CHEN, PATEL, ROSSI) NOES 2</span>
                      <span className="text-[#8b97a8]/60">[PASSED ON 2ND READING]</span>
                    </div>
                  </div>

                  <div className="p-2.5 rounded bg-[#e8563c]/10 border border-[#e8563c]/30 text-xs font-mono text-[#e8563c] flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-[#e8563c] animate-ping"></span>
                    <span>Translating 284 pages of legislative legal text...</span>
                  </div>
                </div>

                {/* State 2: Clean translated card (The core product metaphor) */}
                <div 
                  className={`transition-all duration-700 space-y-4 ${
                    activeState === 'clean' 
                      ? 'opacity-100 scale-100 relative' 
                      : 'opacity-0 scale-95 absolute inset-x-6 top-18 pointer-events-none'
                  }`}
                >
                  {/* Category tag & Item reference in IBM Plex Mono */}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs px-2.5 py-0.5 rounded-full bg-[#2ba89c]/15 text-[#2ba89c] border border-[#2ba89c]/30 font-medium">
                        Housing
                      </span>
                      <span className="font-mono text-xs text-[#8b97a8]">
                        Item 4.2
                      </span>
                    </div>
                    <span className="font-mono text-xs text-[#e8563c] bg-[#e8563c]/10 px-2 py-0.5 rounded flex items-center gap-1 font-medium">
                      <ShieldCheck className="w-3 h-3" />
                      Two streets from you
                    </span>
                  </div>

                  {/* Headline in Fraunces */}
                  <h3 className="font-fraunces text-xl sm:text-2xl font-medium text-[#f4f1ea] leading-snug">
                    Rezoning approved near Oak & 4th
                  </h3>

                  {/* Plain English sentence */}
                  <p className="font-inter text-sm sm:text-base text-[#8b97a8] leading-relaxed">
                    Council voted <strong className="text-[#f4f1ea]">5–2</strong> to allow a mixed-use development on the block two streets from you, adding 48 deed-restricted apartments and street-level retail.
                  </p>

                  {/* Direct link to verified original record */}
                  <div className="pt-3 border-t border-[rgba(244,241,234,0.1)] flex items-center justify-between">
                    <a
                      href="#feed"
                      className="inline-flex items-center gap-1.5 font-mono text-xs text-[#2ba89c] hover:underline"
                    >
                      <span>→ view original agenda, p.12</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>

                    <span className="font-mono text-[11px] text-[#8b97a8]">
                      Passed • 2 min read
                    </span>
                  </div>
                </div>

                {/* Micro-caption below the card */}
                <div className="pt-4 mt-2 border-t border-[rgba(244,241,234,0.08)] flex items-center justify-between text-[11px] font-mono text-[#8b97a8]">
                  <span className="flex items-center gap-1.5 text-[#2ba89c]">
                    <Sparkles className="w-3 h-3" />
                    Automatic Plain-English Ingestion
                  </span>
                  <span>Auto-switches every 4.5s</span>
                </div>

              </div>
            </div>
          </div>

        </div>
      </div>
    </section>
  );
};
