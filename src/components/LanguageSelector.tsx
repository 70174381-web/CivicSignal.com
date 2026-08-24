import React, { useState, useRef, useEffect } from 'react';
import { Globe, Check, ChevronDown, Search } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import { Language } from '../i18n/languages';

interface LanguageSelectorProps {
  variant?: 'header' | 'compact' | 'drawer';
  className?: string;
}

export const LanguageSelector: React.FC<LanguageSelectorProps> = ({
  variant = 'header',
  className = '',
}) => {
  const { language, currentLanguage, setLanguage, languages, t } = useLanguage();
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const dropdownRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    if (isOpen && searchInputRef.current) {
      setTimeout(() => searchInputRef.current?.focus(), 50);
    } else {
      setSearchQuery('');
    }
  }, [isOpen]);

  const filteredLanguages = languages.filter(
    (lang) =>
      lang.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      lang.nativeName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      lang.code.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleSelectLanguage = (langCode: string) => {
    setLanguage(langCode);
    setIsOpen(false);
  };

  return (
    <div className={`relative inline-block ${className}`} ref={dropdownRef}>
      {/* Trigger Button */}
      <button
        type="button"
        id="language-selector-button"
        onClick={() => setIsOpen(!isOpen)}
        className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-xl border transition-all duration-150 cursor-pointer select-none ${
          variant === 'header'
            ? 'bg-[#162737] hover:bg-[#233B52] text-[#F7F9FB] border-[#304B65] shadow-xs'
            : 'bg-[#162737] hover:bg-[#233B52] text-[#F7F9FB] border-[#304B65]'
        }`}
        aria-expanded={isOpen}
        aria-haspopup="listbox"
        title="Select Application Language"
      >
        <Globe className="w-4 h-4 text-[#48C3B5] shrink-0" />
        <span className="text-base leading-none shrink-0">{currentLanguage.flag}</span>
        <span className="font-poppins text-xs font-bold tracking-wide text-[#F7F9FB]">
          {currentLanguage.nativeName}
        </span>
        <ChevronDown
          className={`w-3.5 h-3.5 text-[#8EAEC6] transition-transform duration-150 ${
            isOpen ? 'rotate-180 text-[#48C3B5]' : ''
          }`}
        />
      </button>

      {/* Dropdown Menu */}
      {isOpen && (
        <div
          className="absolute right-0 mt-2 w-72 max-w-[90vw] bg-white dark:bg-[#162737] border border-slate-200 dark:border-[#304B65] rounded-xl shadow-2xl z-50 overflow-hidden animate-in fade-in zoom-in-95 duration-100 transition-colors duration-200"
          role="listbox"
          aria-label={t('selectLanguage')}
        >
          {/* Header & Search */}
          <div className="p-2.5 border-b border-slate-200 dark:border-[#304B65] bg-slate-50 dark:bg-[#1D3144]">
            <div className="flex items-center justify-between px-1 mb-2">
              <span className="text-[11px] font-sans font-bold uppercase tracking-wider text-[#162737] dark:text-[#48C3B5] flex items-center gap-1.5">
                <Globe className="w-3.5 h-3.5" />
                <span>{t('selectLanguage')} ({languages.length})</span>
              </span>
              <span className="text-[10px] font-mono text-slate-600 dark:text-[#8EAEC6] bg-white dark:bg-[#162737] px-1.5 py-0.5 rounded border border-slate-300 dark:border-[#304B65]">
                {currentLanguage.code.toUpperCase()}
              </span>
            </div>

            {/* Search Input */}
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 dark:text-[#688CA5] absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                ref={searchInputRef}
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t('searchLanguage')}
                className="w-full pl-8 pr-3 py-1.5 bg-white dark:bg-[#132235] text-slate-900 dark:text-[#F7F9FB] placeholder-slate-400 dark:placeholder-[#688CA5] text-xs rounded-md border border-slate-300 dark:border-[#304B65] focus:border-[#48C3B5] focus:outline-hidden transition-colors"
              />
            </div>
          </div>

          {/* Language Options List */}
          <div className="max-h-72 overflow-y-auto p-1.5 space-y-0.5 divide-y divide-slate-100 dark:divide-[#233B52]/40">
            {filteredLanguages.map((lang: Language) => {
              const isSelected = lang.code === language;
              return (
                <button
                  key={lang.code}
                  type="button"
                  id={`lang-option-${lang.code}`}
                  onClick={() => handleSelectLanguage(lang.code)}
                  className={`w-full flex items-center justify-between px-3 py-2 text-left rounded-lg text-xs transition-colors cursor-pointer group ${
                    isSelected
                      ? 'bg-teal-50 text-teal-800 font-bold border border-teal-200 dark:bg-[#48C3B5]/20 dark:text-[#48C3B5] dark:border-[#48C3B5]/40'
                      : 'text-slate-700 hover:bg-slate-100 dark:text-[#8EAEC6] dark:hover:bg-[#233B52] dark:hover:text-[#F7F9FB]'
                  }`}
                  role="option"
                  aria-selected={isSelected}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="text-lg leading-none shrink-0">{lang.flag}</span>
                    <div className="truncate">
                      <div className="font-sans font-medium text-slate-900 dark:text-[#F7F9FB] group-hover:text-[#162737] dark:group-hover:text-white flex items-center gap-1.5">
                        <span>{lang.nativeName}</span>
                        {lang.dir === 'rtl' && (
                          <span className="text-[9px] font-mono uppercase bg-rose-100 text-rose-800 dark:bg-rose-950/80 dark:text-rose-300 px-1 py-0.2 rounded border border-rose-300 dark:border-rose-800/60">
                            RTL
                          </span>
                        )}
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-[#688CA5] truncate">
                        {lang.name}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <span className="font-mono text-[10px] text-slate-400 dark:text-[#688CA5] uppercase">
                      {lang.code}
                    </span>
                    {isSelected && (
                      <Check className="w-4 h-4 text-teal-600 dark:text-[#48C3B5] shrink-0" />
                    )}
                  </div>
                </button>
              );
            })}

            {filteredLanguages.length === 0 && (
              <div className="p-4 text-center text-xs text-slate-500 dark:text-[#8EAEC6] italic">
                No languages found matching "{searchQuery}"
              </div>
            )}
          </div>

          {/* Footer Notice */}
          <div className="px-3 py-2 bg-slate-50 dark:bg-[#1D3144] border-t border-slate-200 dark:border-[#304B65] text-[10px] text-slate-500 dark:text-[#8EAEC6] flex items-center justify-between">
            <span>Instant UI & AI Translation</span>
            <span className="text-teal-600 dark:text-[#48C3B5] font-mono font-bold">18 Languages</span>
          </div>
        </div>
      )}
    </div>
  );
};
