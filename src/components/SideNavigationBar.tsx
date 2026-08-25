import React, { useState, useEffect } from 'react';
import { 
  Landmark, 
  FileText, 
  Sparkles, 
  Tag, 
  Radio, 
  Bell, 
  ArrowUp,
  ArrowDown,
  ChevronUp,
  ChevronDown,
  ChevronRight,
  ChevronLeft,
  Navigation,
  Compass,
  Menu,
  X,
  ListOrdered
} from 'lucide-react';

export interface NavSection {
  id: string;
  label: string;
  shortLabel: string;
  icon: React.ComponentType<{ className?: string }>;
  description: string;
}

export const NAV_SECTIONS: NavSection[] = [
  {
    id: 'hero-section',
    label: 'Overview & Translation',
    shortLabel: 'Overview',
    icon: Landmark,
    description: 'Header & plain English translation engine',
  },
  {
    id: 'problem-section',
    label: 'The Civic Gap',
    shortLabel: 'The Problem',
    icon: FileText,
    description: 'Why municipal dockets stay unread',
  },
  {
    id: 'how-it-works-section',
    label: 'How It Works',
    shortLabel: 'How It Works',
    icon: Sparkles,
    description: 'From council dockets to verified alerts',
  },
  {
    id: 'categories-section',
    label: 'Civic Topics',
    shortLabel: 'Topics',
    icon: Tag,
    description: 'Zoning, transit, taxes, safety, and schools',
  },
  {
    id: 'live-feed',
    label: 'Live Docket Feed',
    shortLabel: 'Live Feed & Map',
    icon: Radio,
    description: 'Search, filter & proximity radar',
  },
];

