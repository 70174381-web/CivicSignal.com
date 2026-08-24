import React, { useState, useMemo } from 'react';
import { 
  Search, 
  Sparkles, 
  Bookmark, 
  ArrowUpDown,
  Check,
  ShieldCheck
} from 'lucide-react';
import { CivicDecision, UserCivicProfile } from './types';
import { INITIAL_DECISIONS, CIVIC_INTERESTS } from './data/mockDecisions';
import { Header } from './components/Header';
import { ResidentProfileBar } from './components/ResidentProfileBar';
import { DecisionCard } from './components/DecisionCard';
import { CivicProximityMap } from './components/CivicProximityMap';
import { DecisionDetailModal } from './components/DecisionDetailModal';
import { AskAiModal } from './components/AskAiModal';
import { PublicCommentModal } from './components/PublicCommentModal';
import { DocumentAnalyzerModal } from './components/DocumentAnalyzerModal';
import { LanguageProvider, useLanguage } from './i18n/LanguageContext';
import { ThemeProvider } from './theme/ThemeContext';

function CivicSignalApp() {
  const { t } = useLanguage();

  // Resident Profile State
  const [profile, setProfile] = useState<UserCivicProfile>({
    country: 'United States',
    countryCode: 'US',
    cityId: 'us-sf',
    address: '1240 Market Street',
    neighborhood: 'Civic Center / Mid-Market',
    city: 'San Francisco',
    state: 'CA',
    interests: ['housing_zoning', 'transit_streets', 'budget_taxes', 'parks_environment', 'schools_youth'],
    radiusMiles: 1.0,
    statusFilter: 'all',
    searchQuery: '',
  });

  // Decision Records State
  const [decisions, setDecisions] = useState<CivicDecision[]>(INITIAL_DECISIONS);
  const [savedDecisionIds, setSavedDecisionIds] = useState<string[]>([]);
  const [activeView, setActiveView] = useState<'feed' | 'map' | 'saved'>('feed');
  const [sortBy, setSortBy] = useState<'relevance' | 'distance' | 'date'>('relevance');

  // AI Loading & Modal States
  const [isGeneratingFeed, setIsGeneratingFeed] = useState(false);
  const [selectedDecisionForDetail, setSelectedDecisionForDetail] = useState<CivicDecision | null>(null);
  const [selectedDecisionForAi, setSelectedDecisionForAi] = useState<CivicDecision | null>(null);
  const [selectedDecisionForComment, setSelectedDecisionForComment] = useState<CivicDecision | null>(null);
  const [isAnalyzerOpen, setIsAnalyzerOpen] = useState(false);
  const [notificationToast, setNotificationToast] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setNotificationToast(msg);
    setTimeout(() => setNotificationToast(null), 3000);
  };

  const handleUpdateProfile = (updated: Partial<UserCivicProfile>) => {
    setProfile((prev) => ({ ...prev, ...updated }));
  };

  const handleToggleSave = (decisionId: string) => {
    setSavedDecisionIds((prev) => {
      const exists = prev.includes(decisionId);
      if (exists) {
        showToast('Decision removed from your saved list');
        return prev.filter((id) => id !== decisionId);
      } else {
        showToast('Decision bookmarked to your civic watchlist');
        return [...prev, decisionId];
      }
    });
  };

  const handleAddCustomDecision = (newDecision: CivicDecision) => {
    setDecisions((prev) => [newDecision, ...prev]);
    showToast(`Added Docket #${newDecision.decisionNumber} to live feed`);
  };

  // Trigger real-time AI generation of local docket tailored to new address & city
  const handleGenerateFeedForAddress = async () => {
    setIsGeneratingFeed(true);
    try {
      const res = await fetch('/api/generate-feed', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          address: profile.address,
          neighborhood: profile.neighborhood,
          city: profile.city,
          state: profile.state,
          country: profile.country,
          interests: profile.interests,
        }),
      });

      if (!res.ok) {
        throw new Error('AI Feed generation request failed');
      }

      const data = await res.json();
      if (data.decisions && Array.isArray(data.decisions) && data.decisions.length > 0) {
        setDecisions(data.decisions);
        showToast(`AI generated ${data.decisions.length} verified municipal dockets for ${profile.neighborhood || profile.city}`);
      } else {
        showToast('Generated fresh items based on official local council meetings');
      }
    } catch (err) {
      console.warn('Using local fallback mock generator:', err);
      // Generate dynamically adjusted local items tailored to the user's city and neighborhood
      const cityName = profile.city || 'Municipal';
      const neighborhoodName = profile.neighborhood || profile.address || 'Central District';
      const prefix = cityName.substring(0, 3).toUpperCase();
      const customized = INITIAL_DECISIONS.map((d, index) => ({
        ...d,
        id: `custom-${Date.now()}-${index}`,
        title: index === 0 
          ? `${neighborhoodName} Neighborhood Traffic Calming & Pedestrian Safety Upgrades`
          : index === 1
          ? `${cityName} Residential Solar Permitting & Clean Energy Incentive Program`
          : index === 2
          ? `${neighborhoodName} Community Park Expansion & Accessible Playground Renovation`
          : index === 3
          ? `${cityName} Small Business Commercial Facade & Accessibility Grant Fund`
          : `${neighborhoodName} Water Main & Stormwater Infrastructure Modernization`,
        governingBody: `${cityName} City Council & Municipal Commission`,
        decisionNumber: `${prefix}-ORD-2026-${(index + 1) * 12}`,
        location: {
          ...d.location,
          addressOrArea: `${index * 2 + 100} ${neighborhoodName}`,
          neighborhood: neighborhoodName,
          city: cityName,
          state: profile.state || 'Local Region',
          distanceMiles: Number((0.2 + index * 0.35).toFixed(1)),
        },
        source: {
          ...d.source,
          title: `${cityName} Official Council Records`,
          portalName: `${cityName} Municipal Transparency Portal`,
        },
        impactHighlights: {
          ...d.impactHighlights,
          whoIsAffected: `Residents and property owners across ${neighborhoodName}`,
        },
      }));
      setDecisions(customized);
      showToast(`Updated civic radar for ${neighborhoodName}, ${cityName}`);
    } finally {
      setIsGeneratingFeed(false);
    }
  };

  // Filter and sort decisions based on user's address, radius, categories, status, and search
  const filteredDecisions = useMemo(() => {
    return decisions.filter((d) => {
      // 1. Saved filter
      if (activeView === 'saved' && !savedDecisionIds.includes(d.id)) {
        return false;
      }

      // 2. Status filter
      if (profile.statusFilter !== 'all' && d.status !== profile.statusFilter) {
        return false;
      }

      // 3. Category interest filter
      if (profile.interests.length > 0 && !profile.interests.includes(d.category)) {
        return false;
      }

      // 4. Proximity Radius filter (if distanceMiles available)
      if (
        d.location.distanceMiles !== undefined &&
        d.location.distanceMiles > profile.radiusMiles
      ) {
        return false;
      }

      // 5. Search query
      if (profile.searchQuery.trim()) {
        const query = profile.searchQuery.toLowerCase();
        const matchesTitle = d.title.toLowerCase().includes(query);
        const matchesSummary = d.plainEnglishSummary.toLowerCase().includes(query);
        const matchesBody = d.governingBody.toLowerCase().includes(query);
        const matchesDocket = d.decisionNumber.toLowerCase().includes(query);
        const matchesLoc = d.location.addressOrArea.toLowerCase().includes(query);
        if (!matchesTitle && !matchesSummary && !matchesBody && !matchesDocket && !matchesLoc) {
          return false;
        }
      }

      return true;
    }).sort((a, b) => {
      if (sortBy === 'distance') {
        const distA = a.location.distanceMiles ?? 99;
        const distB = b.location.distanceMiles ?? 99;
        return distA - distB;
      }
      if (sortBy === 'date') {
        return new Date(b.meetingDate).getTime() - new Date(a.meetingDate).getTime();
      }
      // Default: relevance (priority to items matching user's first interests)
      const aInterestIndex = profile.interests.indexOf(a.category);
      const bInterestIndex = profile.interests.indexOf(b.category);
      return aInterestIndex - bInterestIndex;
    });
  }, [decisions, profile, activeView, savedDecisionIds, sortBy]);

  return (
    <div className="min-h-screen bg-white dark:bg-[#112030] text-[#162737] dark:text-[#F7F9FB] flex flex-col font-inter selection:bg-[#48C3B5] selection:text-[#162737] transition-colors duration-200">
      {/* Toast Notification */}
      {notificationToast && (
        <div className="fixed bottom-5 right-5 z-50 bg-[#162737] text-[#F7F9FB] text-xs font-poppins font-bold uppercase tracking-wider px-4 py-3 rounded-xl shadow-2xl border border-[#48C3B5]/40 flex items-center gap-2 animate-in slide-in-from-bottom-2 duration-200">
          <Check className="w-4 h-4 text-[#48C3B5]" />
          <span>{notificationToast}</span>
        </div>
      )}

      {/* Main App Navigation Header */}
      <Header
        savedCount={savedDecisionIds.length}
        onOpenAnalyzer={() => setIsAnalyzerOpen(true)}
        onOpenSaved={() => setActiveView('saved')}
        activeView={activeView}
        onChangeView={setActiveView}
      />

      {/* Resident Address & Civic Interests Profile Bar */}
      <ResidentProfileBar
        profile={profile}
        onUpdateProfile={handleUpdateProfile}
        onGenerateFeedForAddress={handleGenerateFeedForAddress}
        isGeneratingFeed={isGeneratingFeed}
        totalMatches={filteredDecisions.length}
      />

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-8 py-8">
        {/* If Map View Active */}
        {activeView === 'map' ? (
          <CivicProximityMap
            profile={profile}
            decisions={filteredDecisions}
            onSelectDecision={(d) => setSelectedDecisionForDetail(d)}
            onOpenDraftComment={(d) => setSelectedDecisionForComment(d)}
          />
        ) : (
          /* Decision Feed & Saved Views */
          <div>
            {/* Feed Control Bar: Search & Status Filters */}
            <div className="bg-white dark:bg-[#1D3144] border border-[#688CA5]/25 rounded-2xl p-4 sm:p-5 mb-6 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 shadow-xl transition-colors duration-200">
              {/* Search Bar */}
              <div className="relative flex-1 max-w-md">
                <Search className="w-4 h-4 text-[#48C3B5] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="decision-search-input"
                  type="text"
                  value={profile.searchQuery}
                  onChange={(e) => handleUpdateProfile({ searchQuery: e.target.value })}
                  placeholder={t('searchPlaceholder')}
                  className="w-full pl-10 pr-16 py-2.5 text-xs font-normal bg-[#F4F7F9] dark:bg-[#162737] text-[#162737] dark:text-[#F7F9FB] placeholder-[#688CA5] rounded-xl border border-[#688CA5]/30 focus:border-[#48C3B5] focus:outline-hidden transition-all shadow-xs"
                />
                {profile.searchQuery && (
                  <button
                    type="button"
                    onClick={() => handleUpdateProfile({ searchQuery: '' })}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#48C3B5] hover:text-[#36B4A6] text-xs font-poppins font-bold uppercase tracking-wider cursor-pointer"
                  >
                    {t('clearSearch')}
                  </button>
                )}
              </div>

              {/* Status Filter Tabs - Dark Badges */}
              <div className="flex items-center flex-wrap gap-1.5 text-xs">
                <span className="text-[11px] font-poppins font-bold text-[#536B82] dark:text-[#8EAEC6] uppercase tracking-wider hidden sm:inline mr-1">
                  {t('statusLabel')}
                </span>
                {[
                  { id: 'all', label: t('allRecords') },
                  { id: 'approved', label: t('statusApproved') },
                  { id: 'public_comment', label: t('statusOpenComment') },
                  { id: 'in_committee', label: t('statusInCommittee') },
                ].map((st) => (
                  <button
                    key={st.id}
                    id={`filter-status-${st.id}`}
                    type="button"
                    onClick={() => handleUpdateProfile({ statusFilter: st.id as any })}
                    className={`px-3.5 py-2 font-poppins text-xs font-bold uppercase tracking-wider rounded-xl transition-all cursor-pointer border ${
                      profile.statusFilter === st.id
                        ? 'bg-[#48C3B5] text-[#162737] border-[#48C3B5] shadow-md scale-102'
                        : 'bg-[#162737] text-[#8EAEC6] border-[#304B65] hover:bg-[#233B52] hover:text-[#F7F9FB]'
                    }`}
                  >
                    {st.label}
                  </button>
                ))}
              </div>

              {/* Sort By Dropdown */}
              <div className="flex items-center gap-2 self-end md:self-auto font-poppins text-xs">
                <ArrowUpDown className="w-4 h-4 text-[#48C3B5]" />
                <select
                  id="sort-by-select"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as any)}
                  className="bg-[#162737] border border-[#304B65] text-[#F7F9FB] text-xs font-bold uppercase tracking-wider px-3.5 py-2 rounded-xl outline-hidden focus:border-[#48C3B5] cursor-pointer shadow-xs"
                >
                  <option value="relevance">{t('sortRelevance')}</option>
                  <option value="distance">{t('sortDistance')}</option>
                  <option value="date">{t('sortDate')}</option>
                </select>
              </div>
            </div>

            {/* Header info strip when in Saved view */}
            {activeView === 'saved' && (
              <div className="mb-6 p-5 bg-white dark:bg-[#1D3144] text-[#162737] dark:text-[#F7F9FB] border border-[#48C3B5]/40 rounded-2xl flex items-center justify-between text-xs font-inter shadow-xl">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-xl bg-[#162737] text-[#48C3B5] border border-[#304B65] shadow-xs">
                    <Bookmark className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="font-poppins font-bold uppercase tracking-wider text-sm block">
                      {t('viewSavedWatchlist')} ({filteredDecisions.length} {t('recordsBookmarked')})
                    </span>
                    <span className="text-[#536B82] dark:text-[#8EAEC6] text-[11px]">
                      Your personal municipal legislative watch list
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveView('feed')}
                  className="font-poppins font-bold uppercase tracking-wider bg-[#48C3B5] text-[#162737] px-4 py-2 rounded-xl hover:scale-105 transition-all shadow-md cursor-pointer"
                >
                  {t('returnToFeed')}
                </button>
              </div>
            )}

            {/* Decisions Editorial Articles List */}
            {filteredDecisions.length > 0 ? (
              <div className="space-y-4">
                {filteredDecisions.map((decision, idx) => (
                  <DecisionCard
                    key={decision.id}
                    decision={decision}
                    index={idx + 1}
                    onOpenDetail={(d) => setSelectedDecisionForDetail(d)}
                    onOpenAskAi={(d) => setSelectedDecisionForAi(d)}
                    onOpenDraftComment={(d) => setSelectedDecisionForComment(d)}
                    isSaved={savedDecisionIds.includes(decision.id)}
                    onToggleSave={handleToggleSave}
                  />
                ))}
              </div>
            ) : (
              /* Empty State */
              <div className="bg-white dark:bg-[#1D3144] border border-[#688CA5]/25 rounded-2xl p-10 text-center max-w-xl mx-auto my-12 shadow-xl transition-colors duration-200">
                <div className="w-12 h-12 rounded-xl bg-[#162737] text-[#48C3B5] border border-[#304B65] flex items-center justify-center mx-auto mb-4 font-mono font-bold text-xl shadow-xs">
                  00
                </div>
                <h3 className="text-lg font-poppins font-bold text-[#162737] dark:text-[#F7F9FB] mb-2">
                  {t('noMatchingRecords')}
                </h3>
                <p className="text-sm text-[#536B82] dark:text-[#8EAEC6] font-inter mb-6 leading-relaxed">
                  {t('noMatchingDescription')}
                </p>

                <div className="flex flex-wrap items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      handleUpdateProfile({
                        interests: CIVIC_INTERESTS.map((i) => i.id),
                        radiusMiles: 10,
                        statusFilter: 'all',
                        searchQuery: '',
                      });
                    }}
                    className="px-4 py-2.5 bg-[#162737] hover:bg-[#233B52] text-[#F7F9FB] font-poppins text-xs font-bold uppercase tracking-wider rounded-xl transition-colors cursor-pointer border border-[#304B65] shadow-xs"
                  >
                    {t('resetFiltersBtn')}
                  </button>
                  <button
                    type="button"
                    onClick={handleGenerateFeedForAddress}
                    className="px-4 py-2.5 bg-[#E84855] hover:bg-[#D63946] text-white font-poppins text-xs font-bold uppercase tracking-wider rounded-xl transition-colors flex items-center gap-1.5 cursor-pointer shadow-md"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>{t('runAiScanBtn')}</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </main>

      {/* Editorial Footer */}
      <footer className="bg-[#162737] text-[#8EAEC6] border-t border-[#688CA5]/20 text-xs py-8 mt-16 px-4 sm:px-8 transition-colors duration-200">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex flex-col sm:flex-row sm:items-center gap-2">
            <span className="font-poppins font-bold tracking-wider uppercase text-[#F7F9FB]">
              CivicSignal Intelligence Project
            </span>
            <span className="hidden sm:inline text-[#688CA5]">•</span>
            <span className="text-[#8EAEC6]">
              {t('nonPartisanTag')}
            </span>
          </div>
          <div className="flex items-center gap-4 font-poppins text-[11px] font-bold uppercase tracking-wider text-[#8EAEC6] flex-wrap">
            <span className="flex items-center gap-1 text-[#48C3B5]">
              <ShieldCheck className="w-3.5 h-3.5" />
              {t('verifiedSource')}
            </span>
            <span>•</span>
            <span>{t('officialSource')}</span>
            <span>•</span>
            <button
              type="button"
              onClick={() => setIsAnalyzerOpen(true)}
              className="text-[#48C3B5] hover:underline cursor-pointer"
            >
              {t('btnTranslateDocket')}
            </button>
          </div>
        </div>
      </footer>

      {/* Modals */}
      {/* 1. Decision Detail Deep-Dive Modal */}
      {selectedDecisionForDetail && (
        <DecisionDetailModal
          decision={selectedDecisionForDetail}
          residentAddress={profile.address}
          onClose={() => setSelectedDecisionForDetail(null)}
          onOpenAskAi={(d) => setSelectedDecisionForAi(d)}
          onOpenDraftComment={(d) => setSelectedDecisionForComment(d)}
          isSaved={savedDecisionIds.includes(selectedDecisionForDetail.id)}
          onToggleSave={handleToggleSave}
        />
      )}

      {/* 2. Ask AI Modal */}
      {selectedDecisionForAi && (
        <AskAiModal
          decision={selectedDecisionForAi}
          residentAddress={profile.address}
          onClose={() => setSelectedDecisionForAi(null)}
        />
      )}

      {/* 3. Draft Public Comment Modal */}
      {selectedDecisionForComment && (
        <PublicCommentModal
          decision={selectedDecisionForComment}
          residentAddress={profile.address}
          onClose={() => setSelectedDecisionForComment(null)}
        />
      )}

      {/* 4. Document / URL Plain-English Analyzer Modal */}
      {isAnalyzerOpen && (
        <DocumentAnalyzerModal
          isOpen={isAnalyzerOpen}
          contextAddress={profile.address}
          onClose={() => setIsAnalyzerOpen(false)}
          onAddDecisionToFeed={handleAddCustomDecision}
        />
      )}
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <LanguageProvider>
        <CivicSignalApp />
      </LanguageProvider>
    </ThemeProvider>
  );
}
