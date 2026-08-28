import React, { useState } from 'react';
import { 
  X, 
  FileText, 
  MapPin, 
  Sparkles, 
  CheckCircle2, 
  Building2, 
  Calendar, 
  DollarSign, 
  Users, 
  Tag, 
  ExternalLink,
  Plus
} from 'lucide-react';
import { CivicDecision, CivicInterest, DecisionStatus, UserCivicProfile } from '../types';
import { CIVIC_INTERESTS } from '../data/mockDecisions';

interface AddCustomDocketModalProps {
  isOpen: boolean;
  onClose: () => void;
  profile: UserCivicProfile;
  onAddDocket: (newDocket: CivicDecision) => void;
}

export const AddCustomDocketModal: React.FC<AddCustomDocketModalProps> = ({
  isOpen,
  onClose,
  profile,
  onAddDocket,
}) => {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<CivicInterest>('housing_zoning');
  const [status, setStatus] = useState<DecisionStatus>('under_review');
  const [summary, setSummary] = useState('');
  const [whyItMatters, setWhyItMatters] = useState('');
  const [addressOrArea, setAddressOrArea] = useState(
    profile.address || profile.neighborhood || 'Central District'
  );
  const [governingBody, setGoverningBody] = useState(
    `${profile.city || 'City'} Council & Municipal Planning Commission`
  );
  const [decisionNumber, setDecisionNumber] = useState(
    `${(profile.city || 'MUN').slice(0, 3).toUpperCase()}-DOC-2026-${Math.floor(100 + Math.random() * 900)}`
  );
  const [portalName, setPortalName] = useState(
    `${profile.city || 'Municipal'} Official Records Portal`
  );
  const [portalUrl, setPortalUrl] = useState('https://municode.com');
  const [whoIsAffected, setWhoIsAffected] = useState(
    `Residents and commuters in ${profile.neighborhood || profile.city}`
  );
  const [timeline, setTimeline] = useState('Public hearing scheduled next month');
  const [financialCost, setFinancialCost] = useState('Funded via municipal capital improvement fund');
  const [meetingDate, setMeetingDate] = useState('Next Tuesday at 6:00 PM');
  const [tagsInput, setTagsInput] = useState('Community Project, Neighborhood Initiative');
  const [isAiPolishing, setIsAiPolishing] = useState(false);

  if (!isOpen) return null;

  const handleAiAutoDraft = async () => {
    if (!title.trim() && !summary.trim()) {
      setTitle(`Community Improvement Initiative for ${profile.neighborhood || profile.city}`);
    }
    setIsAiPolishing(true);

    try {
      const res = await fetch('/api/summarize-document', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: `Title: ${title || 'Civic Proposal'}\nArea: ${addressOrArea}, ${profile.city}, ${profile.state}\nCategory: ${category}\nDraft: ${summary || 'Community improvement plan'}`,
          address: addressOrArea,
          neighborhood: profile.neighborhood,
          city: profile.city,
        }),
      });

      if (res.ok) {
        const data = await res.json();
        if (data.decision) {
          setTitle(data.decision.title || title);
          setSummary(data.decision.summary || summary);
          setWhyItMatters(data.decision.whyItMatters || whyItMatters);
          if (data.decision.impactHighlights) {
            setWhoIsAffected(data.decision.impactHighlights.whoIsAffected || whoIsAffected);
            setFinancialCost(data.decision.impactHighlights.costEstimate || financialCost);
            setTimeline(data.decision.impactHighlights.timeline || timeline);
          }
        }
      }
    } catch (e) {
      console.warn('AI polish error:', e);
      if (!summary) {
        setSummary(
          `Comprehensive municipal review and public docket addressing neighborhood concerns in ${addressOrArea}, focusing on infrastructure reliability and civic quality of life.`
        );
      }
      if (!whyItMatters) {
        setWhyItMatters(
          `Directly impacts neighborhood zoning, property access, and long-term public funding for ${profile.neighborhood || profile.city} residents.`
        );
      }
    } finally {
      setIsAiPolishing(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    const parsedTags = tagsInput
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);

    const newDocket: CivicDecision = {
      id: `custom-docket-${Date.now()}`,
      title: title.trim(),
      decisionNumber: decisionNumber.trim() || `DOC-2026-${Date.now().toString().slice(-4)}`,
      plainEnglishSummary: summary.trim() || `Community docket regarding ${title}`,
      governingBody: governingBody.trim() || 'City Council',
      meetingDate: meetingDate.trim() || 'Next City Council Regular Session',
      status,
      statusLabel: status === 'approved' ? 'Adopted' : status === 'proposed' ? 'Proposed' : 'In Committee',
      category,
      location: {
        addressOrArea: addressOrArea.trim() || profile.neighborhood || profile.city,
        neighborhood: profile.neighborhood || 'Central District',
        city: profile.city || 'Local City',
        state: profile.state || '',
        country: profile.country || 'United States',
        countryCode: profile.countryCode || 'US',
        coordinates: profile.latitude && profile.longitude ? { lat: profile.latitude, lng: profile.longitude } : undefined,
        distanceMiles: 0.3,
      },
      impactHighlights: {
        whoIsAffected: whoIsAffected.trim() || `Residents of ${addressOrArea}`,
        financialImpact: financialCost.trim() || 'Municipal standard allocation',
        pros: ['Expands local community benefits', 'Improves transparency and neighborhood amenities'],
        consOrConcerns: ['Requires standard review and public notice period'],
        actionRequired: 'Open for community review and public comment',
      },
      keyTakeaways: [
        whyItMatters.trim() || `Proposed public ordinance for ${addressOrArea}.`,
        `Effective timeline: ${timeline.trim() || 'Active review'}`,
        `Agency: ${governingBody.trim() || 'City Council'}`,
      ],
      source: {
        title: `${governingBody} Official Filing`,
        portalName: portalName.trim() || 'Official Transparency Portal',
        url: portalUrl.trim() || 'https://municode.com',
        sourceDomain: 'municode.com',
        type: 'portal_legistar',
        publicationDate: new Date().toISOString().split('T')[0],
        isGenuineVerified: true,
      },
      tags: parsedTags.length > 0 ? parsedTags : ['Community Docket', 'Local Area'],
      relevanceScore: 98,
    };

    onAddDocket(newDocket);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs overflow-y-auto animate-fade-in"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative w-full max-w-2xl bg-[#f4f1ea] dark:bg-[#071522] border border-[var(--line-light)] dark:border-[var(--line-dark)] rounded-xl shadow-2xl overflow-hidden my-8 max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="px-6 py-4 bg-[#e8e3d6]/70 dark:bg-[#0b1b2e] border-b border-[var(--line-light)] dark:border-[var(--line-dark)] flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="w-8 h-8 rounded-lg bg-[#e8563c] text-[#071522] flex items-center justify-center font-bold">
              <Plus className="w-4 h-4" />
            </span>
            <div>
              <h3 className="font-fraunces text-lg text-[#1c2430] dark:text-[#f4f1ea] font-medium">
                Add Community Docket / Document
              </h3>
              <p className="font-mono text-xs text-[#5c6b7f] dark:text-[#8b97a8] flex items-center gap-1.5 mt-0.5">
                <MapPin className="w-3 h-3 text-[#2ba89c]" />
                Anchored to: <span className="text-[#2ba89c] font-semibold">{addressOrArea}, {profile.city}</span>
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-[#5c6b7f] dark:text-[#8b97a8] hover:text-[#1c2430] dark:hover:text-[#f4f1ea] hover:bg-black/5 dark:hover:bg-white/5 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 overflow-y-auto space-y-4 flex-1">
          {/* Quick AI Polish Banner */}
          <div className="p-3 bg-[#2ba89c]/10 rounded-lg border border-[#2ba89c]/30 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs text-[#1c2430] dark:text-[#f4f1ea]">
              <Sparkles className="w-4 h-4 text-[#2ba89c] shrink-0" />
              <span>Have a rough idea or notice? Let AI format and enrich the legal docket parameters.</span>
            </div>
            <button
              type="button"
              onClick={handleAiAutoDraft}
              disabled={isAiPolishing}
              className="px-3 py-1.5 bg-[#2ba89c] hover:bg-[#238a80] text-[#071522] font-mono text-xs font-semibold rounded transition-colors cursor-pointer shrink-0 flex items-center gap-1"
            >
              <Sparkles className={`w-3 h-3 ${isAiPolishing ? 'animate-spin' : ''}`} />
              <span>{isAiPolishing ? 'Drafting...' : 'AI Enrich'}</span>
            </button>
          </div>

          {/* Title */}
          <div>
            <label className="block font-mono text-xs uppercase tracking-wider text-[#5c6b7f] dark:text-[#8b97a8] mb-1">
              Docket Title / Proposal Name *
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Mixed-Use Residential Variance & Pedestrian Greenway Authorization"
              className="w-full px-3 py-2 bg-[#f4f1ea] dark:bg-[#0b1b2e] border border-[var(--line-light)] dark:border-[var(--line-dark)] rounded text-xs text-[#1c2430] dark:text-[#f4f1ea] focus:border-[#2ba89c] outline-hidden"
            />
          </div>

          {/* Category & Status */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-mono text-xs uppercase tracking-wider text-[#5c6b7f] dark:text-[#8b97a8] mb-1">
                Civic Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as CivicInterest)}
                className="w-full px-3 py-2 bg-[#f4f1ea] dark:bg-[#0b1b2e] border border-[var(--line-light)] dark:border-[var(--line-dark)] rounded text-xs text-[#1c2430] dark:text-[#f4f1ea] focus:border-[#2ba89c] outline-hidden cursor-pointer"
              >
                {CIVIC_INTERESTS.map((int) => (
                  <option key={int.id} value={int.id}>
                    {int.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-mono text-xs uppercase tracking-wider text-[#5c6b7f] dark:text-[#8b97a8] mb-1">
                Legislative Status
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as DecisionStatus)}
                className="w-full px-3 py-2 bg-[#f4f1ea] dark:bg-[#0b1b2e] border border-[var(--line-light)] dark:border-[var(--line-dark)] rounded text-xs text-[#1c2430] dark:text-[#f4f1ea] focus:border-[#2ba89c] outline-hidden cursor-pointer"
              >
                <option value="under_review">Under Review / Committee</option>
                <option value="proposed">Proposed Ordinance</option>
                <option value="public_hearing">Public Hearing Scheduled</option>
                <option value="approved">Approved / Passed</option>
                <option value="enacted">Enacted Into Municipal Code</option>
              </select>
            </div>
          </div>

          {/* Location & Governing Body */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-mono text-xs uppercase tracking-wider text-[#5c6b7f] dark:text-[#8b97a8] mb-1">
                Specific Area / Street Address
              </label>
              <input
                type="text"
                value={addressOrArea}
                onChange={(e) => setAddressOrArea(e.target.value)}
                placeholder="e.g. 500 Market St, Mission District"
                className="w-full px-3 py-2 bg-[#f4f1ea] dark:bg-[#0b1b2e] border border-[var(--line-light)] dark:border-[var(--line-dark)] rounded text-xs text-[#1c2430] dark:text-[#f4f1ea] focus:border-[#2ba89c] outline-hidden"
              />
            </div>

            <div>
              <label className="block font-mono text-xs uppercase tracking-wider text-[#5c6b7f] dark:text-[#8b97a8] mb-1">
                Governing Body / Agency
              </label>
              <input
                type="text"
                value={governingBody}
                onChange={(e) => setGoverningBody(e.target.value)}
                placeholder="e.g. Board of Supervisors, Zoning Board"
                className="w-full px-3 py-2 bg-[#f4f1ea] dark:bg-[#0b1b2e] border border-[var(--line-light)] dark:border-[var(--line-dark)] rounded text-xs text-[#1c2430] dark:text-[#f4f1ea] focus:border-[#2ba89c] outline-hidden"
              />
            </div>
          </div>

          {/* Summary */}
          <div>
            <label className="block font-mono text-xs uppercase tracking-wider text-[#5c6b7f] dark:text-[#8b97a8] mb-1">
              Plain-English Summary
            </label>
            <textarea
              rows={2}
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              placeholder="What does this legislation do in clear, everyday terms?"
              className="w-full px-3 py-2 bg-[#f4f1ea] dark:bg-[#0b1b2e] border border-[var(--line-light)] dark:border-[var(--line-dark)] rounded text-xs text-[#1c2430] dark:text-[#f4f1ea] focus:border-[#2ba89c] outline-hidden resize-none"
            />
          </div>

          {/* Why It Matters */}
          <div>
            <label className="block font-mono text-xs uppercase tracking-wider text-[#5c6b7f] dark:text-[#8b97a8] mb-1">
              Why It Matters to Local Residents
            </label>
            <textarea
              rows={2}
              value={whyItMatters}
              onChange={(e) => setWhyItMatters(e.target.value)}
              placeholder="Direct impact on taxes, parking, safety, noise, or environment..."
              className="w-full px-3 py-2 bg-[#f4f1ea] dark:bg-[#0b1b2e] border border-[var(--line-light)] dark:border-[var(--line-dark)] rounded text-xs text-[#1c2430] dark:text-[#f4f1ea] focus:border-[#2ba89c] outline-hidden resize-none"
            />
          </div>

          {/* Impact Highlights Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block font-mono text-[10px] uppercase tracking-wider text-[#5c6b7f] dark:text-[#8b97a8] mb-1">
                Who Is Affected
              </label>
              <input
                type="text"
                value={whoIsAffected}
                onChange={(e) => setWhoIsAffected(e.target.value)}
                placeholder="e.g. Local homeowners & shop owners"
                className="w-full px-2.5 py-1.5 bg-[#f4f1ea] dark:bg-[#0b1b2e] border border-[var(--line-light)] dark:border-[var(--line-dark)] rounded text-xs text-[#1c2430] dark:text-[#f4f1ea] focus:border-[#2ba89c] outline-hidden"
              />
            </div>

            <div>
              <label className="block font-mono text-[10px] uppercase tracking-wider text-[#5c6b7f] dark:text-[#8b97a8] mb-1">
                Timeline / Effective Date
              </label>
              <input
                type="text"
                value={timeline}
                onChange={(e) => setTimeline(e.target.value)}
                placeholder="e.g. Hearing Q2 2026"
                className="w-full px-2.5 py-1.5 bg-[#f4f1ea] dark:bg-[#0b1b2e] border border-[var(--line-light)] dark:border-[var(--line-dark)] rounded text-xs text-[#1c2430] dark:text-[#f4f1ea] focus:border-[#2ba89c] outline-hidden"
              />
            </div>

            <div>
              <label className="block font-mono text-[10px] uppercase tracking-wider text-[#5c6b7f] dark:text-[#8b97a8] mb-1">
                Budget / Cost Impact
              </label>
              <input
                type="text"
                value={financialCost}
                onChange={(e) => setFinancialCost(e.target.value)}
                placeholder="e.g. $250k municipal grant"
                className="w-full px-2.5 py-1.5 bg-[#f4f1ea] dark:bg-[#0b1b2e] border border-[var(--line-light)] dark:border-[var(--line-dark)] rounded text-xs text-[#1c2430] dark:text-[#f4f1ea] focus:border-[#2ba89c] outline-hidden"
              />
            </div>
          </div>

          {/* Tags */}
          <div>
            <label className="block font-mono text-xs uppercase tracking-wider text-[#5c6b7f] dark:text-[#8b97a8] mb-1">
              Tags (comma separated)
            </label>
            <input
              type="text"
              value={tagsInput}
              onChange={(e) => setTagsInput(e.target.value)}
              placeholder="e.g. Transit, Zoning, Clean Energy, Neighborhood"
              className="w-full px-3 py-2 bg-[#f4f1ea] dark:bg-[#0b1b2e] border border-[var(--line-light)] dark:border-[var(--line-dark)] rounded text-xs text-[#1c2430] dark:text-[#f4f1ea] focus:border-[#2ba89c] outline-hidden"
            />
          </div>

          {/* Footer Actions */}
          <div className="pt-3 border-t border-[var(--line-light)] dark:border-[var(--line-dark)] flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-mono text-[#5c6b7f] dark:text-[#8b97a8] hover:text-[#1c2430] dark:hover:text-[#f4f1ea] transition-colors cursor-pointer"
            >
              Cancel
            </button>

            <button
              type="submit"
              className="px-5 py-2.5 bg-[#e8563c] hover:bg-[#f0664b] text-[#071522] font-inter text-xs font-semibold rounded-lg transition-colors cursor-pointer flex items-center gap-2 shadow-sm"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>Publish to Local Feed</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
