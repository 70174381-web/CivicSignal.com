import React, { useState, useMemo, useEffect, useCallback } from 'react';
import { 
  Search, 
  Sparkles, 
  Bookmark, 
  ArrowUpDown,
  Check,
  ShieldCheck,
  Layers,
  Compass,
  Plus,
  Radio,
  FileText,
  Navigation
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
import { AddCustomDocketModal } from './components/AddCustomDocketModal';
import { LocationPermissionPrompt } from './components/LocationPermissionPrompt';
import { DocketSkeletonFeed } from './components/DocketSkeletonFeed';
import { UncoveredLocationBanner } from './components/UncoveredLocationBanner';
import { ThemeProvider } from './theme/ThemeContext';
import { 
  getStoredLocation, 
  getGeolocationPermissionState, 
  requestBrowserGeolocation,
  LocationDetectionResponse 
} from './utils/geolocation';
import { 
  registerDetectedLocation, 
  isCityDirectlyCovered,
  findCityById,
  findCountryByCode 
} from './data/locationData';
import { 
  trackPageView, 
  trackDecisionBookmark, 
  trackLocationChange, 
  trackTopicFilter,
  trackSearchQuery,
  trackEvent
} from './utils/analytics';

export default function App() {
  // Resident Profile State
  const [profile, setProfile] = useState<UserCivicProfile>(() => {
    const cached = getStoredLocation();
    if (cached) {
      const reg = registerDetectedLocation({
        cityName: cached.city,
        countryCode: cached.countryCode,
        countryName: cached.country,
        stateOrRegion: cached.state,
        neighborhood: cached.neighborhood,
        street: cached.street,
      });
      return {
        country: cached.country,
        countryCode: cached.countryCode,
        cityId: reg.city.id,
        address: cached.formattedAddress || `${cached.street}, ${cached.city}`,
        neighborhood: cached.neighborhood || 'Central District',
        city: cached.city,
        state: cached.state,
        interests: ['housing_zoning', 'transit_streets', 'budget_taxes', 'parks_environment', 'schools_youth'],
        radiusMiles: 1.0,
        statusFilter: 'all',
        searchQuery: '',
        isAutoDetected: true,
        locationSource: cached.source,
      };
    }
    return {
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
    };
  });

  // Decision Records State
  const [decisions, setDecisions] = useState<CivicDecision[]>(INITIAL_DECISIONS);
  const [savedDecisionIds, setSavedDecisionIds] = useState<string[]>([]);
  const [activeView, setActiveView] = useState<'feed' | 'map' | 'saved'>('feed');
  const [sortBy, setSortBy] = useState<'relevance' | 'distance' | 'date'>('relevance');

  // Location Detection & Prompt State
  const [showLocationPrompt, setShowLocationPrompt] = useState(false);
  const [isDetectingLocation, setIsDetectingLocation] = useState(false);
  const [locationOutcomeNote, setLocationOutcomeNote] = useState<string | null>(null);

  // AI Loading & Modal States
  const [isGeneratingFeed, setIsGeneratingFeed] = useState(false);
  const [selectedDecisionForDetail, setSelectedDecisionForDetail] = useState<CivicDecision | null>(null);
  const [selectedDecisionForAi, setSelectedDecisionForAi] = useState<CivicDecision | null>(null);
  const [selectedDecisionForComment, setSelectedDecisionForComment] = useState<CivicDecision | null>(null);
  const [isAnalyzerOpen, setIsAnalyzerOpen] = useState(false);
  const [isAddDocketOpen, setIsAddDocketOpen] = useState(false);
  const [notificationToast, setNotificationToast] = useState<string | null>(null);

  // Check if current jurisdiction is pre-indexed or uncovered
  const isCoveredJurisdiction = useMemo(() => {
    return isCityDirectlyCovered(profile.city, profile.countryCode);
  }, [profile.city, profile.countryCode]);

  // Track page views on view change
  useEffect(() => {
    trackPageView(`/${activeView}`, `CivicSignal - ${activeView.toUpperCase()} View`);
  }, [activeView]);

  const showToast = (msg: string) => {
    setNotificationToast(msg);
    setTimeout(() => setNotificationToast(null), 3500);
  };

  /**
   * Apply resolved location to profile, dropdowns, and automatically trigger docket generation
   */
  const applyDetectedLocation = useCallback((loc: LocationDetectionResponse['location'], autoTrigger = true) => {
    if (!loc) return;

    const registered = registerDetectedLocation({
      countryCode: loc.countryCode,
      countryName: loc.country,
      cityName: loc.city,
      stateOrRegion: loc.state,
      neighborhood: loc.neighborhood,
      street: loc.street,
    });

    const neighborhood = loc.neighborhood || 'Central District';
    const address = loc.formattedAddress || `${loc.street || neighborhood}, ${loc.city}, ${loc.state}`;

    setProfile((prev) => ({
      ...prev,
      country: loc.country,
      countryCode: loc.countryCode,
      cityId: registered.city.id,
      city: loc.city,
      state: loc.state,
      neighborhood,
      address,
      latitude: loc.latitude,
      longitude: loc.longitude,
      accuracyMeters: loc.accuracyMeters,
      isAutoDetected: true,
      locationSource: loc.source,
      detectedAt: loc.timestamp,
    }));

    trackLocationChange(loc.city, neighborhood, address);
    showToast(`Detected location: ${neighborhood}, ${loc.city}`);

    if (autoTrigger) {
      setTimeout(() => {
        triggerFeedGenerationForLocation(address, neighborhood, loc.city, loc.state, loc.country);
      }, 50);
    }
  }, []);

  /**
   * Initial page load location detection & permission evaluation
   */
  useEffect(() => {
    let isMounted = true;

    async function evaluateInitialLocation() {
      const cached = getStoredLocation();
      if (cached) {
        // Location already resolved and cached
        return;
      }

      const permState = await getGeolocationPermissionState();

      if (permState === 'granted') {
        // Browser previously granted permission, auto-detect immediately
        if (isMounted) setIsDetectingLocation(true);
        const res = await requestBrowserGeolocation();
        if (isMounted) {
          setIsDetectingLocation(false);
          if (res.outcome === 'granted' && res.location) {
            applyDetectedLocation(res.location, true);
          }
        }
      } else if (permState === 'prompt') {
        // Display polite prompt explaining why location is requested
        const hasDismissed = localStorage.getItem('civicsignal_loc_pref') === 'skipped';
        if (!hasDismissed && isMounted) {
          setShowLocationPrompt(true);
        }
      }
    }

    evaluateInitialLocation();

    return () => {
      isMounted = false;
    };
  }, [applyDetectedLocation]);

  /**
   * Handle user interaction with Location Permission Prompt
   */
  const handleLocationPromptResponse = (res: LocationDetectionResponse) => {
    setShowLocationPrompt(false);
    if (res.outcome === 'granted' && res.location) {
      applyDetectedLocation(res.location, true);
      setLocationOutcomeNote(null);
    } else if (res.outcome === 'denied') {
      setLocationOutcomeNote('Location access was denied. Enter your address or select a city below.');
      showToast('Location access declined — manual entry is active.');
    } else {
      setLocationOutcomeNote('Location unavailable. Enter your address or select a city below.');
    }
  };

  const handleUpdateProfile = (updated: Partial<UserCivicProfile>) => {
    setProfile((prev) => {
      const next = { ...prev, ...updated };
      if (updated.city || updated.neighborhood || updated.address) {
        trackLocationChange(next.city, next.neighborhood, next.address);
      }
      if (updated.searchQuery !== undefined && updated.searchQuery.trim().length > 2) {
        trackSearchQuery(updated.searchQuery, decisions.length);
      }
      return next;
    });
  };

  const handleToggleInterest = (interest: CivicInterest) => {
    const exists = profile.interests.includes(interest);
    const updated = exists 
      ? profile.interests.filter((i) => i !== interest)
      : [...profile.interests, interest];
    trackTopicFilter(interest, !exists);
    setProfile((prev) => ({ ...prev, interests: updated }));
  };

  const handleSelectAllInterests = () => {
    const all = CIVIC_INTERESTS.map((i) => i.id);
    const willSelectAll = profile.interests.length !== all.length;
    trackEvent('toggle_all_topics', { select_all: willSelectAll });
    setProfile((prev) => ({
      ...prev,
      interests: willSelectAll ? all : [],
    }));
  };

  const handleHeroAddressSubmit = (newAddress: string) => {
    trackLocationChange(profile.city, newAddress, newAddress);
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
    const target = decisions.find((d) => d.id === decisionId);
    const isCurrentlySaved = savedDecisionIds.includes(decisionId);
    trackDecisionBookmark(decisionId, target?.title || 'Civic Decision', !isCurrentlySaved);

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
    trackEvent('custom_decision_added', {
      decision_id: newDecision.id,
      decision_number: newDecision.decisionNumber,
      category: newDecision.category,
    });
    setDecisions((prev) => [newDecision, ...prev]);
    showToast(`Added Docket #${newDecision.decisionNumber} to live feed`);
  };

  /**
   * Core generator helper that accepts explicit location arguments
   */
  const triggerFeedGenerationForLocation = async (
    targetAddress: string,
    targetNeighborhood: string,
    targetCity: string,
    targetState: string,
    targetCountry?: string
  ) => {
    setIsGeneratingFeed(true);
    const cityName = targetCity || 'Municipal';
    const neighborhoodName = targetNeighborhood || targetAddress || 'Central District';
    const prefix = cityName.substring(0, 3).toUpperCase();

    // Instant optimistic render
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
        state: targetState || 'Local Region',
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
          address: targetAddress,
          neighborhood: neighborhoodName,
          city: cityName,
          state: targetState,
          country: targetCountry,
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
      console.warn('Using local municipal docket fallback:', err);
    } finally {
      setIsGeneratingFeed(false);
    }
  };

  // Trigger instant local feed update from current profile state
  const handleGenerateFeedForAddress = () => {
    triggerFeedGenerationForLocation(
      profile.address,
      profile.neighborhood,
      profile.city,
      profile.state,
      profile.country
    );
  };

  const handleSelectSampleCity = (cityId: string, cityName: string, countryCode: string) => {
    const city = findCityById(cityId);
    const country = findCountryByCode(countryCode);
    if (city) {
      const defaultNeighborhood = city.defaultArea || city.popularAreas[0] || 'Central District';
      const defaultAddress = city.defaultStreet || `${defaultNeighborhood}, ${city.name}`;
      
      setProfile((prev) => ({
        ...prev,
        country: country?.name || prev.country,
        countryCode: city.countryCode,
        cityId: city.id,
        city: city.name,
        state: city.stateOrRegion,
        neighborhood: defaultNeighborhood,
        address: defaultAddress,
      }));

      triggerFeedGenerationForLocation(
        defaultAddress,
        defaultNeighborhood,
        city.name,
        city.stateOrRegion,
        country?.name
      );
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
      // Default: relevance
      const aInterestIndex = profile.interests.indexOf(a.category);
      const bInterestIndex = profile.interests.indexOf(b.category);
      return aInterestIndex - bInterestIndex;
    });
  }, [decisions, profile, activeView, savedDecisionIds, sortBy]);

  const cityCodePrefix = (profile.city || 'MUNI').slice(0, 3).toUpperCase();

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

        {/* Location Permission Prompt Toast / Banner */}
        {showLocationPrompt && (
          <LocationPermissionPrompt
            onLocationDetected={handleLocationPromptResponse}
            onDismiss={() => setShowLocationPrompt(false)}
          />
        )}

        {/* 1. Main App Navigation Header */}
        <Header
          savedCount={savedDecisionIds.length}
          onOpenAnalyzer={() => setIsAnalyzerOpen(true)}
          onOpenSaved={() => setActiveView('saved')}
          activeView={activeView}
          onChangeView={setActiveView}
        />

        {/* Side Navigation Rail */}
        <SideNavigationBar />

        {/* 2. Hero Section */}
        <HeroSection
          currentAddress={profile.address}
          onAddressSubmit={handleHeroAddressSubmit}
        />

        {/* 3. Problem Section */}
        <ProblemSection />

        {/* 4. How It Works Section */}
        <HowItWorksSection />

        {/* 5. Categories Section */}
        <CategoriesSection
          selectedInterests={profile.interests}
          onToggleInterest={handleToggleInterest}
          onSelectAll={handleSelectAllInterests}
        />

        {/* 6. Live Interactive Municipal Docket Feed & Radar Section */}
        <section id="live-feed" className="bg-[#f4f1ea] text-[#1c2430] py-16 px-4 sm:px-8 border-b border-[rgba(11,27,46,0.1)]">
          <div className="max-w-7xl mx-auto space-y-8">
            
            {/* Section Header: Reframed as "Your Docket" */}
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[rgba(11,27,46,0.12)] pb-6">
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <span className="font-mono text-xs uppercase tracking-widest text-[#e8563c] font-semibold bg-[#e8563c]/10 px-2.5 py-1 rounded flex items-center gap-1.5">
                    <Radio className="w-3 h-3 animate-pulse" />
                    <span>Your Docket • {cityCodePrefix}-2026</span>
                  </span>
                  <span className="font-mono text-xs text-[#5c6b7f]">
                    • {filteredDecisions.length} active agenda items
                  </span>
                  {profile.isAutoDetected && (
                    <span className="font-mono text-[10px] text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
                      Auto-Resolved
                    </span>
                  )}
                </div>
                <h2 className="font-fraunces text-2xl sm:text-3xl md:text-4xl font-medium text-[#1c2430]">
                  Your Municipal Docket
                </h2>
                <p className="text-xs sm:text-sm font-inter text-[#5c6b7f] mt-1">
                  Active municipal ordinances, public hearings, and zoning items impacting <strong className="text-[#1c2430]">{profile.neighborhood || 'your area'}</strong>, {profile.city}.
                </p>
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
                  <span>Docket View</span>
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

            {/* Location Fallback Guidance Note if Denied or Unavailable */}
            {locationOutcomeNote && (
              <div className="p-3 bg-amber-500/10 border border-amber-500/30 rounded-xl text-xs font-mono text-amber-700 dark:text-amber-300 flex items-center justify-between">
                <span>{locationOutcomeNote}</span>
                <button
                  type="button"
                  onClick={() => setLocationOutcomeNote(null)}
                  className="text-xs hover:underline cursor-pointer ml-2"
                >
                  Dismiss
                </button>
              </div>
            )}

            {/* Resident Address & Civic Interests Profile Bar (Fully Editable) */}
            <ResidentProfileBar
              profile={profile}
              onUpdateProfile={handleUpdateProfile}
              onGenerateFeedForAddress={handleGenerateFeedForAddress}
              isGeneratingFeed={isGeneratingFeed}
              totalMatches={filteredDecisions.length}
            />

            {/* Uncovered Location Notice with Waitlist Email Capture */}
            {!isCoveredJurisdiction && (
              <UncoveredLocationBanner
                detectedCity={profile.city}
                detectedCountry={profile.country}
                onSelectSampleCity={handleSelectSampleCity}
              />
            )}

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
                      { id: 'public_comment', label: 'Open for Comment' },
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

                  {/* Sort By & Add Custom Docket */}
                  <div className="flex items-center gap-2 self-end md:self-auto font-mono text-xs">
                    <button
                      type="button"
                      id="add-custom-docket-btn"
                      onClick={() => setIsAddDocketOpen(true)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#2ba89c]/15 hover:bg-[#2ba89c]/25 border border-[#2ba89c]/40 text-[#1c2430] dark:text-[#f4f1ea] rounded-lg transition-colors cursor-pointer"
                      title="Add or draft a community proposal or municipal notice"
                    >
                      <Plus className="w-3.5 h-3.5 text-[#2ba89c]" />
                      <span className="font-sans font-semibold">Post Proposal</span>
                    </button>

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
                      Return to docket
                    </button>
                  </div>
                )}

                {/* Loading State: Lightweight Skeleton Docket Cards */}
                {isGeneratingFeed || isDetectingLocation ? (
                  <DocketSkeletonFeed
                    count={3}
                    locationLabel={profile.neighborhood || profile.city}
                  />
                ) : filteredDecisions.length > 0 ? (
                  /* Decisions Feed Cards */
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

        {/* 7. Footer / CTA Section */}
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

        {/* 5. Add Custom Docket / Initiative Modal */}
        {isAddDocketOpen && (
          <AddCustomDocketModal
            isOpen={isAddDocketOpen}
            profile={profile}
            onClose={() => setIsAddDocketOpen(false)}
            onAddDocket={handleAddCustomDecision}
          />
        )}
      </div>
    </ThemeProvider>
  );
}
