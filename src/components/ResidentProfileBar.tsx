import React, { useState, useEffect } from 'react';
import { 
  MapPin, 
  Globe2,
  Navigation,
  ChevronDown,
  Sparkles,
  Tag,
  Sliders
} from 'lucide-react';
import { CivicInterest, UserCivicProfile } from '../types';
import { CIVIC_INTERESTS } from '../data/mockDecisions';
import { COUNTRIES_AND_CITIES, findCityById, findCountryByCode } from '../data/locationData';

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
    selectedCityId === 'custom-city'
  );
  const [customCityName, setCustomCityName] = useState<string>(profile.city || '');
  const [customCountryName, setCustomCountryName] = useState<string>(profile.country || '');
  const [customStateName, setCustomStateName] = useState<string>(profile.state || '');

  useEffect(() => {
    if (profile.neighborhood) {
      setCustomAreaInput(profile.neighborhood);
    }
  }, [profile.neighborhood]);

  const activeCountry = findCountryByCode(selectedCountryCode) || COUNTRIES_AND_CITIES[0];
  const activeCity = findCityById(selectedCityId) || activeCountry.cities[0];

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
      });
    }
  };

  const handleSelectPopularArea = (area: string) => {
    setCustomAreaInput(area);
    const fullAddress = `${area}, ${profile.city}`;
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

      onUpdateProfile({
        country: updatedCountry,
        countryCode: activeCountry.code,
        cityId: 'custom-city',
        city: updatedCity,
        state: updatedState,
        neighborhood: updatedNeighborhood,
        address: updatedAddress,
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

  const detectLocation = () => {
    if ('geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(
        () => {
          handleCountryChange('US');
          handleCityChange('us-sf');
        },
        () => {
          handleCountryChange('US');
          handleCityChange('us-sf');
        }
      );
    }
  };

  return (
    <section
      id="resident-profile-bar"
      className="py-6 px-4 sm:px-8 border-b border-[var(--line-light)] dark:border-[var(--line-dark)] bg-transparent transition-colors"
    >
      <div className="max-w-7xl mx-auto">
        <div className="bg-[#e8e3d6]/60 dark:bg-[#071522] p-5 sm:p-7 rounded-lg border border-[var(--line-light)] dark:border-[var(--line-dark)] shadow-xs transition-colors">
          
          {/* Header Bar */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 mb-5 border-b border-[var(--line-light)] dark:border-[var(--line-dark)]">
            <div className="flex items-center gap-3">
              <span className="w-8 h-8 rounded bg-[#e8563c] text-[#071522] flex items-center justify-center font-bold">
                <Globe2 className="w-4 h-4" />
              </span>
              <div>
                <p className="font-mono text-xs uppercase tracking-wider text-[#b8432f] dark:text-[#2ba89c]">
                  Active Radar Location
                </p>
                <h3 className="font-fraunces text-lg text-[#1c2430] dark:text-[#f4f1ea] font-medium">
                  {profile.city || activeCity.name}, {profile.state || activeCountry.name}
                </h3>
              </div>
            </div>

            <div className="flex items-center gap-2 text-xs font-mono bg-[#f4f1ea] dark:bg-[#0b1b2e] px-3.5 py-1.5 rounded border border-[var(--line-light)] dark:border-[var(--line-dark)] text-[#5c6b7f] dark:text-[#8b97a8]">
              <span>Area:</span>
              <span className="text-[#1c2430] dark:text-[#f4f1ea] font-semibold">
                {profile.neighborhood || 'Central District'}
              </span>
              <span>•</span>
              <span className="text-[#2ba89c] font-semibold">{totalMatches} dockets found</span>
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
                      {city.name} {city.stateOrRegion ? `(${city.stateOrRegion})` : ''}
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
            <div className="md:col-span-4">
              <label 
                htmlFor="custom-area-input"
                className="font-mono text-[11px] uppercase tracking-wider text-[#5c6b7f] dark:text-[#8b97a8] mb-1.5 flex items-center justify-between"
              >
                <span>Street / Neighborhood</span>
                <span className="text-[10px] text-[#2ba89c] font-mono">0.1 - 10 mi</span>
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

            {/* Locate Button */}
            <div className="md:col-span-2 flex items-center gap-2">
              <button
                id="apply-location-btn"
                type="button"
                onClick={() => handleApplyLocation()}
                className="w-full py-2.5 px-3 bg-[#e8563c] hover:bg-[#f0664b] text-[#071522] font-inter text-xs font-semibold rounded transition-colors cursor-pointer text-center"
              >
                Update Radar
              </button>
              
              <button
                type="button"
                id="detect-location-btn"
                onClick={detectLocation}
                title="Detect GPS location"
                className="p-2.5 text-[#2ba89c] hover:bg-[#2ba89c]/10 border border-[var(--line-light)] dark:border-[var(--line-dark)] rounded bg-[#f4f1ea] dark:bg-[#0b1b2e] shrink-0 cursor-pointer transition-colors"
              >
                <Navigation className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Popular Neighborhood Chips */}
          {activeCity.popularAreas && activeCity.popularAreas.length > 0 && !isCustomMode && (
            <div className="mt-4 flex items-center flex-wrap gap-1.5 text-xs">
              <span className="font-mono text-[11px] uppercase tracking-wider text-[#5c6b7f] dark:text-[#8b97a8] mr-1 flex items-center gap-1">
                <Tag className="w-3 h-3 text-[#2ba89c]" />
                Popular Areas:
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

          {/* Proximity Radius + AI Scan Bar */}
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

            {/* AI Scan Button */}
            <button
              id="ai-generate-feed-btn"
              type="button"
              onClick={onGenerateFeedForAddress}
              disabled={isGeneratingFeed}
              className="inline-flex items-center justify-center gap-2 px-4 py-2 bg-[#e8563c] hover:bg-[#f0664b] disabled:opacity-50 text-[#071522] font-inter text-xs font-semibold rounded transition-colors cursor-pointer w-full md:w-auto"
            >
              <Sparkles className={`w-3.5 h-3.5 ${isGeneratingFeed ? 'animate-spin' : ''}`} />
              <span>
                {isGeneratingFeed
                  ? 'Scanning municipal docket...'
                  : `Scan Docket • ${customAreaInput || profile.city}`}
              </span>
            </button>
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
