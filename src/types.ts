export type CivicInterest = 
  | 'housing_zoning'
  | 'transit_streets'
  | 'budget_taxes'
  | 'parks_environment'
  | 'schools_youth'
  | 'public_safety'
  | 'business_licensing'
  | 'infrastructure_utilities';

export interface CivicInterestOption {
  id: CivicInterest;
  label: string;
  icon: string;
  description: string;
  color: string;
}

export type DecisionStatus = 'approved' | 'proposed' | 'public_comment' | 'in_committee' | 'denied';

export interface OfficialSource {
  title: string;
  url: string; // Deterministically constructed and validated deep link or base doc URL
  sourceBaseUrl?: string; // Verified base URL stored at ingestion time (separate from LLM output)
  sourcePage?: number; // Integer: Page number in PDF/document where item appears (1-indexed)
  sourceTimestampSeconds?: number; // Integer: Seconds into meeting video/audio where item appears
  documentPageCount?: number; // Integer: Total page count if known
  sourceItemIdentifier?: string; // e.g. "Item #14", "Section 3.2"
  linkAccuracyNote?: string; // Plain-text explanation of link target (e.g. "→ view original agenda, p.12")
  displayLocationText?: string; // e.g. "Page 12", "Timestamp 14:32"
  isDeepLinked?: boolean; // True if deep-linked to exact page/timestamp, false if base doc fallback
  type: 'agenda_pdf' | 'meeting_video' | 'ordinance_doc' | 'minutes' | 'portal_legistar' | 'staff_report' | 'planning_doc';
  portalName: string;
  publicationDate: string;
  isGenuineVerified?: boolean;
  sourceDomain?: string;
  docketId?: string;
}

export interface CivicDecision {
  id: string;
  title: string;
  plainEnglishSummary: string;
  category: CivicInterest;
  governingBody: string;
  decisionNumber: string; // e.g. "ORD-2026-891" or "RES-24-102"
  status: DecisionStatus;
  statusLabel: string;
  voteTally?: {
    yes: number;
    no: number;
    abstain?: number;
    passed: boolean;
    details?: string;
  };
  meetingDate: string;
  effectiveDate?: string;
  publicCommentDeadline?: string;
  location: {
    addressOrArea: string;
    neighborhood: string;
    city: string;
    state: string;
    country?: string;
    countryCode?: string;
    coordinates?: { lat: number; lng: number };
    distanceMiles?: number;
  };
  impactHighlights: {
    whoIsAffected: string;
    financialImpact: string;
    pros: string[];
    consOrConcerns: string[];
    actionRequired?: string;
  };
  keyTakeaways: string[];
  source: OfficialSource;
  tags: string[];
  relevanceScore?: number; // 0 - 100 based on address and interests
}

export interface UserCivicProfile {
  country?: string;
  countryCode?: string;
  cityId?: string;
  address: string;
  neighborhood: string;
  city: string;
  state: string;
  interests: CivicInterest[];
  radiusMiles: number;
  statusFilter: DecisionStatus | 'all';
  searchQuery: string;
  language?: string;
  latitude?: number;
  longitude?: number;
  isAutoDetected?: boolean;
  detectedAt?: string;
  accuracyMeters?: number;
  locationSource?: 'gps' | 'ip' | 'cached' | 'manual';
}

export interface PublicCommentDraft {
  subject: string;
  body: string;
  talkingPoints: string[];
  recipientEmail?: string;
  recipientTitle?: string;
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  timestamp: string;
}