export const SideNavigationBar: React.FC = () => {
  const [activeSection, setActiveSection] = useState<string>('hero-section');
  const [isCollapsed, setIsCollapsed] = useState<boolean>(false);
  const [isMobileOpen, setIsMobileOpen] = useState<boolean>(false);
  const [scrollProgress, setScrollProgress] = useState<number>(0);

  // Monitor active section and calculate scroll progress
  useEffect(() => {
    const handleScroll = () => {
      const totalScroll = document.documentElement.scrollHeight - window.innerHeight;
      const currentScroll = window.scrollY;
      if (totalScroll > 0) {
        setScrollProgress(Math.min(100, Math.max(0, Math.round((currentScroll / totalScroll) * 100))));
      }

      // Check which section is currently in viewport
      const scrollPosition = window.scrollY + 180;

      for (let i = NAV_SECTIONS.length - 1; i >= 0; i--) {
        const section = NAV_SECTIONS[i];
        const element = document.getElementById(section.id);
        if (element) {
          const top = element.offsetTop;
          if (scrollPosition >= top) {
            setActiveSection(section.id);
            break;
          }
        }
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll(); // Initial evaluation

    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToSection = (id: string) => {
    const element = document.getElementById(id);
    if (element) {
      const navOffset = 65; // offset for sticky header
      const elementPosition = element.getBoundingClientRect().top;
      const offsetPosition = elementPosition + window.pageYOffset - navOffset;

      window.scrollTo({
        top: Math.max(0, offsetPosition),
        behavior: 'smooth',
      });
      setActiveSection(id);
      setIsMobileOpen(false);
    }
  };

  const currentIndex = NAV_SECTIONS.findIndex((s) => s.id === activeSection);
  const currentSection = NAV_SECTIONS[currentIndex] || NAV_SECTIONS[0];

  const handlePrevSection = () => {
    if (currentIndex > 0) {
      scrollToSection(NAV_SECTIONS[currentIndex - 1].id);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleNextSection = () => {
    if (currentIndex < NAV_SECTIONS.length - 1) {
      scrollToSection(NAV_SECTIONS[currentIndex + 1].id);
    }
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <>
      {/* ========================================================================= */}
      {/* 1. Desktop & Tablet Floating Side Navigation Dock (Right-Side Fixed)      */}
      {/* Highly Noticeable with Glowing Signal Accents & Live Progress             */}
      {/* ========================================================================= */}
      <aside
        id="side-page-navigation"
        aria-label="Civic Page Directory & Section Navigation"
        className={`hidden lg:flex fixed right-4 sm:right-6 top-1/2 -translate-y-1/2 z-40 flex-col transition-all duration-300 ${
          isCollapsed ? 'w-16' : 'w-64'
        }`}
      >
        <div className="bg-[#071522]/95 dark:bg-[#040d16]/98 backdrop-blur-lg text-[#f4f1ea] border-2 border-[#2ba89c]/40 hover:border-[#2ba89c]/70 shadow-2xl shadow-black/60 rounded-2xl p-3 flex flex-col gap-1.5 transition-all relative overflow-hidden ring-1 ring-white/10">
          
          {/* Visual Signal Top Header */}
          <div className="flex items-center justify-between px-2 py-1 border-b border-[rgba(244,241,234,0.12)] mb-1">
            {!isCollapsed ? (
              <div className="flex items-center gap-2">
                <span className="relative flex h-2.5 w-2.5">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#2ba89c] opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-[#2ba89c]"></span>
                </span>
                <div>
                  <span className="font-mono text-[10px] uppercase tracking-widest text-[#2ba89c] font-bold block leading-none">
                    Page Navigator
                  </span>
                  <span className="font-inter text-[11px] text-[#8b97a8] font-medium leading-none">
                    Section {currentIndex + 1} of {NAV_SECTIONS.length}
                  </span>
                </div>
              </div>
            ) : (
              <div className="mx-auto flex flex-col items-center">
                <span className="w-2.5 h-2.5 rounded-full bg-[#2ba89c] animate-pulse"></span>
                <span className="font-mono text-[9px] text-[#2ba89c] font-bold mt-0.5">
                  {currentIndex + 1}/{NAV_SECTIONS.length}
                </span>
              </div>
            )}
            
            <button
              type="button"
              id="collapse-side-nav-btn"
              onClick={() => setIsCollapsed(!isCollapsed)}
              className="text-[#8b97a8] hover:text-[#f4f1ea] p-1.5 rounded-md hover:bg-white/10 transition-colors cursor-pointer"
              title={isCollapsed ? 'Expand navigation' : 'Collapse navigation'}
              aria-label={isCollapsed ? 'Expand navigation' : 'Collapse navigation'}
            >
              {isCollapsed ? (
                <ChevronLeft className="w-4 h-4 text-[#2ba89c]" />
              ) : (
                <ChevronRight className="w-4 h-4 text-[#8b97a8]" />
              )}
            </button>
          </div>

          {/* Quick Prev / Next Jump Buttons for fast page navigation */}
          {!isCollapsed && (
            <div className="grid grid-cols-2 gap-1.5 px-1 py-1 mb-1">
              <button
                type="button"
                onClick={handlePrevSection}
                disabled={currentIndex === 0}
                className={`flex items-center justify-center gap-1 py-1 px-2 rounded text-[10px] font-mono font-semibold uppercase tracking-wider transition-all ${
                  currentIndex === 0
                    ? 'opacity-30 cursor-not-allowed bg-white/5 text-[#8b97a8]'
                    : 'bg-[#0b1b2e] hover:bg-[#2ba89c]/20 text-[#f4f1ea] hover:text-[#2ba89c] border border-white/10 cursor-pointer'
                }`}
                title="Jump to Previous Section"
              >
                <ChevronUp className="w-3 h-3" />
                <span>Prev</span>
              </button>

              <button
                type="button"
                onClick={handleNextSection}
                disabled={currentIndex === NAV_SECTIONS.length - 1}
                className={`flex items-center justify-center gap-1 py-1 px-2 rounded text-[10px] font-mono font-semibold uppercase tracking-wider transition-all ${
                  currentIndex === NAV_SECTIONS.length - 1
                    ? 'opacity-30 cursor-not-allowed bg-white/5 text-[#8b97a8]'
                    : 'bg-[#0b1b2e] hover:bg-[#2ba89c]/20 text-[#f4f1ea] hover:text-[#2ba89c] border border-white/10 cursor-pointer'
                }`}
                title="Jump to Next Section"
              >
                <span>Next</span>
                <ChevronDown className="w-3 h-3" />
              </button>
            </div>
          )}

          {/* Section Navigation Items */}
          <div className="flex flex-col gap-1.5">
            {NAV_SECTIONS.map((section, idx) => {
              const Icon = section.icon;
              const isActive = activeSection === section.id;

              return (
                <button
                  key={section.id}
                  id={`nav-link-${section.id}`}
                  type="button"
                  onClick={() => scrollToSection(section.id)}
                  className={`group relative flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-left transition-all cursor-pointer ${
                    isActive
                      ? 'bg-[#2ba89c] text-[#071522] font-semibold shadow-md ring-2 ring-[#2ba89c]/50 scale-[1.02]'
                      : 'text-[#f4f1ea]/80 hover:text-[#f4f1ea] hover:bg-white/10 border border-transparent'
                  }`}
                >
                  {/* Icon & Number Badge */}
                  <div
                    className={`p-1.5 rounded-lg transition-colors shrink-0 ${
                      isActive
                        ? 'bg-[#071522] text-[#2ba89c] font-bold'
                        : 'bg-white/10 text-[#8b97a8] group-hover:text-[#f4f1ea]'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                  </div>

                  {!isCollapsed && (
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-1">
                        <span className={`text-xs font-inter truncate ${isActive ? 'text-[#071522] font-bold' : 'text-[#f4f1ea]'}`}>
                          {section.shortLabel}
                        </span>
                        <span className={`font-mono text-[10px] ${isActive ? 'text-[#071522]/80 font-bold' : 'text-[#8b97a8]'}`}>
                          0{idx + 1}
                        </span>
                      </div>
                      <p className={`text-[10px] font-mono truncate leading-tight mt-0.5 ${isActive ? 'text-[#071522]/75' : 'text-[#8b97a8]/80'}`}>
                        {section.description}
                      </p>
                    </div>
                  )}

                  {/* Floating Tooltip in Collapsed Mode */}
                  {isCollapsed && (
                    <div className="absolute right-full mr-3 px-3 py-2 bg-[#071522] text-[#f4f1ea] border border-[#2ba89c]/50 rounded-xl text-xs whitespace-nowrap shadow-2xl opacity-0 pointer-events-none group-hover:opacity-100 transition-opacity z-50">
                      <div className="flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-[#2ba89c]"></span>
                        <span className="font-bold">{section.label}</span>
                        <span className="font-mono text-[10px] text-[#8b97a8]">0{idx + 1}</span>
                      </div>
                      <span className="text-[11px] text-[#8b97a8] block mt-0.5">{section.description}</span>
                    </div>
                  )}
                </button>
              );
            })}
          </div>

          {/* Footer of Navigator: Scroll Progress + Scroll to Top */}
          <div className="pt-2 mt-1 border-t border-[rgba(244,241,234,0.12)] flex flex-col gap-1.5">
            {/* Realtime Scroll Bar */}
            <div className="flex items-center justify-between px-1 text-[10px] font-mono text-[#8b97a8]">
              <span>Read Depth</span>
              <span className="text-[#2ba89c] font-bold">{scrollProgress}%</span>
            </div>
            <div className="w-full h-1.5 bg-[#0b1b2e] rounded-full overflow-hidden border border-white/10">
              <div 
                className="h-full bg-gradient-to-r from-[#2ba89c] to-[#e8563c] transition-all duration-150"
                style={{ width: `${scrollProgress}%` }}
              />
            </div>

            <button
              type="button"
              onClick={scrollToTop}
              className={`w-full flex items-center justify-center gap-1.5 py-1 px-2 rounded-lg text-[11px] font-mono text-[#8b97a8] hover:text-[#f4f1ea] hover:bg-white/10 transition-colors cursor-pointer ${
                isCollapsed ? 'px-0' : ''
              }`}
              title="Back to Top"
            >
              <ArrowUp className="w-3.5 h-3.5 text-[#e8563c]" />
              {!isCollapsed && <span>Top of Page</span>}
            </button>
          </div>
        </div>
      </aside>

      {/* ========================================================================= */}
      {/* 2. Mobile & Small Screen Sticky Floating Navigator Pill                   */}
      {/* Highly Noticeable Bottom Capsule with Direct Section Tap                  */}
      {/* ========================================================================= */}
      <div className="lg:hidden fixed bottom-5 right-4 left-4 sm:left-auto sm:right-6 z-40 flex justify-end">
        <button
          type="button"
          id="mobile-navigation-pill"
          onClick={() => setIsMobileOpen(true)}
          className="w-full sm:w-auto flex items-center justify-between sm:justify-start gap-3 px-4 py-3 bg-[#071522] text-[#f4f1ea] border-2 border-[#2ba89c] rounded-2xl shadow-2xl shadow-black/80 hover:bg-[#0b1b2e] active:scale-95 transition-all cursor-pointer"
          aria-label="Open Page Navigator"
        >
          <div className="flex items-center gap-2.5">
            <span className="relative flex h-2.5 w-2.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#2ba89c] opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-[#2ba89c]"></span>
            </span>
            <div className="text-left">
              <span className="font-mono text-[10px] uppercase text-[#2ba89c] font-bold block leading-none">
                Section {currentIndex + 1}/{NAV_SECTIONS.length}
              </span>
              <span className="font-inter text-xs font-semibold text-[#f4f1ea] block leading-tight mt-0.5">
                {currentSection.shortLabel}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-1.5 pl-2 border-l border-white/20">
            <ListOrdered className="w-4 h-4 text-[#2ba89c]" />
            <span className="font-mono text-[11px] font-bold text-[#f4f1ea] bg-[#2ba89c]/20 px-2 py-0.5 rounded border border-[#2ba89c]/40">
              Jump ▾
            </span>
          </div>
        </button>

        {/* Mobile Full Screen Drawer Menu */}
        {isMobileOpen && (
          <div 
            className="fixed inset-0 bg-black/75 backdrop-blur-sm z-50 flex items-end sm:items-center justify-center p-4"
            onClick={() => setIsMobileOpen(false)}
          >
            <div 
              className="bg-[#071522] text-[#f4f1ea] border-2 border-[#2ba89c]/50 rounded-3xl max-w-md w-full p-5 space-y-4 shadow-2xl animate-in slide-in-from-bottom-5 duration-200"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Drawer Header */}
              <div className="flex items-center justify-between border-b border-[rgba(244,241,234,0.15)] pb-3">
                <div className="flex items-center gap-2">
                  <div className="p-1.5 rounded-lg bg-[#2ba89c] text-[#071522]">
                    <Navigation className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="font-fraunces text-lg font-medium text-[#f4f1ea]">
                      Page Directory
                    </h3>
                    <p className="font-mono text-[10px] text-[#2ba89c]">
                      Jump instantly to any section
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setIsMobileOpen(false)}
                  className="p-1.5 text-[#8b97a8] hover:text-[#f4f1ea] rounded-xl hover:bg-white/10 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Sections List */}
              <div className="grid grid-cols-1 gap-2 max-h-[60vh] overflow-y-auto pr-1">
                {NAV_SECTIONS.map((section, idx) => {
                  const Icon = section.icon;
                  const isActive = activeSection === section.id;

                  return (
                    <button
                      key={section.id}
                      type="button"
                      onClick={() => scrollToSection(section.id)}
                      className={`flex items-center gap-3 p-3 rounded-2xl text-left transition-all cursor-pointer ${
                        isActive
                          ? 'bg-[#2ba89c] text-[#071522] font-semibold shadow-md ring-2 ring-[#2ba89c]'
                          : 'bg-[#0b1b2e] text-[#f4f1ea] hover:bg-white/10 border border-white/10'
                      }`}
                    >
                      <div
                        className={`p-2.5 rounded-xl shrink-0 ${
                          isActive
                            ? 'bg-[#071522] text-[#2ba89c]'
                            : 'bg-white/10 text-[#8b97a8]'
                        }`}
                      >
                        <Icon className="w-4 h-4" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between">
                          <span className={`text-sm font-semibold ${isActive ? 'text-[#071522]' : 'text-[#f4f1ea]'}`}>
                            {section.label}
                          </span>
                          <span className={`font-mono text-[10px] ${isActive ? 'text-[#071522]/80 font-bold' : 'text-[#8b97a8]'}`}>
                            0{idx + 1}
                          </span>
                        </div>
                        <p className={`text-xs font-mono truncate mt-0.5 ${isActive ? 'text-[#071522]/80' : 'text-[#8b97a8]'}`}>
                          {section.description}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Drawer Footer Actions */}
              <div className="pt-2 border-t border-[rgba(244,241,234,0.12)] flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => {
                    scrollToTop();
                    setIsMobileOpen(false);
                  }}
                  className="flex items-center gap-1.5 text-xs font-mono text-[#8b97a8] hover:text-[#f4f1ea] py-1 cursor-pointer"
                >
                  <ArrowUp className="w-4 h-4 text-[#e8563c]" />
                  <span>Scroll to Top</span>
                </button>

                <button
                  type="button"
                  onClick={() => setIsMobileOpen(false)}
                  className="px-4 py-2 bg-[#2ba89c] text-[#071522] font-semibold text-xs font-inter rounded-xl cursor-pointer shadow-md"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  );
};
