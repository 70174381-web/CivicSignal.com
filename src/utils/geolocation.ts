/**
 * Real-Time Geolocation & Reverse Geocoding Utility for CivicSignal
 * Privacy-First: Coordinates are used in-memory only to resolve city & neighborhood names.
 * Exact GPS coordinates are never stored at rest.
 */

export interface DetectedLocationResult {
  city: string;
  state: string;
  country: string;
  countryCode: string; // 2-letter uppercase e.g. "US", "PK", "GB"
  neighborhood: string;
  street: string;
  formattedAddress: string;
  postalCode?: string;
  source: 'gps' | 'ip' | 'cached' | 'fallback' | 'manual';
  timestamp: string;
  accuracyMeters?: number;
  latitude?: number; // Ephemeral in-memory
  longitude?: number; // Ephemeral in-memory
}

export type GeolocationOutcome = 'granted' | 'denied' | 'unavailable' | 'unsupported';

export interface LocationDetectionResponse {
  outcome: GeolocationOutcome;
  location?: DetectedLocationResult;
  errorMessage?: string;
}

const STORAGE_KEY = 'civicsignal_resolved_place';
const PERMISSION_PREF_KEY = 'civicsignal_loc_pref';

/**
 * Get privacy-safe cached place from localStorage (< 4 hours old)
 */
export function getStoredLocation(): DetectedLocationResult | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as DetectedLocationResult;
    const age = Date.now() - new Date(parsed.timestamp).getTime();
    if (age < 4 * 60 * 60 * 1000) {
      return parsed;
    }
  } catch (e) {
    console.warn('Failed to parse cached place:', e);
  }
  return null;
}

/**
 * Save privacy-safe place metadata (place names only, stripped of precise GPS at rest)
 */
export function storeLocation(loc: DetectedLocationResult): void {
  try {
    const privacySafePlace: DetectedLocationResult = {
      city: loc.city,
      state: loc.state,
      country: loc.country,
      countryCode: loc.countryCode,
      neighborhood: loc.neighborhood,
      street: loc.street,
      formattedAddress: loc.formattedAddress,
      postalCode: loc.postalCode,
      source: loc.source,
      timestamp: new Date().toISOString(),
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(privacySafePlace));
  } catch (e) {
    console.warn('Failed to cache place:', e);
  }
}

/**
 * Check browser geolocation permission status without prompting
 */
export async function getGeolocationPermissionState(): Promise<'granted' | 'prompt' | 'denied' | 'unsupported'> {
  if (typeof window === 'undefined' || !('navigator' in window) || !navigator.geolocation) {
    return 'unsupported';
  }

  try {
    if (navigator.permissions && navigator.permissions.query) {
      const status = await navigator.permissions.query({ name: 'geolocation' });
      return status.state;
    }
  } catch (e) {
    // Some browsers do not support querying geolocation permissions
  }

  const pref = localStorage.getItem(PERMISSION_PREF_KEY);
  if (pref === 'denied') return 'denied';
  if (pref === 'granted') return 'granted';
  return 'prompt';
}

/**
 * Set user manual preference for location permission
 */
export function setLocationPermissionPreference(pref: 'granted' | 'denied' | 'skipped'): void {
  try {
    localStorage.setItem(PERMISSION_PREF_KEY, pref);
  } catch (e) {
    // Ignore storage issues
  }
}

/**
 * Call backend to reverse geocode lat/lon coordinates into human-readable municipal place
 */
export async function reverseGeocodeCoordinates(
  lat: number,
  lon: number,
  accuracy?: number
): Promise<DetectedLocationResult | null> {
  try {
    const res = await fetch('/api/geocode-reverse', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
      body: JSON.stringify({ lat, lon, accuracy }),
    });

    if (res.ok) {
      const data = await res.json();
      if (data.success && data.location) {
        const result: DetectedLocationResult = {
          city: data.location.city || 'Local City',
          state: data.location.state || '',
          country: data.location.country || 'United States',
          countryCode: data.location.countryCode || 'US',
          neighborhood: data.location.neighborhood || 'Central District',
          street: data.location.street || `${data.location.neighborhood || 'Central'}, ${data.location.city}`,
          formattedAddress: data.location.formattedAddress || `${data.location.street}, ${data.location.city}`,
          postalCode: data.location.postalCode,
          source: 'gps',
          accuracyMeters: accuracy,
          latitude: lat,
          longitude: lon,
          timestamp: new Date().toISOString(),
        };
        storeLocation(result);
        return result;
      }
    }
  } catch (err) {
    console.warn('Backend reverse geocoding request failed:', err);
  }
  return null;
}

/**
 * Call backend to detect location via network IP & timezone (for desktop / non-GPS fallbacks)
 */
