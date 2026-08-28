import React, { useState, useEffect, useCallback } from 'react';
import { 
  MapPin, 
  Globe2,
  Navigation,
  ChevronDown,
  Sparkles,
  Tag,
  Radio,
  CheckCircle2,
  RefreshCw,
  FilePlus2
} from 'lucide-react';
import { CivicInterest, UserCivicProfile } from '../types';
import { CIVIC_INTERESTS } from '../data/mockDecisions';
import { 
  COUNTRIES_AND_CITIES, 
  findCityById, 
  findCountryByCode, 
  registerDetectedLocation,
  loadCustomCitiesFromStorage 
} from '../data/locationData';
import { detectRealTimeDeviceLocation } from '../utils/geolocation';

interface ResidentProfileBarProps {
  profile: UserCivicProfile;
  onUpdateProfile: (updated: Partial<UserCivicProfile>) => void;
  onGenerateFeedForAddress: () => void;
  isGeneratingFeed: boolean;
  totalMatches: number;
}

export const ResidentProfileBar: React.FC<ResidentProfileBarProps> = ({
  profile,
  onUpdateProfile,
  onGenerateFeedForAddress,
  isGeneratingFeed,
  totalMatches,
}) => {
  // Load any previously persisted custom cities on component mount
  useEffect(() => {
    loadCustomCitiesFromStorage();
  }, []);

  // Country & City Selection State
  const [selectedCountryCode, setSelectedCountryCode] = useState<string>(
    profile.countryCode || 'US'
  );
  const [selectedCityId, setSelectedCityId] = useState<string>(
    profile.cityId || 'us-sf'
  );
  
  // Custom Inputs
  const [customAreaInput, setCustomAreaInput] = useState<string>(
    profile.neighborhood || profile.address || 'Civic Center / Mid-Market'
  );
  const [customStreetInput, setCustomStreetInput] = useState<string>(
    profile.address || '1240 Market Street'
  );
  const [isCustomMode, setIsCustomMode] = useState<boolean>(
    Boolean(selectedCityId === 'custom-city')
  );
  const [customCityName, setCustomCityName] = useState<string>(profile.city || '');
  const [customCountryName, setCustomCountryName] = useState<string>(profile.country || '');
  const [customStateName, setCustomStateName] = useState<string>(profile.state || '');

  // Geolocation state
  const [isDetectingLocation, setIsDetectingLocation] = useState<boolean>(false);
  const [locationStatusMessage, setLocationStatusMessage] = useState<string | null>(null);

  // Sync state with profile updates
  useEffect(() => {
    if (profile.countryCode && profile.countryCode !== selectedCountryCode) {
      setSelectedCountryCode(profile.countryCode);
    }
    if (profile.cityId && profile.cityId !== selectedCityId) {
      setSelectedCityId(profile.cityId);
    }
    if (profile.neighborhood) {
      setCustomAreaInput(profile.neighborhood);
    }
    if (profile.address) {
      setCustomStreetInput(profile.address);
    }
    if (profile.city) {
      setCustomCityName(profile.city);
    }
  }, [profile.countryCode, profile.cityId, profile.neighborhood, profile.address, profile.city]);

  const activeCountry = findCountryByCode(selectedCountryCode) || COUNTRIES_AND_CITIES[0];
  const activeCity = findCityById(selectedCityId) || (activeCountry.cities.length > 0 ? activeCountry.cities[0] : {
    id: 'fallback-city',
    name: profile.city || 'Local City',
    stateOrRegion: profile.state || '',
    countryCode: activeCountry.code,
    popularAreas: [profile.neighborhood || 'Central District'],
    defaultArea: profile.neighborhood || 'Central District',
    defaultStreet: profile.address || '1240 Market Street',
    portalName: 'Municipal Records Portal',
    portalUrl: 'https://municode.com',
    governingBody: 'City Council',
    domain: 'municode.com',
    prefix: 'MUN-2026',
  });

  const handleCountryChange = (countryCode: string) => {
    setSelectedCountryCode(countryCode);
    const country = findCountryByCode(countryCode);
    if (!country) return;

    setIsCustomMode(false);
    const firstCity = country.cities[0];
    if (firstCity) {
      setSelectedCityId(firstCity.id);
      setCustomAreaInput(firstCity.defaultArea);
      setCustomStreetInput(firstCity.defaultStreet);
      onUpdateProfile({
        country: country.name,
        countryCode: country.code,
        cityId: firstCity.id,
        city: firstCity.name,
        state: firstCity.stateOrRegion,
        neighborhood: firstCity.defaultArea,
        address: firstCity.defaultStreet,
        isAutoDetected: false,
      });
    }
  };

  const handleCityChange = (cityId: string) => {
    if (cityId === 'custom-city-prompt') {
      setIsCustomMode(true);
      setSelectedCityId('custom-city');
      return;
    }

    setSelectedCityId(cityId);
    setIsCustomMode(false);
    const city = findCityById(cityId);
    if (city) {
      const country = findCountryByCode(city.countryCode);
      setCustomAreaInput(city.defaultArea);
      setCustomStreetInput(city.defaultStreet);
      onUpdateProfile({
        country: country?.name || profile.country || 'United States',
        countryCode: city.countryCode,
        cityId: city.id,
        city: city.name,
        state: city.stateOrRegion,
        neighborhood: city.defaultArea,
        address: city.defaultStreet,
        isAutoDetected: false,
      });
    }
  };

  const handleSelectPopularArea = (area: string) => {
    setCustomAreaInput(area);
    const fullAddress = `${area}, ${profile.city || activeCity.name}`;
    setCustomStreetInput(fullAddress);
    onUpdateProfile({
      neighborhood: area,
      address: fullAddress,
    });
  };

  const handleApplyLocation = (e?: React.FormEvent) => {
    if (e) e.preventDefault();

    if (isCustomMode) {
      const updatedCountry = customCountryName.trim() || activeCountry.name;
      const updatedCity = customCityName.trim() || 'Custom City';
      const updatedState = customStateName.trim() || 'Custom Region';
      const updatedNeighborhood = customAreaInput.trim() || 'Custom Area';
      const updatedAddress = customStreetInput.trim() || `${updatedNeighborhood}, ${updatedCity}`;

      // Automatically register into the dropdown list so it's selectable
      const registered = registerDetectedLocation({
        countryCode: activeCountry.code,
        countryName: updatedCountry,
        cityName: updatedCity,
        stateOrRegion: updatedState,
        neighborhood: updatedNeighborhood,
        street: updatedAddress,
      });

      setSelectedCountryCode(registered.country.code);
      setSelectedCityId(registered.city.id);
      setIsCustomMode(false);

      onUpdateProfile({
        country: updatedCountry,
        countryCode: registered.country.code,
        cityId: registered.city.id,
        city: updatedCity,
        state: updatedState,
        neighborhood: updatedNeighborhood,
        address: updatedAddress,
        isAutoDetected: false,
      });
    } else {
      const currentCity = findCityById(selectedCityId) || activeCity;
      const currentCountry = findCountryByCode(selectedCountryCode) || activeCountry;
      const updatedNeighborhood = customAreaInput.trim() || currentCity.defaultArea;
      const updatedAddress = customStreetInput.trim() || `${updatedNeighborhood}, ${currentCity.name}`;

      onUpdateProfile({
        country: currentCountry.name,
        countryCode: currentCountry.code,
        cityId: currentCity.id,
        city: currentCity.name,
        state: currentCity.stateOrRegion,
        neighborhood: updatedNeighborhood,
        address: updatedAddress,
      });
    }

    setTimeout(() => {
      onGenerateFeedForAddress();
    }, 50);
  };

  /**
   * Real-Time Automatic Device Geolocation Engine
   * Detects real device coordinates, reverse geocodes to real-world municipal location,
   * registers the city into dropdowns, auto-fills all location columns, and fetches community dockets.
   */
  const handleDetectLiveLocation = useCallback(async (autoTriggerFeed = true) => {
    setIsDetectingLocation(true);
    setLocationStatusMessage('Locating device in real time via GPS & cellular radar...');

    try {
      const loc = await detectRealTimeDeviceLocation();

      // Automatically register the detected city into the country & city dropdowns
      const registered = registerDetectedLocation({
        countryCode: loc.countryCode,
        countryName: loc.country,
        cityName: loc.city,
        stateOrRegion: loc.state,
        neighborhood: loc.neighborhood,
        street: loc.street,
      });

      // Automatically select in the dropdowns
      setSelectedCountryCode(registered.country.code);
      setSelectedCityId(registered.city.id);
      setIsCustomMode(false);

      // Automatically fill the location text columns
      const detectedNeighborhood = loc.neighborhood || loc.street || 'Central District';
      const detectedAddress = loc.formattedAddress || `${loc.street}, ${loc.city}, ${loc.state}`;
      setCustomAreaInput(detectedNeighborhood);
      setCustomStreetInput(detectedAddress);
      setCustomCityName(loc.city);
      setCustomStateName(loc.state);
      setCustomCountryName(loc.country);

      // Update active profile
      onUpdateProfile({
        country: loc.country,
        countryCode: loc.countryCode,
        cityId: registered.city.id,
        city: loc.city,
        state: loc.state,
        neighborhood: detectedNeighborhood,
        address: detectedAddress,
        latitude: loc.latitude,
        longitude: loc.longitude,
        accuracyMeters: loc.accuracyMeters,
        isAutoDetected: true,
        locationSource: loc.source,
        detectedAt: loc.timestamp,
      });

      setLocationStatusMessage(
        `Auto-detected: ${detectedNeighborhood}, ${loc.city} (${loc.source === 'gps' ? 'Live GPS' : 'Network IP'} ±${loc.accuracyMeters || 15}m)`
      );

      // Auto-fetch community documents and municipal dockets for this detected location
      if (autoTriggerFeed) {
        setTimeout(() => {
          onGenerateFeedForAddress();
        }, 100);
      }
    } catch (err) {
      console.warn('Real-time location detection encountered error:', err);
      setLocationStatusMessage('Location detection fallback active');
    } finally {
      setIsDetectingLocation(false);
      setTimeout(() => {
        setLocationStatusMessage(null);
      }, 5000);
    }
  }, [onUpdateProfile, onGenerateFeedForAddress]);

  // Auto-detect device location on initial load if not already detected
  useEffect(() => {
    if (!profile.isAutoDetected && !profile.latitude) {
      handleDetectLiveLocation(true);
    }
  }, []); // Run once on mount

  const toggleInterest = (interestId: CivicInterest) => {
    const current = profile.interests;
    if (current.includes(interestId)) {
      if (current.length === 1) return;
      onUpdateProfile({ interests: current.filter((id) => id !== interestId) });
    } else {
      onUpdateProfile({ interests: [...current, interestId] });
    }
  };

  const selectAllInterests = () => {
    onUpdateProfile({ interests: CIVIC_INTERESTS.map((i) => i.id) });
  };

  return (
    <section
      id="resident-profile-bar"
      className="py-6 px-4 sm:px-8 border-b border-[var(--line-light)] dark:border-[var(--line-dark)] bg-transparent transition-colors"
    >
      <div className="max-w-7xl mx-auto">
        <div className="bg-[#e8e3d6]/60 dark:bg-[#071522] p-5 sm:p-7 rounded-lg border border-[var(--line-light)] dark:border-[var(--line-dark)] shadow-xs transition-colors">
          
          {/* Header Bar & Real-Time GPS Status */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 mb-5 border-b border-[var(--line-light)] dark:border-[var(--line-dark)]">
            <div className="flex items-center gap-3">
              <span className="w-8 h-8 rounded bg-[#e8563c] text-[#071522] flex items-center justify-center font-bold relative">
                <Globe2 className="w-4 h-4" />
                {profile.isAutoDetected && (
                  <span className="absolute -top-1 -right-1 flex h-3 w-3">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500"></span>
                  </span>
                )}
              </span>
              <div>
                <div className="flex items-center gap-2">
                  <p className="font-mono text-xs uppercase tracking-wider text-[#b8432f] dark:text-[#2ba89c]">
                    Real-Time Municipal Radar
                  </p>
                  {profile.isAutoDetected && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-600 dark:text-emerald-400 font-mono text-[10px]">
                      <Radio className="w-2.5 h-2.5 animate-pulse" />
                      Live Device GPS
                    </span>
                  )}
                </div>
                <h3 className="font-fraunces text-lg text-[#1c2430] dark:text-[#f4f1ea] font-medium">
                  {profile.city || activeCity.name}, {profile.state || activeCountry.name}
                </h3>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {locationStatusMessage && (
                <div className="text-xs font-mono text-[#2ba89c] bg-[#2ba89c]/10 px-2.5 py-1 rounded border border-[#2ba89c]/30 flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>{locationStatusMessage}</span>
                </div>
              )}

              <div className="flex items-center gap-2 text-xs font-mono bg-[#f4f1ea] dark:bg-[#0b1b2e] px-3.5 py-1.5 rounded border border-[var(--line-light)] dark:border-[var(--line-dark)] text-[#5c6b7f] dark:text-[#8b97a8]">
                <span>Area:</span>
                <span className="text-[#1c2430] dark:text-[#f4f1ea] font-semibold">
                  {profile.neighborhood || 'Central District'}
                </span>
                <span>•</span>
                <span className="text-[#2ba89c] font-semibold">{totalMatches} dockets found</span>
              </div>
            </div>
          </div>

          {/* Location Controls: Country, City, Neighborhood, Address */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3.5 items-end">
            
            {/* Country */}
            <div className="md:col-span-3">
              <label 
                htmlFor="country-select"
                className="block font-mono text-[11px] uppercase tracking-wider text-[#5c6b7f] dark:text-[#8b97a8] mb-1.5"
              >
                Country / Jurisdiction
              </label>
              <div className="relative">
                <select
                  id="country-select"
                  value={selectedCountryCode}
                  onChange={(e) => handleCountryChange(e.target.value)}
                  className="w-full pl-3 pr-8 py-2.5 bg-[#f4f1ea] dark:bg-[#0b1b2e] text-[#1c2430] dark:text-[#f4f1ea] font-inter text-xs font-medium rounded border border-[var(--line-light)] dark:border-[var(--line-dark)] focus:border-[#2ba89c] outline-hidden cursor-pointer appearance-none"
                >
                  {COUNTRIES_AND_CITIES.map((country) => (
                    <option key={country.code} value={country.code} className="bg-[#f4f1ea] dark:bg-[#0b1b2e] text-[#1c2430] dark:text-[#f4f1ea]">
                      {country.flag} {country.name}
                    </option>
                  ))}
                </select>
                <div className="absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none text-[#8b97a8]">
                  <ChevronDown className="w-4 h-4" />
                </div>
              </div>
            </div>

            {/* City */}
            <div className="md:col-span-3">
              <label 
                htmlFor="city-select"
                className="block font-mono text-[11px] uppercase tracking-wider text-[#5c6b7f] dark:text-[#8b97a8] mb-1.5"
              >
                Municipality / City
              </label>
              <div className="relative">
                <select
                  id="city-select"
                  value={selectedCityId}
                  onChange={(e) => handleCityChange(e.target.value)}
                  className="w-full pl-3 pr-8 py-2.5 bg-[#f4f1ea] dark:bg-[#0b1b2e] text-[#1c2430] dark:text-[#f4f1ea] font-inter text-xs font-medium rounded border border-[var(--line-light)] dark:border-[var(--line-dark)] focus:border-[#2ba89c] outline-hidden cursor-pointer appearance-none"
                >
                  {activeCountry.cities.map((city) => (
                    <option key={city.id} value={city.id} className="bg-[#f4f1ea] dark:bg-[#0b1b2e] text-[#1c2430] dark:text-[#f4f1ea]">
                      {city.id.startsWith('geo-') ? '📍 ' : ''}{city.name} {city.stateOrRegion ? `(${city.stateOrRegion})` : ''}
                    </option>
                  ))}
                  <option value="custom-city-prompt" className="bg-[#f4f1ea] dark:bg-[#0b1b2e] text-[#2ba89c] font-bold">
                    + Enter Any Other City / Town
                  </option>
                </select>
                <div className="absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none text-[#8b97a8]">
                  <ChevronDown className="w-4 h-4" />
                </div>
              </div>
            </div>

            {/* Neighborhood / Area */}
            <div className="md:col-span-3">
              <label 
                htmlFor="custom-area-input"
                className="font-mono text-[11px] uppercase tracking-wider text-[#5c6b7f] dark:text-[#8b97a8] mb-1.5 flex items-center justify-between"
              >
                <span>Street / Area (Auto-Filled)</span>
                <span className="text-[10px] text-[#2ba89c] font-mono">Real-Time</span>
              </label>
              <div className="relative flex items-center">
                <div className="absolute left-3 text-[#2ba89c] pointer-events-none flex items-center">
                  <MapPin className="w-4 h-4" />
                </div>
                <input
                  id="custom-area-input"
                  type="text"
                  value={customAreaInput}
                  onChange={(e) => setCustomAreaInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      handleApplyLocation();
                    }
                  }}
                  placeholder="e.g. Mission District, 4th & Market"
                  className="w-full pl-9 pr-3 py-2.5 bg-[#f4f1ea] dark:bg-[#0b1b2e] text-[#1c2430] dark:text-[#f4f1ea] font-inter text-xs placeholder-[#8b97a8] rounded border border-[var(--line-light)] dark:border-[var(--line-dark)] focus:border-[#2ba89c] outline-hidden"
                />
              </div>
            </div>

            {/* Full Street Address Column (Auto-Filled) */}
            <div className="md:col-span-3 flex items-center gap-2">
              <div className="w-full">
                <label 
                  htmlFor="custom-street-input"
                  className="block font-mono text-[11px] uppercase tracking-wider text-[#5c6b7f] dark:text-[#8b97a8] mb-1.5"
                >
                  Address (Auto-Filled)
                </label>
                <div className="flex items-center gap-1.5">
                  <input
                    id="custom-street-input"
                    type="text"
                    value={customStreetInput}
                    onChange={(e) => setCustomStreetInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        handleApplyLocation();
                      }
                    }}
                    placeholder="Full Address"
                    className="w-full px-3 py-2.5 bg-[#f4f1ea] dark:bg-[#0b1b2e] text-[#1c2430] dark:text-[#f4f1ea] font-inter text-xs placeholder-[#8b97a8] rounded border border-[var(--line-light)] dark:border-[var(--line-dark)] focus:border-[#2ba89c] outline-hidden"
                  />
                  
                  {/* Auto-Locate Real-Time GPS Button */}
                  <button
                    type="button"
                    id="detect-location-btn"
                    onClick={() => handleDetectLiveLocation(true)}
                    disabled={isDetectingLocation}
                    title="Extract Real-Time Device Location (GPS / Network)"
                    className="p-2.5 text-[#2ba89c] hover:bg-[#2ba89c]/15 border border-[#2ba89c]/40 rounded bg-[#f4f1ea] dark:bg-[#0b1b2e] shrink-0 cursor-pointer transition-all shadow-xs flex items-center justify-center"
                  >
                    <Navigation className={`w-4 h-4 ${isDetectingLocation ? 'animate-spin text-[#e8563c]' : ''}`} />
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Custom City Manual Input Row if selected */}
          {isCustomMode && (
            <div className="mt-3 p-3.5 bg-[#f4f1ea]/80 dark:bg-[#0b1b2e]/80 rounded border border-[#2ba89c]/40 grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block font-mono text-[10px] uppercase text-[#5c6b7f] dark:text-[#8b97a8] mb-1">
                  Custom City / Municipality Name
                </label>
                <input
                  type="text"
                  value={customCityName}
                  onChange={(e) => setCustomCityName(e.target.value)}
                  placeholder="e.g. Portland, Oakland, Cambridge"
                  className="w-full px-2.5 py-1.5 text-xs bg-[#f4f1ea] dark:bg-[#071522] border border-[var(--line-light)] dark:border-[var(--line-dark)] rounded text-[#1c2430] dark:text-[#f4f1ea]"
                />
              </div>
              <div>
                <label className="block font-mono text-[10px] uppercase text-[#5c6b7f] dark:text-[#8b97a8] mb-1">
                  State / Province / Region
                </label>
                <input
                  type="text"
                  value={customStateName}
                  onChange={(e) => setCustomStateName(e.target.value)}
                  placeholder="e.g. OR, CA, MA, Ontario"
                  className="w-full px-2.5 py-1.5 text-xs bg-[#f4f1ea] dark:bg-[#071522] border border-[var(--line-light)] dark:border-[var(--line-dark)] rounded text-[#1c2430] dark:text-[#f4f1ea]"
                />
              </div>
              <div>
                <label className="block font-mono text-[10px] uppercase text-[#5c6b7f] dark:text-[#8b97a8] mb-1">
                  Country Name
                </label>
                <input
                  type="text"
                  value={customCountryName}
                  onChange={(e) => setCustomCountryName(e.target.value)}
                  placeholder="e.g. United States, Canada"
                  className="w-full px-2.5 py-1.5 text-xs bg-[#f4f1ea] dark:bg-[#071522] border border-[var(--line-light)] dark:border-[var(--line-dark)] rounded text-[#1c2430] dark:text-[#f4f1ea]"
                />
              </div>
            </div>
          )}

          {/* Popular Neighborhood Chips */}
          {activeCity.popularAreas && activeCity.popularAreas.length > 0 && !isCustomMode && (
            <div className="mt-4 flex items-center flex-wrap gap-1.5 text-xs">
              <span className="font-mono text-[11px] uppercase tracking-wider text-[#5c6b7f] dark:text-[#8b97a8] mr-1 flex items-center gap-1">
                <Tag className="w-3 h-3 text-[#2ba89c]" />
                Local Neighborhoods:
              </span>
              {activeCity.popularAreas.map((area) => (
                <button
                  key={area}
                  id={`area-chip-${area.replace(/[^a-zA-Z0-9]/g, '-').toLowerCase()}`}
                  type="button"
                  onClick={() => handleSelectPopularArea(area)}
                  className={`px-2.5 py-1 rounded text-xs font-inter transition-all cursor-pointer border ${
                    customAreaInput.toLowerCase().includes(area.toLowerCase())
                      ? 'bg-[#2ba89c]/20 text-[#2ba89c] border-[#2ba89c] font-semibold'
                      : 'bg-transparent text-[#1c2430] dark:text-[#8b97a8] hover:text-[#2ba89c] border-[var(--line-light)] dark:border-[var(--line-dark)]'
                  }`}
                >
                  {area}
                </button>
              ))}
            </div>
          )}

          {/* Proximity Radius + AI Community Scan Bar */}
          <div className="mt-5 pt-4 border-t border-[var(--line-light)] dark:border-[var(--line-dark)] flex flex-col md:flex-row items-start md:items-center justify-between gap-3">
            
            {/* Radius Selector */}
            <div className="flex items-center gap-1 bg-[#f4f1ea] dark:bg-[#0b1b2e] p-1 rounded border border-[var(--line-light)] dark:border-[var(--line-dark)]">
              <span className="font-mono text-[10px] uppercase text-[#5c6b7f] dark:text-[#8b97a8] px-2">
                Radius:
              </span>
              {[0.5, 1, 3, 10].map((r) => (
                <button
                  key={r}
                  id={`radius-${r}-btn`}
                  type="button"
                  onClick={() => onUpdateProfile({ radiusMiles: r })}
                  className={`px-2.5 py-1 rounded font-inter text-xs font-medium transition-colors cursor-pointer ${
                    profile.radiusMiles === r
                      ? 'bg-[#2ba89c] text-[#071522] font-semibold'
                      : 'text-[#5c6b7f] dark:text-[#8b97a8] hover:text-[#1c2430] dark:hover:text-[#f4f1ea]'
                  }`}
                >
                  {r === 10 ? 'Citywide' : `${r} mi`}
                </button>
              ))}
            </div>

            {/* Action Buttons: Update Radar & Extract Community Docs */}
            <div className="flex items-center gap-2 w-full md:w-auto">
              <button
                id="apply-location-btn"
                type="button"
                onClick={() => handleApplyLocation()}
                className="py-2 px-3.5 bg-[#f4f1ea] dark:bg-[#0b1b2e] hover:bg-[#e8e3d6] dark:hover:bg-[#122336] text-[#1c2430] dark:text-[#f4f1ea] border border-[var(--line-light)] dark:border-[var(--line-dark)] font-inter text-xs font-medium rounded transition-colors cursor-pointer flex items-center justify-center gap-1.5"
              >
                <RefreshCw className="w-3.5 h-3.5 text-[#2ba89c]" />
                <span>Update Radar</span>
              </button>

              <button
                id="ai-generate-feed-btn"
                type="button"
                onClick={onGenerateFeedForAddress}
                disabled={isGeneratingFeed}
                className="inline-flex items-center justify-center gap-2 px-4 py-2 bg-[#e8563c] hover:bg-[#f0664b] disabled:opacity-50 text-[#071522] font-inter text-xs font-semibold rounded transition-colors cursor-pointer flex-1 md:flex-initial"
              >
                <Sparkles className={`w-3.5 h-3.5 ${isGeneratingFeed ? 'animate-spin' : ''}`} />
                <span>
                  {isGeneratingFeed
                    ? 'Extracting real-time community docs...'
                    : `Extract Community Docs • ${customAreaInput || profile.city}`}
                </span>
              </button>
            </div>
          </div>

          {/* Civic Categories / Topics Row */}
          <div className="mt-5 pt-4 border-t border-[var(--line-light)] dark:border-[var(--line-dark)]">
            <div className="flex items-center justify-between mb-3">
              <span className="font-mono text-xs uppercase tracking-wider text-[#b8432f] dark:text-[#2ba89c]">
                Track Topics ({profile.interests.length}/{CIVIC_INTERESTS.length})
              </span>

              <button
                id="select-all-interests-btn"
                type="button"
                onClick={selectAllInterests}
                className="font-mono text-xs text-[#2ba89c] hover:underline cursor-pointer"
              >
                Select All
              </button>
            </div>

            <div className="flex flex-wrap gap-2">
              {CIVIC_INTERESTS.map((interest) => {
                const isSelected = profile.interests.includes(interest.id);

                return (
                  <button
                    key={interest.id}
                    id={`interest-chip-${interest.id}`}
                    type="button"
                    onClick={() => toggleInterest(interest.id)}
                    className={`font-inter text-sm px-4 py-2 rounded-full transition-all cursor-pointer border ${
                      isSelected
                        ? 'border-[#2ba89c] bg-[#2ba89c]/15 text-[#2ba89c] font-semibold'
                        : 'border-[var(--line-light)] dark:border-[var(--line-dark)] bg-transparent text-[#1c2430] dark:text-[#8b97a8] hover:border-[#2ba89c] hover:bg-[#2ba89c]/5'
                    }`}
                  >
                    <span>{interest.label}</span>
                    {isSelected && <span className="ml-1.5 text-xs">✓</span>}
                  </button>
                );
              })}
            </div>
          </div>

        </div>
      </div>
    </section>
  );
};
