import React from 'react';
import { 
  Home, 
  Bus, 
  Coins, 
  GraduationCap, 
  ShieldAlert, 
  TreePine, 
  Store,
  Layers,
  ArrowDown
} from 'lucide-react';
import { CivicInterest } from '../types';

interface CategoriesSectionProps {
  selectedInterests: CivicInterest[];
  onToggleInterest: (interest: CivicInterest) => void;
  onSelectAll: () => void;
}

export const CategoriesSection: React.FC<CategoriesSectionProps> = ({
  selectedInterests,
  onToggleInterest,
  onSelectAll,
}) => {
  const categories: { id: CivicInterest; label: string; icon: any; count: number; desc: string }[] = [
    {
      id: 'housing_zoning',
      label: 'Housing & Zoning',
      icon: Home,
      count: 24,
      desc: 'Rezoning dockets, tenant protections, ADU rules, and mixed-use development permits.',
    },
    {
      id: 'transit_streets',
      label: 'Transit & Streets',
      icon: Bus,
      count: 18,
      desc: 'Protected bike lanes, bus priority lanes, traffic calming speed tables, and parking rates.',
    },
    {
      id: 'budget_taxes',
      label: 'Budget & Taxes',
      icon: Coins,
      count: 12,
      desc: 'Municipal bond issuances, property assessment appeals, and public contract allocations.',
    },
    {
      id: 'schools_youth',
      label: 'Schools & Youth',
      icon: GraduationCap,
      count: 9,
      desc: 'School board dockets, classroom modernizations, and after-school community centers.',
    },
    {
      id: 'public_safety',
      label: 'Public Safety',
      icon: ShieldAlert,
      count: 14,
      desc: 'Police oversight hearings, emergency response facilities, and fire safety codes.',
    },
    {
      id: 'parks_environment',
      label: 'Parks & Climate',
      icon: TreePine,
      count: 11,
      desc: 'Urban canopy plantings, stormwater retention basins, and park recreation upgrades.',
    },
    {
      id: 'business_licensing',
      label: 'Small Business & Other',
      icon: Store,
      count: 15,
      desc: 'Commercial facade grants, outdoor dining parklets, and liquor/business licenses.',
    },
  ];

  return (
    <section 
      id="categories-section"
      className="bg-[#f4f1ea] text-[#1c2430] py-20 px-4 sm:px-8 border-b border-[rgba(11,27,46,0.1)] transition-colors"
    >
      <div className="max-w-7xl mx-auto space-y-10">
        
        {/* Header & Controls */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="max-w-2xl space-y-4">
            <div className="flex items-center gap-2">
              <span className="font-mono text-xs uppercase tracking-widest text-[#2ba89c] font-semibold bg-[#2ba89c]/10 px-2.5 py-1 rounded">
                Track what matters to you
              </span>
              <div className="h-px bg-[rgba(11,27,46,0.12)] flex-1 max-w-[80px]"></div>
            </div>

            <h2 className="font-fraunces text-3xl sm:text-4xl md:text-5xl font-medium text-[#1c2430] tracking-tight">
              Pick what you want to hear about.
            </h2>

            <p className="font-inter text-base text-[#5c6b7f] leading-relaxed">
              Filter out the noise. Toggle any civic category to customize your neighborhood radar feed in real-time.
            </p>
          </div>

          {/* Quick select all toggle */}
          <button
            type="button"
            onClick={onSelectAll}
            className="font-mono text-xs text-[#2ba89c] hover:underline cursor-pointer flex items-center gap-1.5 self-start md:self-auto bg-[#e8e3d6] px-4 py-2 rounded-full border border-[rgba(11,27,46,0.1)] transition-colors"
          >
            <Layers className="w-3.5 h-3.5" />
            <span>Select all topics ({selectedInterests.length}/{categories.length})</span>
          </button>
        </div>

        {/* Pill-shaped chips: Housing, Transit, Budget, Schools, Safety, Other — subtle teal border/background on hover */}
        <div className="flex flex-wrap gap-3 pt-2">
          {categories.map((cat) => {
            const isSelected = selectedInterests.includes(cat.id);
            const Icon = cat.icon;
            return (
              <button
                key={cat.id}
                id={`cat-chip-${cat.id}`}
                type="button"
                onClick={() => onToggleInterest(cat.id)}
                className={`group flex items-center gap-2.5 px-5 py-3 rounded-full font-inter text-sm transition-all cursor-pointer border ${
                  isSelected
                    ? 'bg-[#2ba89c]/15 text-[#2ba89c] border-[#2ba89c] font-semibold shadow-xs'
                    : 'bg-[#e8e3d6] text-[#1c2430] border-[rgba(11,27,46,0.12)] hover:border-[#2ba89c] hover:bg-[#2ba89c]/10'
                }`}
              >
                <Icon className={`w-4 h-4 ${isSelected ? 'text-[#2ba89c]' : 'text-[#5c6b7f] group-hover:text-[#2ba89c]'}`} />
                <span>{cat.label}</span>
                <span className={`font-mono text-xs px-2 py-0.5 rounded-full ${
                  isSelected ? 'bg-[#2ba89c] text-[#071522] font-bold' : 'bg-[#f4f1ea] text-[#5c6b7f]'
                }`}>
                  {cat.count}
                </span>
                {isSelected && <span className="text-xs text-[#2ba89c]">✓</span>}
              </button>
            );
          })}
        </div>

        {/* Interactive hint to explore live feed */}
        <div className="p-4 bg-[#e8e3d6] rounded-xl border border-[rgba(11,27,46,0.1)] flex items-center justify-between gap-4 text-xs font-mono text-[#5c6b7f]">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-[#e8563c]"></span>
            <span>Live interactive docket feed loaded below • Showing {selectedInterests.length} selected topics</span>
          </div>
          <a
            href="#live-feed"
            className="text-[#2ba89c] font-semibold hover:underline flex items-center gap-1 shrink-0"
          >
            <span>Jump to Live Feed</span>
            <ArrowDown className="w-3 h-3" />
          </a>
        </div>

      </div>
    </section>
  );
};
