import React from 'react';
import { 
  ShieldCheck, 
  Sparkles, 
  FileSearch, 
  ArrowUp,
  Layers,
  ExternalLink
} from 'lucide-react';
import { CivicSignalLogo } from './CivicSignalLogo';

interface LandingFooterProps {
  onOpenAnalyzer?: () => void;
}

export const LandingFooter: React.FC<LandingFooterProps> = ({
  onOpenAnalyzer,
}) => {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer 
      id="civic-footer"
      className="bg-[#071522] text-[#f4f1ea] pt-16 pb-12 px-4 sm:px-8 border-t border-[rgba(244,241,234,0.14)] relative overflow-hidden transition-colors"
    >
      {/* Decorative subtle ambient gradient */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-[#2ba89c]/5 rounded-full blur-3xl pointer-events-none"></div>
      <div className="absolute bottom-0 left-0 w-96 h-96 bg-[#e8563c]/5 rounded-full blur-3xl pointer-events-none"></div>

      <div className="max-w-7xl mx-auto relative z-10 space-y-14">
        
        {/* Main Mission Callout */}
        <div className="max-w-3xl mx-auto text-center space-y-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#2ba89c]/10 border border-[#2ba89c]/30 text-[#2ba89c] font-mono text-xs">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Open Municipal Intelligence</span>
          </div>

          {/* Large Fraunces headline */}
          <h2 className="font-fraunces text-3xl sm:text-4xl md:text-5xl font-medium text-[#f4f1ea] leading-[1.15] tracking-tight">
            Local democracy isn't secret. It's just buried.
          </h2>

          {/* Supporting line */}
          <p className="font-inter text-base sm:text-lg text-[#8b97a8] leading-relaxed max-w-2xl mx-auto">
            CivicSignal translates municipal agendas, council votes, and planning commission dockets into clear, verified plain English.
          </p>

          {/* Quick Direct Action Triggers */}
          <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
            <a
              href="#live-feed"
              className="px-5 py-2.5 bg-[#2ba89c] hover:bg-[#34b8ab] text-[#071522] font-inter text-xs sm:text-sm font-semibold rounded-xl transition-colors inline-flex items-center gap-2 shadow-md"
            >
              <Layers className="w-4 h-4" />
              <span>Explore Live Decisions</span>
            </a>

            {onOpenAnalyzer && (
              <button
                type="button"
                onClick={onOpenAnalyzer}
                className="px-5 py-2.5 bg-[#0b1b2e] hover:bg-white/10 text-[#f4f1ea] border border-[rgba(244,241,234,0.2)] font-inter text-xs sm:text-sm font-medium rounded-xl transition-colors inline-flex items-center gap-2 cursor-pointer"
              >
                <FileSearch className="w-4 h-4 text-[#2ba89c]" />
                <span>Translate Agenda Docket</span>
              </button>
            )}
          </div>
        </div>

        {/* Quick Links & Brand Column */}
        <div className="pt-12 border-t border-[rgba(244,241,234,0.1)] grid grid-cols-1 md:grid-cols-4 gap-8 text-xs font-inter text-[#8b97a8]">
          <div className="space-y-3 md:col-span-2">
            <CivicSignalLogo size="md" variant="light" />
            <p className="text-xs text-[#8b97a8] max-w-sm leading-relaxed">
              CivicSignal is an independent, non-partisan municipal transparency platform translating city government records, zoning dockets, transit updates, and budget allocations into accessible intelligence.
            </p>
          </div>

          <div className="space-y-2">
            <span className="font-mono text-xs font-semibold text-[#f4f1ea] uppercase tracking-wider block">
              Page Directory
            </span>
            <ul className="space-y-1.5 font-mono text-xs">
              <li>
                <a href="#hero-section" className="hover:text-[#2ba89c] transition-colors">
                  Overview & Translation
                </a>
              </li>
              <li>
                <a href="#problem-section" className="hover:text-[#2ba89c] transition-colors">
                  The Civic Gap
                </a>
              </li>
              <li>
                <a href="#how-it-works-section" className="hover:text-[#2ba89c] transition-colors">
                  How It Works
                </a>
              </li>
              <li>
                <a href="#categories-section" className="hover:text-[#2ba89c] transition-colors">
                  Civic Topics
                </a>
              </li>
              <li>
                <a href="#live-feed" className="hover:text-[#2ba89c] transition-colors">
                  Live Docket Feed
                </a>
              </li>
            </ul>
          </div>

          <div className="space-y-2">
            <span className="font-mono text-xs font-semibold text-[#f4f1ea] uppercase tracking-wider block">
              Verification & Tools
            </span>
            <ul className="space-y-1.5 font-mono text-xs">
              {onOpenAnalyzer && (
                <li>
                  <button
                    type="button"
                    onClick={onOpenAnalyzer}
                    className="hover:text-[#2ba89c] transition-colors cursor-pointer text-left flex items-center gap-1"
                  >
                    <span>PDF & URL Docket Ingest</span>
                    <ExternalLink className="w-3 h-3" />
                  </button>
                </li>
              )}
              <li className="flex items-center gap-1.5 text-[#8b97a8]">
                <ShieldCheck className="w-3.5 h-3.5 text-[#2ba89c]" />
                <span>100% Direct Official Citations</span>
              </li>
              <li>
                <span className="text-[#8b97a8]">Plain English Municipal AI</span>
              </li>
              <li>
                <span className="text-[#8b97a8]">Proximity Radius Filtering</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar: Copyright & Top Anchor */}
        <div className="pt-8 border-t border-dashed border-[rgba(244,241,234,0.18)] flex flex-col sm:flex-row items-center justify-between gap-4 text-xs font-mono text-[#8b97a8]">
          <div className="flex items-center gap-2">
            <span>© CivicSignal — Municipal Intelligence & Public Record Transparency</span>
          </div>
          
          <button
            type="button"
            onClick={scrollToTop}
            className="flex items-center gap-1 text-xs font-mono text-[#8b97a8] hover:text-[#f4f1ea] cursor-pointer transition-colors"
          >
            <span>Back to top</span>
            <ArrowUp className="w-3.5 h-3.5 text-[#e8563c]" />
          </button>
        </div>

      </div>
    </footer>
  );
};
