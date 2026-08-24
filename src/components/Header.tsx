import React from 'react';
import { 
  Bookmark, 
  FileSearch, 
  Compass, 
  Layers, 
  ShieldCheck,
  Sun,
  Moon,
  Radio
} from 'lucide-react';
import { CivicSignalLogo } from './CivicSignalLogo';
import { LanguageSelector } from './LanguageSelector';
import { useLanguage } from '../i18n/LanguageContext';
import { useTheme } from '../theme/ThemeContext';

interface HeaderProps {
  savedCount: number;
  onOpenAnalyzer: () => void;
  onOpenSaved: () => void;
  activeView: 'feed' | 'map' | 'saved';
  onChangeView: (view: 'feed' | 'map' | 'saved') => void;
}

export const Header: React.FC<HeaderProps> = ({
  savedCount,
  onOpenAnalyzer,
  activeView,
  onChangeView,
}) => {
  const { language, t } = useLanguage();
  const { isDark, toggleTheme } = useTheme();

  const currentDateFormatted = new Intl.DateTimeFormat(language || 'en', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(new Date());

  return (
    <header
      id="civic-header"
      className="bg-white dark:bg-[#162737] border-b border-[#688CA5]/20 sticky top-0 z-40 backdrop-blur-md px-4 sm:px-8 py-3.5 shadow-sm dark:shadow-xl transition-colors duration-200 text-[#162737] dark:text-[#F7F9FB]"
    >
      <div className="max-w-7xl mx-auto flex flex-col gap-3">
        {/* Masthead Top Row: Logo, Verified Badge, Telemetry Pulse, Theme Toggle & Language Selector */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#688CA5]/20 pb-3">
          {/* Left: CivicSignal Logo & Source Credential Pill */}
          <div className="flex items-center gap-4 flex-wrap">
            <CivicSignalLogo size="lg" variant="auto" />

            <div className="hidden md:flex items-center gap-2 border-l border-[#688CA5]/30 pl-3">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#162737] border border-[#48C3B5]/40 text-[11px] font-inter font-semibold tracking-wide text-[#48C3B5] shadow-xs">
                <ShieldCheck className="w-3.5 h-3.5 text-[#48C3B5] shrink-0" />
                <span>{t('verifiedSource')}</span>
              </span>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#162737] border border-[#E84855]/40 text-[11px] font-inter font-medium text-[#F7F9FB]">
                <Radio className="w-3 h-3 text-[#E84855] animate-pulse" />
                <span className="tracking-wider uppercase text-[10px] font-poppins font-bold text-[#E84855]">LIVE SIGNAL</span>
              </span>
            </div>
          </div>

          {/* Right: Theme Toggle + Language Selector + Date & Actions */}
          <div className="flex items-center justify-between sm:justify-end gap-2.5 shrink-0">
            <div className="text-right hidden sm:block mr-1">
              <span className="text-[11px] font-mono text-[#536B82] dark:text-[#8EAEC6] block font-medium">
                {currentDateFormatted}
              </span>
              <span className="text-[10px] uppercase font-poppins tracking-wider text-[#48C3B5] font-bold">
                {t('brandTagline')}
              </span>
            </div>

            {/* Light / Dark Mode Toggle with Dark Badge styling */}
            <button
              id="theme-toggle-btn"
              type="button"
              onClick={toggleTheme}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#162737] hover:bg-[#233B52] text-[#F7F9FB] border border-[#304B65] text-xs font-inter font-medium transition-all cursor-pointer shadow-xs hover:scale-[1.02]"
              title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              aria-label={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            >
              {isDark ? (
                <>
                  <Sun className="w-4 h-4 text-amber-300" />
                  <span className="hidden md:inline text-[11px] uppercase tracking-wider font-poppins font-bold">Light</span>
                </>
              ) : (
                <>
                  <Moon className="w-4 h-4 text-[#48C3B5]" />
                  <span className="hidden md:inline text-[11px] uppercase tracking-wider font-poppins font-bold">Dark</span>
                </>
              )}
            </button>

            {/* Language Selector Dropdown */}
            <LanguageSelector variant="header" />
          </div>
        </div>

        {/* Navigation & Action Controls Bar */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          {/* View Mode Switcher with Brand High-Contrast Dark Pill Container */}
          <div className="flex items-center gap-1.5 p-1 bg-[#162737] rounded-xl border border-[#304B65] shadow-xs">
            <button
              id="view-feed-btn"
              type="button"
              onClick={() => onChangeView('feed')}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-poppins font-bold uppercase tracking-wider transition-all cursor-pointer ${
                activeView === 'feed'
                  ? 'bg-[#48C3B5] text-[#162737] shadow-md scale-[1.02]'
                  : 'text-[#8EAEC6] hover:text-[#F7F9FB] hover:bg-[#233B52]'
              }`}
            >
              <Layers className="w-4 h-4 shrink-0" />
              <span>{t('viewDecisionFeed')}</span>
            </button>

            <button
              id="view-map-btn"
              type="button"
              onClick={() => onChangeView('map')}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-poppins font-bold uppercase tracking-wider transition-all cursor-pointer ${
                activeView === 'map'
                  ? 'bg-[#48C3B5] text-[#162737] shadow-md scale-[1.02]'
                  : 'text-[#8EAEC6] hover:text-[#F7F9FB] hover:bg-[#233B52]'
              }`}
            >
              <Compass className="w-4 h-4 shrink-0" />
              <span>{t('viewProximityMap')}</span>
            </button>

            <button
              id="view-saved-btn"
              type="button"
              onClick={() => onChangeView('saved')}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-poppins font-bold uppercase tracking-wider transition-all cursor-pointer ${
                activeView === 'saved'
                  ? 'bg-[#48C3B5] text-[#162737] shadow-md scale-[1.02]'
                  : 'text-[#8EAEC6] hover:text-[#F7F9FB] hover:bg-[#233B52]'
              }`}
            >
              <Bookmark className="w-4 h-4 shrink-0" />
              <span>{t('viewSavedWatchlist')}</span>
              {savedCount > 0 && (
                <span className="ml-1 px-1.5 py-0.2 bg-[#E84855] text-white text-[10px] rounded-full font-mono font-bold">
                  {savedCount}
                </span>
              )}
            </button>
          </div>

          {/* Primary CTA Action: Signal Red Background, White Text (Brand Identity Guide) */}
          <div className="flex items-center gap-2">
            <button
              id="open-analyzer-btn"
              type="button"
              onClick={onOpenAnalyzer}
              className="w-full sm:w-auto flex items-center justify-center gap-2 px-4 py-2.5 bg-[#E84855] hover:bg-[#D63946] text-white rounded-xl font-poppins text-xs font-bold uppercase tracking-wider shadow-lg shadow-[#E84855]/20 transition-all cursor-pointer hover:scale-[1.02] active:scale-[0.98]"
            >
              <FileSearch className="w-4 h-4 text-white" />
              <span>{t('btnTranslateDocket')}</span>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};
