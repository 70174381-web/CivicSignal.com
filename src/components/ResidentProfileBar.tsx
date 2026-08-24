import React, { useState, useEffect } from 'react';
import { 
  MapPin, 
  Globe2,
  Navigation,
  ChevronDown,
  Sparkles,
  Tag
} from 'lucide-react';
import { CivicInterest, UserCivicProfile } from '../types';
import { CIVIC_INTERESTS } from '../data/mockDecisions';
import { COUNTRIES_AND_CITIES, findCityById, findCountryByCode } from '../data/locationData';
import { useLanguage } from '../i18n/LanguageContext';
import { Translations } from '../i18n/translations';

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
  const { t } = useLanguage();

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

  // Keep local customAreaInput synced if profile changes from external actions
  useEffect(() => {
    if (profile.neighborhood) {
      setCustomAreaInput(profile.neighborhood);
    }
  }, [profile.neighborhood]);

  const activeCountry = findCountryByCode(selectedCountryCode) || COUNTRIES_AND_CITIES[0];
  const activeCity = findCityById(selectedCityId) || activeCountry.cities[0];

  // Handle country dropdown change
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

  // Handle city dropdown change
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

  // Handle custom area selection from suggestions
  const handleSelectPopularArea = (area: string) => {
    setCustomAreaInput(area);
    const fullAddress = `${area}, ${profile.city}`;
    setCustomStreetInput(fullAddress);
    onUpdateProfile({
      neighborhood: area,
      address: fullAddress,
    });
  };

  // Handle applying custom location form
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

    // Immediately trigger feed refresh for the applied municipality
    setTimeout(() => {
      onGenerateFeedForAddress();
    }, 50);
  };

  // Toggle civic topic interest
  const toggleInterest = (interestId: CivicInterest) => {
    const current = profile.interests;
    if (current.includes(interestId)) {
      if (current.length === 1) return; // keep at least one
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

  // Helper for translating interest categories
  const getInterestLabel = (interestId: CivicInterest, fallback: string) => {
    const key = `cat_${interestId}` as keyof Translations;
    return t(key, fallback);
  };

  return (
    <section
      id="resident-profile-bar"
      className="bg-transparent border-b border-[#688CA5]/20 py-5 px-4 sm:px-8 transition-colors duration-200"
    >
      <div className="max-w-7xl mx-auto">
        {/* Card: White in light mode, Ink Navy 4-8% lighter (#1D3144) in dark mode */}
        <div className="bg-white dark:bg-[#1D3144] p-5 sm:p-6 rounded-2xl border border-[#688CA5]/25 shadow-md dark:shadow-xl text-[#162737] dark:text-[#F7F9FB] transition-colors duration-200 relative overflow-hidden">
          {/* Top subtle Wave Teal line */}
          <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-[#48C3B5] via-[#688CA5] to-[#E84855]"></div>

          {/* Header Bar */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3.5 mb-4 border-b border-[#688CA5]/20">
            <div className="flex items-center gap-2.5">
              <span className="p-2 rounded-xl bg-[#48C3B5] text-[#162737] font-bold shadow-md">
                <Globe2 className="w-4 h-4" />
              </span>
              <div>
                <h2 className="font-poppins text-sm font-bold uppercase tracking-wider text-[#162737] dark:text-[#F7F9FB]">
                  {t('locateMunicipalNews')}
                </h2>
                <span className="text-[12px] font-inter text-[#536B82] dark:text-[#8EAEC6] font-normal">
                  Real-time municipal legislative monitoring & neighborhood tracking
                </span>
              </div>
            </div>
            {/* Dark Location Badge */}
            <div className="flex items-center gap-2 text-xs font-inter bg-[#162737] text-[#F7F9FB] px-3 py-1.5 rounded-xl border border-[#304B65] shadow-xs">
              <span className="font-poppins font-bold uppercase tracking-wider text-[#48C3B5]">
                {profile.country || activeCountry.name}
              </span>
              <span className="text-[#688CA5]">•</span>
              <span className="font-medium text-[#F7F9FB]">
                {profile.city || activeCity.name} ({profile.neighborhood || 'Local Ward'})
              </span>
            </div>
          </div>

          {/* Core Location Selector Controls: Country, City, Custom Area */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3.5 items-end">
            
            {/* 1. Country Dropdown */}
            <div className="md:col-span-3">
              <label 
                htmlFor="country-select"
                className="block font-poppins text-[10px] font-bold uppercase tracking-wider text-[#536B82] dark:text-[#8EAEC6] mb-1"
              >
                {t('selectCountry')}
              </label>
              <div className="relative">
                <select
                  id="country-select"
                  value={selectedCountryCode}
                  onChange={(e) => handleCountryChange(e.target.value)}
                  className="w-full pl-3 pr-8 py-2.5 bg-[#F4F7F9] dark:bg-[#162737] text-[#162737] dark:text-[#F7F9FB] font-inter text-xs font-medium rounded-xl border border-[#688CA5]/30 focus:border-[#48C3B5] focus:ring-2 focus:ring-[#48C3B5]/20 outline-hidden transition-all cursor-pointer appearance-none shadow-xs"
                >
                  {COUNTRIES_AND_CITIES.map((country) => (
                    <option key={country.code} value={country.code} className="bg-white dark:bg-[#162737] text-[#162737] dark:text-[#F7F9FB]">
                      {country.flag} {country.name}
                    </option>
                  ))}
                </select>
                <div className="absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none text-[#8EAEC6]">
                  <ChevronDown className="w-4 h-4" />
                </div>
              </div>
            </div>

            {/* 2. City Dropdown */}
            <div className="md:col-span-3">
              <label 
                htmlFor="city-select"
                className="block font-poppins text-[10px] font-bold uppercase tracking-wider text-[#536B82] dark:text-[#8EAEC6] mb-1"
              >
                {t('selectCity')}
              </label>
              <div className="relative">
                <select
                  id="city-select"
                  value={selectedCityId}
                  onChange={(e) => handleCityChange(e.target.value)}
                  className="w-full pl-3 pr-8 py-2.5 bg-[#F4F7F9] dark:bg-[#162737] text-[#162737] dark:text-[#F7F9FB] font-inter text-xs font-medium rounded-xl border border-[#688CA5]/30 focus:border-[#48C3B5] focus:ring-2 focus:ring-[#48C3B5]/20 outline-hidden transition-all cursor-pointer appearance-none shadow-xs"
                >
                  {activeCountry.cities.map((city) => (
                    <option key={city.id} value={city.id} className="bg-white dark:bg-[#162737] text-[#162737] dark:text-[#F7F9FB]">
                      {city.name} {city.stateOrRegion ? `(${city.stateOrRegion})` : ''}
                    </option>
                  ))}
                  <option value="custom-city-prompt" className="bg-white dark:bg-[#162737] text-[#48C3B5] font-bold">
                    {t('customCityPrompt')}
                  </option>
                </select>
                <div className="absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none text-[#8EAEC6]">
                  <ChevronDown className="w-4 h-4" />
                </div>
              </div>
            </div>

            {/* 3. Custom Area / Neighborhood Input */}
            <div className="md:col-span-4">
              <label 
                htmlFor="custom-area-input"
                className="font-poppins text-[10px] font-bold uppercase tracking-wider text-[#536B82] dark:text-[#8EAEC6] mb-1 flex items-center justify-between"
              >
                <span>{t('customAreaLabel')}</span>
                <span className="text-[9px] text-[#48C3B5] font-semibold">{t('customAreaPrompt')}</span>
              </label>
              <div className="relative flex items-center">
                <div className="absolute left-3 text-[#48C3B5] pointer-events-none flex items-center">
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
                  placeholder={t('customAreaPlaceholder')}
                  className="w-full pl-9 pr-3 py-2.5 bg-[#F4F7F9] dark:bg-[#162737] text-[#162737] dark:text-[#F7F9FB] font-inter text-xs font-normal placeholder-[#688CA5] rounded-xl border border-[#688CA5]/30 focus:border-[#48C3B5] focus:ring-2 focus:ring-[#48C3B5]/20 outline-hidden transition-all shadow-xs"
                />
              </div>
            </div>

            {/* 4. Action Buttons: Locate News (Primary Button: Signal Red) + Auto Detect */}
            <div className="md:col-span-2 flex items-center gap-2">
              <button
                id="apply-location-btn"
                type="button"
                onClick={() => handleApplyLocation()}
                className="w-full py-2.5 px-3 bg-[#E84855] hover:bg-[#D63946] text-white font-poppins text-xs font-bold uppercase tracking-wider rounded-xl transition-all cursor-pointer text-center shadow-lg shadow-[#E84855]/20 hover:scale-[1.02] active:scale-[0.98]"
                title="Locate municipal news for this country, city, and custom area"
              >
                {t('locateBtn')}
              </button>
              
              <button
                type="button"
                id="detect-location-btn"
                onClick={detectLocation}
                title={t('detectLocationBtn')}
                className="p-2.5 text-[#48C3B5] hover:bg-[#233B52] border border-[#304B65] rounded-xl transition-all bg-[#162737] shrink-0 cursor-pointer shadow-xs hover:scale-105"
              >
                <Navigation className="w-4 h-4 text-[#48C3B5]" />
              </button>
            </div>
          </div>

          {/* If Custom City / Country mode is activated, show specific custom inputs */}
          {isCustomMode && (
            <div className="mt-3.5 p-3.5 bg-[#F4F7F9] dark:bg-[#162737] rounded-xl border border-[#688CA5]/25 space-y-2">
              <div className="flex items-center justify-between text-[11px] font-poppins font-bold uppercase tracking-wider text-[#162737] dark:text-[#8EAEC6]">
                <span>{t('customMunicipalityDetails')}</span>
                <button
                  type="button"
                  onClick={() => setIsCustomMode(false)}
                  className="text-[#48C3B5] hover:underline cursor-pointer"
                >
                  {t('returnToPresets')}
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <input
                  id="custom-country-field"
                  type="text"
                  value={customCountryName}
                  onChange={(e) => setCustomCountryName(e.target.value)}
                  placeholder={t('customCountryPlaceholder')}
                  className="px-3 py-2 bg-white dark:bg-[#1D3144] rounded-lg border border-[#688CA5]/30 text-xs font-inter text-[#162737] dark:text-[#F7F9FB] placeholder-[#688CA5] focus:border-[#48C3B5] focus:outline-hidden"
                />
                <input
                  id="custom-city-field"
                  type="text"
                  value={customCityName}
                  onChange={(e) => setCustomCityName(e.target.value)}
                  placeholder={t('customCityPlaceholder')}
                  className="px-3 py-2 bg-white dark:bg-[#1D3144] rounded-lg border border-[#688CA5]/30 text-xs font-inter text-[#162737] dark:text-[#F7F9FB] placeholder-[#688CA5] focus:border-[#48C3B5] focus:outline-hidden"
                />
                <input
                  id="custom-state-field"
                  type="text"
                  value={customStateName}
                  onChange={(e) => setCustomStateName(e.target.value)}
                  placeholder={t('customStatePlaceholder')}
                  className="px-3 py-2 bg-white dark:bg-[#1D3144] rounded-lg border border-[#688CA5]/30 text-xs font-inter text-[#162737] dark:text-[#F7F9FB] placeholder-[#688CA5] focus:border-[#48C3B5] focus:outline-hidden"
                />
              </div>
            </div>
          )}

          {/* Quick Popular Area Suggestions for Selected City - Dark Badges in Light & Dark Mode */}
          {activeCity.popularAreas && activeCity.popularAreas.length > 0 && !isCustomMode && (
            <div className="mt-3.5 flex items-center flex-wrap gap-1.5 text-xs font-inter">
              <span className="text-[10px] font-poppins font-bold uppercase tracking-wider text-[#536B82] dark:text-[#8EAEC6] mr-1 flex items-center gap-1">
                <Tag className="w-3 h-3 text-[#48C3B5]" />
                {t('popularAreasLabel')}
              </span>
              {activeCity.popularAreas.map((area) => (
                <button
                  key={area}
                  id={`area-chip-${area.replace(/[^a-zA-Z0-9]/g, '-').toLowerCase()}`}
                  type="button"
                  onClick={() => handleSelectPopularArea(area)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-inter transition-all cursor-pointer border shadow-xs ${
                    customAreaInput.toLowerCase().includes(area.toLowerCase())
                      ? 'bg-[#48C3B5] text-[#162737] border-[#48C3B5] font-bold'
                      : 'bg-[#162737] text-[#8EAEC6] hover:text-[#F7F9FB] border-[#304B65] hover:bg-[#233B52]'
                  }`}
                >
                  {area}
                </button>
              ))}
            </div>
          )}

          {/* Second Row: Proximity Radius & AI Dispatch Scan */}
          <div className="mt-4 pt-4 border-t border-[#688CA5]/20 flex flex-col md:flex-row items-start md:items-center justify-between gap-3">
            
            {/* Radius selector with Brand Dark Pill Switcher */}
            <div className="flex items-center bg-[#162737] rounded-xl border border-[#304B65] p-1 shadow-xs">
              <span className="font-poppins text-[10px] font-bold text-[#8EAEC6] px-2.5 uppercase tracking-wider">
                {t('proximityRadius')}
              </span>
              {[0.5, 1, 3, 10].map((r) => (
                <button
                  key={r}
                  id={`radius-${r}-btn`}
                  type="button"
                  onClick={() => onUpdateProfile({ radiusMiles: r })}
                  className={`px-3.5 py-1.5 rounded-lg font-poppins text-[11px] font-bold uppercase tracking-wider transition-all cursor-pointer ${
                    profile.radiusMiles === r
                      ? 'bg-[#48C3B5] text-[#162737] shadow-md scale-105'
                      : 'text-[#8EAEC6] hover:text-[#F7F9FB] hover:bg-[#233B52]'
                  }`}
                >
                  {r === 10 ? t('citywideRadius') : `${r} mi`}
                </button>
              ))}
            </div>

            {/* AI Scan Action (Primary Action: Signal Red Background, White Text) */}
            <button
              id="ai-generate-feed-btn"
              type="button"
              onClick={onGenerateFeedForAddress}
              disabled={isGeneratingFeed}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-[#E84855] hover:bg-[#D63946] disabled:opacity-50 text-white font-poppins text-xs font-bold uppercase tracking-wider rounded-xl transition-all cursor-pointer shadow-lg shadow-[#E84855]/25 hover:scale-[1.02] active:scale-[0.98] w-full md:w-auto"
            >
              <Sparkles className={`w-4 h-4 ${isGeneratingFeed ? 'animate-spin' : ''}`} />
              <span>
                {isGeneratingFeed
                  ? t('scanningMunicipalRecords')
                  : `${t('aiMunicipalScan')} • ${customAreaInput || profile.city}`}
              </span>
            </button>
          </div>

          {/* Bottom Interests Row with Dark Badges */}
          <div className="mt-4 pt-3.5 border-t border-[#688CA5]/20">
            <div className="flex items-center justify-between mb-2.5">
              <label className="font-poppins text-[10px] font-bold uppercase tracking-wider text-[#536B82] dark:text-[#8EAEC6] block">
                {t('activeCivicTopics')} ({profile.interests.length}/{CIVIC_INTERESTS.length})
              </label>

              <div className="flex items-center gap-3">
                <button
                  id="select-all-interests-btn"
                  type="button"
                  onClick={selectAllInterests}
                  className="font-poppins text-[10px] font-bold uppercase tracking-wider text-[#48C3B5] hover:text-[#36B4A6] transition-colors cursor-pointer hover:underline"
                >
                  {t('selectAllTopics')}
                </button>
                <span className="text-[#688CA5]">•</span>
                <span className="font-inter text-[11px] font-medium text-[#536B82] dark:text-[#8EAEC6]">
                  <strong className="text-[#48C3B5] font-bold">{totalMatches}</strong> {t('decisionsInFeed')}
                </span>
              </div>
            </div>

            {/* Tag Pills - Dark High-Contrast Badges */}
            <div className="flex flex-wrap gap-2">
              {CIVIC_INTERESTS.map((interest) => {
                const isSelected = profile.interests.includes(interest.id);
                const translatedLabel = getInterestLabel(interest.id, interest.label);

                return (
                  <button
                    key={interest.id}
                    id={`interest-chip-${interest.id}`}
                    type="button"
                    onClick={() => toggleInterest(interest.id)}
                    className={`font-inter text-xs px-3.5 py-1.5 rounded-xl transition-all cursor-pointer select-none font-medium border flex items-center gap-1.5 shadow-xs ${
                      isSelected
                        ? 'bg-[#162737] text-[#48C3B5] border-2 border-[#48C3B5]'
                        : 'bg-[#162737] text-[#8EAEC6] hover:text-[#F7F9FB] border-[#304B65] hover:bg-[#233B52]'
                    }`}
                  >
                    <span>{translatedLabel}</span>
                    {isSelected && (
                      <span className="w-3.5 h-3.5 rounded-full bg-[#48C3B5] text-[#162737] flex items-center justify-center text-[9px] font-bold">
                        ✓
                      </span>
                    )}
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
