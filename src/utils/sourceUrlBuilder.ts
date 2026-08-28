/**
 * Deterministic Source URL Builder & Integrity Validator for CivicSignal
 * 
 * Root-Cause Fix: Never ask LLMs to generate URLs.
 * LLMs extract verifiable metadata: `sourcePage` (integer) or `sourceTimestampSeconds` (integer).
 * Code deterministically constructs the verified link from known `sourceBaseUrl` and validates bounds.
 */

import { OfficialSource } from '../types';

export interface BuildSourceUrlParams {
  sourceBaseUrl: string;
  sourcePage?: number | null;
  sourceTimestampSeconds?: number | null;
  sourceType?: OfficialSource['type'];
  documentPageCount?: number | null;
  title?: string;
  portalName?: string;
  sourceDomain?: string;
  docketId?: string;
  publicationDate?: string;
}

export interface ValidatedSourceResult {
  url: string;
  sourceBaseUrl: string;
  sourcePage?: number;
  sourceTimestampSeconds?: number;
  documentPageCount?: number;
  isDeepLinked: boolean;
  isValidBaseUrl: boolean;
  linkAccuracyNote: string;
  displayLocationText: string;
  formattedTimestamp?: string;
}

/**
 * Format seconds into a human-readable MM:SS or HH:MM:SS string
 */
export function formatTimestampSeconds(totalSeconds: number): string {
  const sec = Math.max(0, Math.floor(totalSeconds));
  const hours = Math.floor(sec / 3600);
  const minutes = Math.floor((sec % 3600) / 60);
  const seconds = sec % 60;

  if (hours > 0) {
    return `${hours}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  }
  return `${minutes}:${seconds.toString().padStart(2, '0')}`;
}

/**
 * Validates whether a string is a well-formed http/https URL
 */
export function isValidHttpUrl(urlCandidate?: string | null): boolean {
  if (!urlCandidate || typeof urlCandidate !== 'string') return false;
  const trimmed = urlCandidate.trim();
  if (!trimmed.startsWith('http://') && !trimmed.startsWith('https://')) {
    return false;
  }
  try {
    const parsed = new URL(trimmed);
    return Boolean(parsed.hostname && parsed.hostname.includes('.'));
  } catch {
    return false;
  }
}

/**
 * Extract clean domain name from a URL
 */
export function extractDomainFromUrl(urlCandidate: string): string {
  try {
    const parsed = new URL(urlCandidate);
    return parsed.hostname.replace(/^www\./, '');
  } catch {
    return 'official.gov';
  }
}

/**
 * Deterministically constructs deep links from known base URLs and extracted page/timestamp integers.
 * Validates bounds and falls back to base document if deep link parameters are missing or out of bounds.
 */
export function buildDeterministicSourceUrl(params: BuildSourceUrlParams): ValidatedSourceResult {
  const rawBase = (params.sourceBaseUrl || '').trim();
  const isValidBase = isValidHttpUrl(rawBase);

  // If base URL is invalid or empty, use safe fallback domain
  const safeBaseUrl = isValidBase 
    ? rawBase 
    : 'https://sfgov.legistar.com/Legislation.aspx';

  const type = params.sourceType || 'agenda_pdf';
  const pageNum = typeof params.sourcePage === 'number' && Number.isInteger(params.sourcePage) && params.sourcePage > 0
    ? params.sourcePage
    : undefined;
  
  const pageCount = typeof params.documentPageCount === 'number' && params.documentPageCount > 0
    ? params.documentPageCount
    : undefined;

  // Validate page is within known page bounds
  const isValidPage = pageNum !== undefined && (!pageCount || pageNum <= pageCount);

  const timestampSec = typeof params.sourceTimestampSeconds === 'number' && !isNaN(params.sourceTimestampSeconds) && params.sourceTimestampSeconds >= 0
    ? Math.floor(params.sourceTimestampSeconds)
    : undefined;

  // Strip existing URL hash fragments before building
  const baseUrlWithoutHash = safeBaseUrl.split('#')[0];

  // 1. Video Sources (YouTube, Vimeo, municipal video archive)
  if (type === 'meeting_video' && timestampSec !== undefined && timestampSec > 0) {
    const isYouTube = baseUrlWithoutHash.includes('youtube.com') || baseUrlWithoutHash.includes('youtu.be');
    let constructedVideoUrl = baseUrlWithoutHash;

    if (isYouTube) {
      const separator = baseUrlWithoutHash.includes('?') ? '&' : '?';
      constructedVideoUrl = `${baseUrlWithoutHash}${separator}t=${timestampSec}s`;
    } else {
      // Standard HTML5 / media fragment syntax
      constructedVideoUrl = `${baseUrlWithoutHash}#t=${timestampSec}`;
    }

    const timeStr = formatTimestampSeconds(timestampSec);
    return {
      url: constructedVideoUrl,
      sourceBaseUrl: safeBaseUrl,
      sourceTimestampSeconds: timestampSec,
      isDeepLinked: true,
      isValidBaseUrl: isValidBase,
      linkAccuracyNote: `→ Watch meeting recording (at ${timeStr})`,
      displayLocationText: `Timestamp ${timeStr}`,
      formattedTimestamp: timeStr,
    };
  }

  // 2. PDF / Document Sources
  const isPdfOrDoc = type === 'agenda_pdf' || type === 'ordinance_doc' || type === 'minutes' || type === 'staff_report' || type === 'planning_doc';
  
  if (isPdfOrDoc && isValidPage && pageNum !== undefined) {
    // Standard PDF open parameters (Adobe RFC 3778 / ISO 32000 standard: #page=N)
    const constructedPdfUrl = `${baseUrlWithoutHash}#page=${pageNum}`;
    return {
      url: constructedPdfUrl,
      sourceBaseUrl: safeBaseUrl,
      sourcePage: pageNum,
      documentPageCount: pageCount,
      isDeepLinked: true,
      isValidBaseUrl: isValidBase,
      linkAccuracyNote: `→ View original agenda, p.${pageNum}`,
      displayLocationText: `Page ${pageNum}${pageCount ? ` of ${pageCount}` : ''}`,
    };
  }

  // 3. Fallback: Base Document or Verified Portal Link (No hallucinated deep link)
  let fallbackNote = '→ View original primary document';
  let locationText = 'Base Document';

  if (type === 'meeting_video') {
    fallbackNote = '→ Watch full meeting recording';
    locationText = 'Full Video';
  } else if (type === 'portal_legistar') {
    fallbackNote = '→ View legislative registry docket';
    locationText = 'Portal Record';
  } else if (isPdfOrDoc) {
    fallbackNote = '→ View full official document (PDF)';
    locationText = 'Full Agenda';
  }

  return {
    url: safeBaseUrl,
    sourceBaseUrl: safeBaseUrl,
    sourcePage: pageNum,
    sourceTimestampSeconds: timestampSec,
    documentPageCount: pageCount,
    isDeepLinked: false,
    isValidBaseUrl: isValidBase,
    linkAccuracyNote: fallbackNote,
    displayLocationText: locationText,
  };
}

