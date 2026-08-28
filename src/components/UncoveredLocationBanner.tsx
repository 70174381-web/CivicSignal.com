import React, { useState } from 'react';
import { Mail, Check, Bell, MapPin, Sparkles, ArrowRight } from 'lucide-react';
import { COUNTRIES_AND_CITIES } from '../data/locationData';

interface UncoveredLocationBannerProps {
  detectedCity: string;
  detectedCountry?: string;
  onSelectSampleCity: (cityId: string, cityName: string, countryCode: string) => void;
}

export const UncoveredLocationBanner: React.FC<UncoveredLocationBannerProps> = ({
  detectedCity,
  detectedCountry,
  onSelectSampleCity,
}) => {
  const [email, setEmail] = useState('');
  const [isSubmitted, setIsSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (email.trim() && email.includes('@')) {
      setIsSubmitted(true);
      try {
        const stored = JSON.parse(localStorage.getItem('civicsignal_waitlist_emails') || '[]');
        stored.push({ email, city: detectedCity, country: detectedCountry, date: new Date().toISOString() });
        localStorage.setItem('civicsignal_waitlist_emails', JSON.stringify(stored));
      } catch (err) {
        // Safe storage error handling
      }
    }
  };

  const sampleCities = [
    { id: 'us-sf', name: 'San Francisco, CA', code: 'US' },
    { id: 'us-nyc', name: 'New York City, NY', code: 'US' },
    { id: 'us-chi', name: 'Chicago, IL', code: 'US' },
    { id: 'us-atx', name: 'Austin, TX', code: 'US' },
    { id: 'pk-lhr', name: 'Lahore (Niaz Beg)', code: 'PK' },
    { id: 'uk-lon', name: 'London, UK', code: 'GB' },
  ];

  return (
    <div
      id="uncovered-location-state"
      className="bg-[#e8e3d6] dark:bg-[#071522] border border-[#2ba89c]/40 rounded-2xl p-6 sm:p-8 text-center max-w-2xl mx-auto my-6 shadow-md transition-colors"
    >
      <div className="w-12 h-12 rounded-xl bg-[#2ba89c]/20 text-[#2ba89c] flex items-center justify-center mx-auto mb-4 border border-[#2ba89c]/30">
        <Bell className="w-6 h-6 animate-bounce" />
      </div>

      <h3 className="font-fraunces text-xl sm:text-2xl text-[#1c2430] dark:text-[#f4f1ea] font-medium mb-2">
        CivicSignal doesn't cover <span className="text-[#e8563c]">{detectedCity || 'this jurisdiction'}</span> yet
      </h3>

      <p className="font-inter text-xs sm:text-sm text-[#5c6b7f] dark:text-[#8b97a8] max-w-lg mx-auto mb-6 leading-relaxed">
        Our civic intelligence engine is actively expanding official legislative coverage. Want to be notified the moment verified council agendas and ordinances for <strong className="text-[#1c2430] dark:text-[#f4f1ea]">{detectedCity}</strong> go live?
      </p>

      {/* Email Capture Form */}
      {isSubmitted ? (
        <div className="p-4 bg-[#2ba89c]/15 text-[#2ba89c] rounded-xl border border-[#2ba89c]/30 flex items-center justify-center gap-2 max-w-md mx-auto mb-6 font-mono text-xs">
          <Check className="w-4 h-4 text-[#2ba89c] shrink-0" />
          <span>You're on the list! We'll notify you as soon as {detectedCity} is indexed.</span>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row items-center gap-2 max-w-md mx-auto mb-6">
          <div className="relative w-full">
            <Mail className="w-4 h-4 text-[#5c6b7f] dark:text-[#8b97a8] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              id="notify-email-input"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email for updates..."
              className="w-full pl-10 pr-4 py-2.5 bg-[#f4f1ea] dark:bg-[#0b1b2e] text-[#1c2430] dark:text-[#f4f1ea] text-xs rounded-xl border border-[rgba(11,27,46,0.15)] dark:border-[rgba(244,241,234,0.15)] focus:border-[#2ba89c] outline-hidden"
            />
          </div>
          <button
            id="notify-me-btn"
            type="submit"
            className="w-full sm:w-auto px-5 py-2.5 bg-[#2ba89c] hover:bg-[#34b7ab] text-[#071522] font-inter text-xs font-semibold rounded-xl transition-all cursor-pointer shrink-0 shadow-sm"
          >
            Notify Me
          </button>
        </form>
      )}

      {/* Alternate sample covered jurisdictions */}
      <div className="pt-4 border-t border-[rgba(11,27,46,0.1)] dark:border-[rgba(244,241,234,0.1)]">
        <span className="font-mono text-[11px] uppercase tracking-wider text-[#5c6b7f] dark:text-[#8b97a8] block mb-3">
          Explore Active Covered Jurisdictions in the Meantime:
        </span>
        <div className="flex flex-wrap items-center justify-center gap-2">
          {sampleCities.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => onSelectSampleCity(c.id, c.name.split(',')[0], c.code)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#f4f1ea] dark:bg-[#0b1b2e] hover:bg-[#2ba89c]/20 text-[#1c2430] dark:text-[#f4f1ea] text-xs font-inter rounded-lg border border-[rgba(11,27,46,0.12)] dark:border-[rgba(244,241,234,0.12)] hover:border-[#2ba89c] transition-all cursor-pointer"
            >
              <MapPin className="w-3 h-3 text-[#2ba89c]" />
              <span>{c.name}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
