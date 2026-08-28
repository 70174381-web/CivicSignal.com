import React, { useState } from 'react';
import { MapPin, ShieldCheck, X, Navigation, ArrowRight, Loader2 } from 'lucide-react';
import { requestBrowserGeolocation, setLocationPermissionPreference, LocationDetectionResponse } from '../utils/geolocation';

interface LocationPermissionPromptProps {
  onLocationDetected: (res: LocationDetectionResponse) => void;
  onDismiss: () => void;
}

export const LocationPermissionPrompt: React.FC<LocationPermissionPromptProps> = ({
  onLocationDetected,
  onDismiss,
}) => {
  const [isRequesting, setIsRequesting] = useState(false);

  const handleAllow = async () => {
    setIsRequesting(true);
    try {
      const response = await requestBrowserGeolocation();
      onLocationDetected(response);
    } catch (err) {
      onLocationDetected({
        outcome: 'unavailable',
        errorMessage: 'Unable to acquire location. Please enter your address manually.',
      });
    } finally {
      setIsRequesting(false);
    }
  };

  const handleManual = () => {
    setLocationPermissionPreference('skipped');
    onDismiss();
  };

  return (
    <div
      id="location-permission-prompt"
      className="fixed bottom-6 left-4 right-4 sm:left-auto sm:right-6 sm:max-w-md z-50 bg-[#071522] text-[#f4f1ea] p-5 rounded-2xl border border-[#2ba89c]/40 shadow-2xl animate-in fade-in slide-in-from-bottom-4 duration-300 backdrop-blur-md"
      role="dialog"
      aria-labelledby="loc-prompt-title"
    >
      {/* Top row with icon, title, and close */}
      <div className="flex items-start justify-between gap-3 mb-2.5">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-[#2ba89c]/20 text-[#2ba89c] flex items-center justify-center shrink-0 border border-[#2ba89c]/30">
            <Navigation className="w-4 h-4 animate-pulse" />
          </div>
          <div>
            <span className="font-mono text-[10px] uppercase tracking-wider text-[#2ba89c] block font-semibold">
              Live Real-Time Radar
            </span>
            <h3 id="loc-prompt-title" className="font-fraunces text-base sm:text-lg font-medium text-[#f4f1ea] leading-snug">
              Allow location to load your docket?
            </h3>
          </div>
        </div>
        <button
          type="button"
          onClick={handleManual}
          className="text-[#8b97a8] hover:text-[#f4f1ea] p-1 rounded-md transition-colors cursor-pointer"
          title="Dismiss location prompt"
          aria-label="Dismiss location prompt"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Honest explanation */}
      <p className="font-inter text-xs text-[#8b97a8] leading-relaxed mb-4">
        We use your device location once to automatically detect your neighborhood and load active city council dockets. Your exact GPS coordinates are <strong className="text-[#f4f1ea] font-medium">never stored</strong> at rest.
      </p>

      {/* Action buttons */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
        <button
          id="btn-allow-location"
          type="button"
          disabled={isRequesting}
          onClick={handleAllow}
          className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-[#2ba89c] hover:bg-[#34b7ab] text-[#071522] font-inter text-xs font-semibold rounded-xl transition-all cursor-pointer shadow-md disabled:opacity-60 disabled:cursor-not-allowed hover:scale-[1.01]"
        >
          {isRequesting ? (
            <>
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
              <span>Detecting Location...</span>
            </>
          ) : (
            <>
              <MapPin className="w-3.5 h-3.5" />
              <span>Allow Location Access</span>
            </>
          )}
        </button>

        <button
          id="btn-manual-location"
          type="button"
          onClick={handleManual}
          className="px-3.5 py-2.5 bg-[#0b1b2e] hover:bg-[#162737] text-[#8b97a8] hover:text-[#f4f1ea] font-inter text-xs rounded-xl border border-[rgba(244,241,234,0.12)] transition-colors cursor-pointer text-center"
        >
          Enter Manually
        </button>
      </div>

      {/* Privacy Guarantee footnote */}
      <div className="mt-3 pt-2.5 border-t border-[rgba(244,241,234,0.08)] flex items-center justify-between text-[10px] font-mono text-[#8b97a8]">
        <span className="flex items-center gap-1">
          <ShieldCheck className="w-3 h-3 text-[#2ba89c]" />
          <span>Privacy Protected</span>
        </span>
        <span>Editable anytime</span>
      </div>
    </div>
  );
};
