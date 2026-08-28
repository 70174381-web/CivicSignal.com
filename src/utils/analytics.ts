/**
 * Google Analytics 4 (gtag.js) Integration Utility for CivicSignal
 * Enables private real-time monitoring of website visitors, civic docket views,
 * searches, and engagement exclusively via your Google Analytics 4 Console.
 */

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

// Read Google Analytics Measurement ID from Vite environment (e.g. G-XXXXXXXXXX)
const GA_MEASUREMENT_ID: string =
  (typeof import.meta !== 'undefined' && (import.meta as any).env?.VITE_GA_MEASUREMENT_ID) || '';

let isInitialized = false;

/**
 * Initializes Google Analytics 4 (gtag.js).
 * When VITE_GA_MEASUREMENT_ID is supplied (e.g. in Settings or .env), loads the official
 * gtag script and connects telemetry directly to your private Google Analytics property.
 */
export function initGA(customId?: string): void {
  if (typeof window === 'undefined' || isInitialized) return;

  const measurementId = (customId || GA_MEASUREMENT_ID || '').trim();

  // Initialize dataLayer and gtag function
  window.dataLayer = window.dataLayer || [];
  window.gtag = function gtag() {
    // eslint-disable-next-line prefer-rest-params
    window.dataLayer?.push(arguments);
  };

  window.gtag('js', new Date());

  if (measurementId && measurementId.startsWith('G-')) {
    // Inject official Google Analytics script tag
    const script = document.createElement('script');
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(measurementId)}`;
    document.head.appendChild(script);

    // Configure GA4 with IP anonymization & secure cookie flags
    window.gtag('config', measurementId, {
      send_page_view: true,
      anonymize_ip: true,
      cookie_flags: 'SameSite=None;Secure',
    });
  }

  isInitialized = true;
}

/**
 * Track a pageview or major view change (e.g. Feed, Proximity Map, Saved Items)
 */
export function trackPageView(pagePath: string, pageTitle?: string): void {
  if (typeof window === 'undefined' || !window.gtag) return;

  const measurementId = GA_MEASUREMENT_ID;
  if (measurementId && measurementId.startsWith('G-')) {
    window.gtag('event', 'page_view', {
      page_path: pagePath,
      page_title: pageTitle || document.title,
    });
  }
}

/**
 * Generic event tracker for custom Google Analytics interactions
 */
export function trackEvent(eventName: string, params: Record<string, unknown> = {}): void {
  if (typeof window === 'undefined' || !window.gtag) return;

  const measurementId = GA_MEASUREMENT_ID;
  if (measurementId && measurementId.startsWith('G-')) {
    window.gtag('event', eventName, {
      ...params,
      timestamp: new Date().toISOString(),
    });
  }
}

// ---------------------------------------------------------------------------
// Civic Analytics Helpers (Dispatched to Google Analytics 4)
// ---------------------------------------------------------------------------

/**
 * Track when a user views a specific municipal decision detail
 */
export function trackDecisionView(decision: {
  id: string;
  title: string;
  category: string;
  decisionNumber: string;
  city?: string;
}): void {
  trackEvent('view_civic_decision', {
    event_category: 'Civic Dockets',
    decision_id: decision.id,
    decision_number: decision.decisionNumber,
    decision_title: decision.title,
    civic_category: decision.category,
    municipality: decision.city || 'San Francisco, CA',
  });
}

/**
 * Track when a user exports a decision summary to PDF for offline reading
 */
export function trackDecisionExportPdf(decision: {
  id: string;
  title: string;
  decisionNumber: string;
}): void {
  trackEvent('export_decision_pdf', {
    event_category: 'Offline Reading',
    event_label: decision.decisionNumber,
    decision_id: decision.id,
    decision_title: decision.title,
  });
}

/**
 * Track when a resident bookmarks or un-bookmarks a decision
 */
export function trackDecisionBookmark(decisionId: string, title: string, saved: boolean): void {
  trackEvent(saved ? 'bookmark_decision' : 'unbookmark_decision', {
    event_category: 'User Saved Decisions',
    decision_id: decisionId,
    decision_title: title,
  });
}

/**
 * Track search queries across municipal records
 */
export function trackSearchQuery(query: string, resultCount: number): void {
  trackEvent('search_civic_dockets', {
    event_category: 'Civic Search',
    search_term: query,
    result_count: resultCount,
  });
}

/**
 * Track resident location changes (City / Neighborhood)
 */
export function trackLocationChange(city: string, neighborhood: string, address?: string): void {
  trackEvent('set_resident_location', {
    event_category: 'Demographics & Proximity',
    city,
    neighborhood,
    has_full_address: Boolean(address && address.length > 0),
  });
}

/**
 * Track civic topic/category filtering
 */
export function trackTopicFilter(category: string, active: boolean): void {
  trackEvent('filter_civic_topic', {
    event_category: 'Topic Exploration',
    topic_category: category,
    filter_state: active ? 'selected' : 'unselected',
  });
}

/**
 * Track usage of the AI Document & Link Analyzer
 */
export function trackDocumentAnalysis(inputType: 'file' | 'link' | 'paste', charLength?: number): void {
  trackEvent('analyze_municipal_document', {
    event_category: 'Document Translation',
    input_type: inputType,
    document_length: charLength || 0,
  });
}

/**
 * Track questions asked to the AI Civic Assistant
 */
export function trackAskAiQuery(decisionId: string, questionLength: number): void {
  trackEvent('ask_ai_civic_question', {
    event_category: 'AI Civic Assistant',
    decision_id: decisionId,
    query_length: questionLength,
  });
}

/**
 * Track public comment drafting
 */
export function trackPublicCommentDrafted(decisionId: string, tone: string, stance: string): void {
  trackEvent('draft_public_comment', {
    event_category: 'Civic Action',
    decision_id: decisionId,
    comment_tone: tone,
    comment_stance: stance,
  });
}
