import React, { useState } from 'react';
import { 
  Bookmark, 
  FileSearch, 
  Compass, 
  Layers, 
  Sun, 
  Moon, 
  Sparkles, 
  ListOrdered, 
  ChevronDown
} from 'lucide-react';
import { CivicSignalLogo } from './CivicSignalLogo';
import { useTheme } from '../theme/ThemeContext';
import { NAV_SECTIONS } from './SideNavigationBar';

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
  const { isDark, toggleTheme } = useTheme();
  const [isSectionMenuOpen, setIsSectionMenuOpen] = useState(false);

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      const navOffset = 65;
      const elementPosition = el.getBoundingClientRect().top;
      const offsetPosition = elementPosition + window.pageYOffset - navOffset;
      window.scrollTo({ top: Math.max(0, offsetPosition), behavior: 'smooth' });
    }
    setIsSectionMenuOpen(false);
  };

  return (
    <header
      id="civic-header"
      className="sticky top-0 z-40 bg-[#0b1b2e]/95 backdrop-blur-md border-b border-[rgba(244,241,234,0.14)] text-[#f4f1ea] px-4 sm:px-8 py-3.5 transition-colors"
    >
      <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3.5">
        {/* Brand & Left Actions */}
        <div className="flex items-center justify-between sm:justify-start gap-5">
          <a 
            href="#" 
            onClick={(e) => { e.preventDefault(); onChangeView('feed'); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
            className="flex items-center gap-2 text-[#f4f1ea] hover:opacity-90 transition-opacity"
          >
            <CivicSignalLogo size="lg" variant="light" />
          </a>

          {/* View Mode Switcher */}
          <nav className="hidden md:flex items-center gap-1 bg-[#071522] p-1 rounded-lg border border-[rgba(244,241,234,0.1)] text-xs">
            <button
              id="view-feed-btn"
              type="button"
              onClick={() => onChangeView('feed')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md font-inter text-xs font-medium transition-all cursor-pointer ${
                activeView === 'feed'
                  ? 'bg-[#2ba89c] text-[#071522] font-semibold shadow-xs'
                  : 'text-[#8b97a8] hover:text-[#f4f1ea] hover:bg-white/5'
              }`}
            >
              <Layers className="w-3.5 h-3.5 shrink-0" />
              <span>Decisions Feed</span>
            </button>

            <button
              id="view-map-btn"
              type="button"
              onClick={() => onChangeView('map')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md font-inter text-xs font-medium transition-all cursor-pointer ${
                activeView === 'map'
                  ? 'bg-[#2ba89c] text-[#071522] font-semibold shadow-xs'
                  : 'text-[#8b97a8] hover:text-[#f4f1ea] hover:bg-white/5'
              }`}
            >
              <Compass className="w-3.5 h-3.5 shrink-0" />
              <span>Proximity Map</span>
            </button>

            <button
              id="view-saved-btn"
              type="button"
              onClick={() => onChangeView('saved')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md font-inter text-xs font-medium transition-all cursor-pointer ${
                activeView === 'saved'
                  ? 'bg-[#2ba89c] text-[#071522] font-semibold shadow-xs'
                  : 'text-[#8b97a8] hover:text-[#f4f1ea] hover:bg-white/5'
              }`}
            >
              <Bookmark className="w-3.5 h-3.5 shrink-0" />
              <span>Saved Watchlist</span>
              {savedCount > 0 && (
                <span className="ml-1 px-1.5 py-0.2 bg-[#e8563c] text-white text-[10px] rounded-full font-mono font-bold">
                  {savedCount}
                </span>
              )}
            </button>

            {/* Quick Sections Jump Dropdown in Header */}
            <div className="relative">
              <button
                type="button"
                id="header-sections-menu-btn"
                onClick={() => setIsSectionMenuOpen(!isSectionMenuOpen)}
                className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-md font-inter text-xs font-medium text-[#f4f1ea] bg-[#0b1b2e] hover:bg-white/10 border border-white/10 transition-all cursor-pointer"
                title="Jump to Page Section"
              >
                <ListOrdered className="w-3.5 h-3.5 text-[#2ba89c]" />
                <span className="font-mono text-[11px] text-[#2ba89c] font-bold">Sections</span>
                <ChevronDown className={`w-3 h-3 text-[#8b97a8] transition-transform ${isSectionMenuOpen ? 'rotate-180' : ''}`} />
              </button>

              {isSectionMenuOpen && (
                <div 
                  className="absolute left-0 mt-2 w-60 bg-[#071522] text-[#f4f1ea] border border-[#2ba89c]/40 rounded-xl shadow-2xl p-2 z-50 animate-in fade-in slide-in-from-top-2 duration-150"
                  onClick={(e) => e.stopPropagation()}
                >
                  <div className="px-2 py-1 border-b border-white/10 mb-1 flex items-center justify-between">
                    <span className="font-mono text-[10px] uppercase text-[#2ba89c] font-bold">
                       Jump to Section
                    </span>
                    <span className="font-mono text-[9px] text-[#8b97a8]">{NAV_SECTIONS.length} sections</span>
                  </div>

                  <div className="flex flex-col gap-1">
                    {NAV_SECTIONS.map((section, idx) => {
                      const Icon = section.icon;
                      return (
                        <button
                          key={section.id}
                          type="button"
                          onClick={() => scrollToSection(section.id)}
                          className="flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-left hover:bg-[#2ba89c]/20 hover:text-[#2ba89c] text-xs transition-colors cursor-pointer"
                        >
                          <div className="p-1 rounded bg-white/10 text-[#8b97a8]">
                            <Icon className="w-3.5 h-3.5" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between">
                              <span className="font-medium text-xs truncate">{section.shortLabel}</span>
                              <span className="font-mono text-[9px] text-[#8b97a8]">0{idx + 1}</span>
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </nav>
        </div>

        {/* Right Actions: Translate Docket, Theme, Language, Get Notified */}
        <div className="flex items-center justify-between sm:justify-end gap-2.5">
          {/* Mobile view switcher */}
          <div className="flex md:hidden items-center gap-1 bg-[#071522] p-1 rounded-lg border border-[rgba(244,241,234,0.1)] text-xs">
            <button
              type="button"
              onClick={() => onChangeView('feed')}
              className={`p-1.5 rounded ${activeView === 'feed' ? 'bg-[#2ba89c] text-[#071522]' : 'text-[#8b97a8]'}`}
            >
              <Layers className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => onChangeView('map')}
              className={`p-1.5 rounded ${activeView === 'map' ? 'bg-[#2ba89c] text-[#071522]' : 'text-[#8b97a8]'}`}
            >
              <Compass className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => onChangeView('saved')}
              className={`p-1.5 rounded relative ${activeView === 'saved' ? 'bg-[#2ba89c] text-[#071522]' : 'text-[#8b97a8]'}`}
            >
              <Bookmark className="w-4 h-4" />
              {savedCount > 0 && (
                <span className="absolute -top-1 -right-1 w-2 h-2 bg-[#e8563c] rounded-full"></span>
              )}
            </button>
          </div>

          <button
            id="open-analyzer-btn"
            type="button"
            onClick={onOpenAnalyzer}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded bg-[#2ba89c] hover:bg-[#34b8ab] text-[#071522] text-xs font-inter font-semibold transition-all cursor-pointer shadow-xs"
          >
            <FileSearch className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Translate Docket</span>
            <span className="sm:hidden">Analyzer</span>
          </button>

          {/* Theme Toggle */}
          <button
            id="theme-toggle-btn"
            type="button"
            onClick={toggleTheme}
            className="flex items-center justify-center w-8 h-8 rounded bg-[#071522] hover:bg-[#122336] text-[#8b97a8] hover:text-[#f4f1ea] border border-[rgba(244,241,234,0.12)] transition-colors cursor-pointer"
            title={isDark ? 'Switch to Paper Mode' : 'Switch to Dark Mode'}
            aria-label="Toggle Theme"
          >
            {isDark ? (
              <Sun className="w-4 h-4 text-amber-300" />
            ) : (
              <Moon className="w-4 h-4 text-[#2ba89c]" />
            )}
          </button>
        </div>
      </div>
    </header>
  );
};