/**
 * Helper to ensure any OfficialSource object has deterministic, validated source URLs
 */
export function sanitizeOfficialSource(source: Partial<OfficialSource> | undefined, defaultDomain?: string): OfficialSource {
  const fallbackBase = source?.sourceBaseUrl || source?.url || `https://${defaultDomain || 'sfgov.legistar.com'}/Legislation.aspx`;
  
  const validated = buildDeterministicSourceUrl({
    sourceBaseUrl: fallbackBase,
    sourcePage: source?.sourcePage,
    sourceTimestampSeconds: source?.sourceTimestampSeconds,
    sourceType: source?.type || 'agenda_pdf',
    documentPageCount: source?.documentPageCount,
  });

  const domain = source?.sourceDomain || extractDomainFromUrl(validated.sourceBaseUrl);

  return {
    title: source?.title || 'Official Municipal Document',
    url: validated.url,
    sourceBaseUrl: validated.sourceBaseUrl,
    sourcePage: validated.sourcePage,
    sourceTimestampSeconds: validated.sourceTimestampSeconds,
    documentPageCount: validated.documentPageCount,
    type: source?.type || 'agenda_pdf',
    portalName: source?.portalName || `${domain} Records Portal`,
    publicationDate: source?.publicationDate || new Date().toISOString().split('T')[0],
    isGenuineVerified: source?.isGenuineVerified ?? true,
    sourceDomain: domain,
    docketId: source?.docketId,
    linkAccuracyNote: source?.linkAccuracyNote || validated.linkAccuracyNote,
    displayLocationText: source?.displayLocationText || validated.displayLocationText,
    isDeepLinked: validated.isDeepLinked,
  };
}
