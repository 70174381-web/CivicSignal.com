import React, { useState, useMemo } from 'react';
import { 
  Search, 
  Sparkles, 
  Bookmark, 
  ArrowUpDown,
  Check,
  ShieldCheck,
  Layers,
  Compass
} from 'lucide-react';
import { CivicDecision, UserCivicProfile, CivicInterest } from './types';
import { INITIAL_DECISIONS, CIVIC_INTERESTS } from './data/mockDecisions';
import { Header } from './components/Header';
import { SideNavigationBar } from './components/SideNavigationBar';
import { HeroSection } from './components/HeroSection';
import { ProblemSection } from './components/ProblemSection';
import { HowItWorksSection } from './components/HowItWorksSection';
import { CategoriesSection } from './components/CategoriesSection';
import { LandingFooter } from './components/LandingFooter';
import { ResidentProfileBar } from './components/ResidentProfileBar';
import { DecisionCard } from './components/DecisionCard';
import { CivicProximityMap } from './components/CivicProximityMap';
import { DecisionDetailModal } from './components/DecisionDetailModal';
import { AskAiModal } from './components/AskAiModal';
import { PublicCommentModal } from './components/PublicCommentModal';
import { DocumentAnalyzerModal } from './components/DocumentAnalyzerModal';
import { ThemeProvider } from './theme/ThemeContext';