export async function detectLocationByIp(): Promise<DetectedLocationResult | null> {
  try {
    const userTimezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
    const res = await fetch(`/api/detect-ip-location?tz=${encodeURIComponent(userTimezone)}`, {
      headers: { 'Accept': 'application/json' },
    });

    if (res.ok) {
      const data = await res.json();
      if (data.success && data.location) {
        const result: DetectedLocationResult = {
          city: data.location.city,
          state: data.location.state,
          country: data.location.country,
          countryCode: data.location.countryCode || 'US',
          neighborhood: data.location.neighborhood || 'Central District',
          street: data.location.street || `${data.location.city} Civic District`,
          formattedAddress: data.location.formattedAddress || `${data.location.city}, ${data.location.state}`,
          postalCode: data.location.postalCode,
          source: 'ip',
          accuracyMeters: 5000,
          timestamp: new Date().toISOString(),
        };
        storeLocation(result);
        return result;
      }
    }
  } catch (err) {
    console.warn('IP location detection request failed:', err);
  }

  return getFallbackFromClientTimezone();
}

/**
 * Heuristic client-side fallback based on browser timezone
 */
export function getFallbackFromClientTimezone(): DetectedLocationResult {
  const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
  let city = 'San Francisco';
  let state = 'CA';
  let country = 'United States';
  let countryCode = 'US';
  let neighborhood = 'Civic Center / Mid-Market';
  let street = '1240 Market Street';

  if (tz.includes('Karachi') || tz.includes('Lahore') || tz.includes('Islamabad') || tz.includes('Pakistan')) {
    city = 'Lahore';
    state = 'Punjab';
    country = 'Pakistan';
    countryCode = 'PK';
    neighborhood = 'Niaz Beg & Thokar Niaz Baig';
    street = 'Multan Road / Main Bazaar, Niaz Beg';
  } else if (tz.includes('New_York') || tz.includes('Detroit') || tz.includes('Eastern')) {
    city = 'New York City';
    state = 'NY';
    neighborhood = 'Lower Manhattan';
    street = '250 Broadway';
  } else if (tz.includes('Chicago') || tz.includes('Central')) {
    city = 'Chicago';
    state = 'IL';
    neighborhood = 'The Loop';
    street = '121 N LaSalle Street';
  } else if (tz.includes('Austin') || tz.includes('Texas')) {
    city = 'Austin';
    state = 'TX';
    neighborhood = 'Downtown Austin';
    street = '301 W 2nd Street';
  } else if (tz.includes('London')) {
    city = 'London';
    state = 'Greater London';
    country = 'United Kingdom';
    countryCode = 'GB';
    neighborhood = 'Westminster';
    street = 'Victoria Street';
  } else if (tz.includes('Toronto')) {
    city = 'Toronto';
    state = 'Ontario';
    country = 'Canada';
    countryCode = 'CA';
    neighborhood = 'Downtown Core';
    street = '100 Queen Street West';
  }

  return {
    city,
    state,
    country,
    countryCode,
    neighborhood,
    street,
    formattedAddress: `${street}, ${neighborhood}, ${city}, ${state}`,
    source: 'fallback',
    timestamp: new Date().toISOString(),
  };
}

/**
 * Execute real-time browser location request with structured outcome handling
 */
export async function requestBrowserGeolocation(): Promise<LocationDetectionResponse> {
  if (typeof window === 'undefined' || !('navigator' in window) || !navigator.geolocation) {
    return {
      outcome: 'unsupported',
      errorMessage: 'Geolocation is not supported by your browser.',
    };
  }

  try {
    const position = await new Promise<GeolocationPosition>((resolve, reject) => {
      navigator.geolocation.getCurrentPosition(resolve, reject, {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 30000, // 30s cache
      });
    });

    const { latitude, longitude, accuracy } = position.coords;
    const resolved = await reverseGeocodeCoordinates(latitude, longitude, accuracy);

    setLocationPermissionPreference('granted');

    if (resolved) {
      return {
        outcome: 'granted',
        location: resolved,
      };
    }

    // If reverse geocoding failed, fall back to IP
    const ipFallback = await detectLocationByIp();
    return {
      outcome: 'granted',
      location: ipFallback || getFallbackFromClientTimezone(),
    };
  } catch (error: any) {
    if (error && error.code === 1) {
      // PERMISSION_DENIED
      setLocationPermissionPreference('denied');
      return {
        outcome: 'denied',
        errorMessage: 'Location access was declined. You can type any street or neighborhood manually.',
      };
    }

    if (error && error.code === 2) {
      // POSITION_UNAVAILABLE
      return {
        outcome: 'unavailable',
        errorMessage: 'Device location is currently unavailable. Enter your address instead.',
      };
    }

    // Timeout or other error
    return {
      outcome: 'unavailable',
      errorMessage: 'Location lookup timed out. Enter your address instead.',
    };
  }
}

/**
 * Direct helper for live location detection with graceful fallback
 */
export async function detectRealTimeDeviceLocation(): Promise<DetectedLocationResult> {
  const res = await requestBrowserGeolocation();
  if (res.outcome === 'granted' && res.location) {
    return res.location;
  }
  const ip = await detectLocationByIp();
  return ip || getFallbackFromClientTimezone();
}