export default function App() {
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

  const handleToggleInterest = (interest: CivicInterest) => {
    const exists = profile.interests.includes(interest);
    const updated = exists 
      ? profile.interests.filter((i) => i !== interest)
      : [...profile.interests, interest];
    setProfile((prev) => ({ ...prev, interests: updated }));
  };

  const handleSelectAllInterests = () => {
    const all = CIVIC_INTERESTS.map((i) => i.id);
    setProfile((prev) => ({
      ...prev,
      interests: prev.interests.length === all.length ? [] : all,
    }));
  };

  const handleHeroAddressSubmit = (newAddress: string) => {
    setProfile((prev) => ({
      ...prev,
      address: newAddress,
      neighborhood: newAddress.split(',')[0] || newAddress,
    }));
    handleGenerateFeedForAddress();
    const feedElement = document.getElementById('live-feed');
    if (feedElement) {
      feedElement.scrollIntoView({ behavior: 'smooth' });
    }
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

  // Trigger instant local feed update + fast AI generation of local docket tailored to address & city
  const handleGenerateFeedForAddress = async () => {
    setIsGeneratingFeed(true);
    const cityName = profile.city || 'Municipal';
    const neighborhoodName = profile.neighborhood || profile.address || 'Central District';
    const prefix = cityName.substring(0, 3).toUpperCase();

    // Instant optimistic render so resident never waits with a blank screen
    const quickLocal = INITIAL_DECISIONS.map((d, index) => ({
      ...d,
      id: `local-${Date.now()}-${index}`,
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
    setDecisions(quickLocal);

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

      if (res.ok) {
        const data = await res.json();
        if (data.decisions && Array.isArray(data.decisions) && data.decisions.length > 0) {
          setDecisions(data.decisions);
          showToast(`Verified municipal dockets loaded for ${neighborhoodName}, ${cityName}`);
        }
      }
    } catch (err) {
      console.warn('Using instant local municipal feed:', err);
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
    <ThemeProvider>
      <div className="min-h-screen bg-[#f4f1ea] text-[#1c2430] flex flex-col font-inter selection:bg-[#2ba89c] selection:text-[#071522] transition-colors duration-200">
        {/* Toast Notification */}
        {notificationToast && (
          <div className="fixed bottom-5 right-5 z-50 bg-[#071522] text-[#f4f1ea] text-xs font-mono px-4 py-3 rounded-xl shadow-2xl border border-[#2ba89c]/50 flex items-center gap-2 animate-in slide-in-from-bottom-2 duration-200">
            <Check className="w-4 h-4 text-[#2ba89c]" />
            <span>{notificationToast}</span>
          </div>
        )}

        {/* 1. Main App Navigation Header (Sticky, Navy #0b1b2e background, blurred on scroll) */}
        <Header
          savedCount={savedDecisionIds.length}
          onOpenAnalyzer={() => setIsAnalyzerOpen(true)}
          onOpenSaved={() => setActiveView('saved')}
          activeView={activeView}
          onChangeView={setActiveView}
        />

        {/* Side Navigation Rail & Mobile Jump Navigator */}
        <SideNavigationBar />

        {/* 2. Hero Section (Navy #0b1b2e background) with 6s Document-to-Plain-English Metaphor */}
        <HeroSection
          currentAddress={profile.address}
          onAddressSubmit={handleHeroAddressSubmit}
        />

        {/* 3. Problem Section (Paper #f4f1ea background) */}
        <ProblemSection />

        {/* 4. How It Works Section (Paper #f4f1ea background) */}
        <HowItWorksSection />

        {/* 5. Categories Section (Paper #f4f1ea background) */}
        <CategoriesSection
          selectedInterests={profile.interests}
          onToggleInterest={handleToggleInterest}
          onSelectAll={handleSelectAllInterests}
        />

        {/* 6. Live Interactive Municipal Docket Feed & Radar Section (Paper background: #f4f1ea) */}
        <section id="live-feed" className="bg-[#f4f1ea] text-[#1c2430] py-16 px-4 sm:px-8 border-b border-[rgba(11,27,46,0.1)]">
          <div className="max-w-7xl mx-auto space-y-8">
            
            {/* Section Header */}
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[rgba(11,27,46,0.12)] pb-6">
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <span className="font-mono text-xs uppercase tracking-widest text-[#e8563c] font-semibold bg-[#e8563c]/10 px-2.5 py-1 rounded">
                    Live verified dockets
                  </span>
                  <span className="font-mono text-xs text-[#5c6b7f]">
                    • {filteredDecisions.length} matching decisions
                  </span>
                </div>
                <h2 className="font-fraunces text-2xl sm:text-3xl md:text-4xl font-medium text-[#1c2430]">
                  Explore decisions in your neighborhood
                </h2>
              </div>

              {/* Quick View Mode Switcher */}
              <div className="flex items-center gap-2 bg-[#e8e3d6] p-1.5 rounded-xl border border-[rgba(11,27,46,0.12)] self-start md:self-auto font-inter text-xs">
                <button
                  type="button"
                  onClick={() => setActiveView('feed')}
                  className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg cursor-pointer transition-all ${
                    activeView === 'feed'
                      ? 'bg-[#1c2430] text-[#f4f1ea] font-semibold shadow-xs'
                      : 'text-[#5c6b7f] hover:text-[#1c2430]'
                  }`}
                >
                  <Layers className="w-3.5 h-3.5" />
                  <span>Feed View</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveView('map')}
                  className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg cursor-pointer transition-all ${
                    activeView === 'map'
                      ? 'bg-[#1c2430] text-[#f4f1ea] font-semibold shadow-xs'
                      : 'text-[#5c6b7f] hover:text-[#1c2430]'
                  }`}
                >
                  <Compass className="w-3.5 h-3.5" />
                  <span>Proximity Radar</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveView('saved')}
                  className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg cursor-pointer transition-all ${
                    activeView === 'saved'
                      ? 'bg-[#1c2430] text-[#f4f1ea] font-semibold shadow-xs'
                      : 'text-[#5c6b7f] hover:text-[#1c2430]'
                  }`}
                >
                  <Bookmark className="w-3.5 h-3.5" />
                  <span>Watchlist ({savedDecisionIds.length})</span>
                </button>
              </div>
            </div>

            {/* Resident Address & Civic Interests Profile Bar */}
            <ResidentProfileBar
              profile={profile}
              onUpdateProfile={handleUpdateProfile}
              onGenerateFeedForAddress={handleGenerateFeedForAddress}
              isGeneratingFeed={isGeneratingFeed}
              totalMatches={filteredDecisions.length}
            />

            {/* Main Content Area */}
            {activeView === 'map' ? (
              <CivicProximityMap
                profile={profile}
                decisions={filteredDecisions}
                onSelectDecision={(d) => setSelectedDecisionForDetail(d)}
                onOpenDraftComment={(d) => setSelectedDecisionForComment(d)}
              />
            ) : (
              <div className="space-y-6">
                {/* Feed Control Bar: Search & Status Filters */}
                <div className="bg-[#e8e3d6] border border-[rgba(11,27,46,0.12)] rounded-xl p-4 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 shadow-xs">
                  {/* Search Bar */}
                  <div className="relative flex-1 max-w-md">
                    <Search className="w-4 h-4 text-[#5c6b7f] absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      id="decision-search-input"
                      type="text"
                      value={profile.searchQuery}
                      onChange={(e) => handleUpdateProfile({ searchQuery: e.target.value })}
                      placeholder="Search dockets by keyword, street, department..."
                      className="w-full pl-10 pr-16 py-2 bg-[#f4f1ea] text-xs text-[#1c2430] placeholder-[#5c6b7f] rounded-lg border border-[rgba(11,27,46,0.15)] focus:border-[#2ba89c] focus:outline-hidden transition-all"
                    />
                    {profile.searchQuery && (
                      <button
                        type="button"
                        onClick={() => handleUpdateProfile({ searchQuery: '' })}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-mono text-[#e8563c] hover:underline cursor-pointer"
                      >
                        Clear
                      </button>
                    )}
                  </div>

                  {/* Status Filter Badges */}
                  <div className="flex items-center flex-wrap gap-1.5 text-xs">
                    {[
                      { id: 'all', label: 'All Records' },
                      { id: 'approved', label: 'Adopted' },
                      { id: 'public_comment', label: 'Open for Public Comment' },
                      { id: 'in_committee', label: 'In Committee' },
                    ].map((st) => (
                      <button
                        key={st.id}
                        id={`filter-status-${st.id}`}
                        type="button"
                        onClick={() => handleUpdateProfile({ statusFilter: st.id as any })}
                        className={`px-3 py-1.5 font-mono text-xs rounded-md transition-all cursor-pointer border ${
                          profile.statusFilter === st.id
                            ? 'bg-[#1c2430] text-[#f4f1ea] border-[#1c2430] font-semibold'
                            : 'bg-[#f4f1ea] text-[#5c6b7f] border-[rgba(11,27,46,0.12)] hover:border-[#2ba89c]'
                        }`}
                      >
                        {st.label}
                      </button>
                    ))}
                  </div>

                  {/* Sort By Dropdown */}
                  <div className="flex items-center gap-2 self-end md:self-auto font-mono text-xs">
                    <ArrowUpDown className="w-3.5 h-3.5 text-[#5c6b7f]" />
                    <select
                      id="sort-by-select"
                      value={sortBy}
                      onChange={(e) => setSortBy(e.target.value as any)}
                      className="bg-[#f4f1ea] border border-[rgba(11,27,46,0.15)] text-[#1c2430] text-xs px-3 py-1.5 rounded-lg outline-hidden focus:border-[#2ba89c] cursor-pointer"
                    >
                      <option value="relevance">Sort: High Relevance</option>
                      <option value="distance">Sort: Nearest Distance</option>
                      <option value="date">Sort: Most Recent</option>
                    </select>
                  </div>
                </div>

                {/* Header info strip when in Saved view */}
                {activeView === 'saved' && (
                  <div className="p-4 bg-[#e8e3d6] text-[#1c2430] border border-[#2ba89c]/40 rounded-xl flex items-center justify-between text-xs font-inter">
                    <div className="flex items-center gap-3">
                      <div className="p-2 rounded-lg bg-[#1c2430] text-[#2ba89c]">
                        <Bookmark className="w-4 h-4" />
                      </div>
                      <div>
                        <span className="font-fraunces text-base font-medium block">
                          Saved Watchlist ({filteredDecisions.length} records bookmarked)
                        </span>
                        <span className="text-[#5c6b7f] text-xs font-mono">
                          Tracking updates and votes for your saved agenda items
                        </span>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setActiveView('feed')}
                      className="font-inter text-xs font-semibold bg-[#2ba89c] text-[#071522] px-3.5 py-1.5 rounded-lg hover:bg-[#34b7ab] transition-colors cursor-pointer"
                    >
                      Return to feed
                    </button>
                  </div>
                )}

                {/* Decisions Feed Cards */}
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
                  <div className="bg-[#e8e3d6] border border-[rgba(11,27,46,0.12)] rounded-xl p-10 text-center max-w-xl mx-auto my-8 space-y-4">
                    <div className="w-10 h-10 rounded-lg bg-[#1c2430] text-[#2ba89c] flex items-center justify-center mx-auto font-mono text-sm font-bold">
                      00
                    </div>
                    <h3 className="font-fraunces text-xl text-[#1c2430]">
                      No matching civic records found
                    </h3>
                    <p className="text-xs font-inter text-[#5c6b7f] max-w-md mx-auto">
                      Try expanding your radius, selecting more interest topics, or clearing your search term.
                    </p>
                    <div className="pt-2 flex items-center justify-center gap-3">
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
                        className="px-4 py-2 bg-[#1c2430] text-[#f4f1ea] font-inter text-xs font-medium rounded-lg hover:bg-[#2c384a] transition-colors cursor-pointer"
                      >
                        Reset filters
                      </button>
                      <button
                        type="button"
                        onClick={handleGenerateFeedForAddress}
                        className="px-4 py-2 bg-[#e8563c] text-[#071522] font-inter text-xs font-semibold rounded-lg hover:bg-[#f0664b] transition-colors cursor-pointer"
                      >
                        Run AI docket scan
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </section>

        {/* 7. Footer / CTA Section (Navy deep #071522 background) */}
        <LandingFooter
          onOpenAnalyzer={() => setIsAnalyzerOpen(true)}
        />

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
    </ThemeProvider>
  );
}
