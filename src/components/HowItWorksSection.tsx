import React from 'react';
import { MapPin, Sparkles, Newspaper, ArrowRight } from 'lucide-react';

export const HowItWorksSection: React.FC = () => {
  const steps = [
    {
      num: '01',
      title: 'You enter your address',
      detail: 'And what you care about — from housing zoning to school budgets, bike lanes, and property tax measures.',
      icon: MapPin,
      accent: 'text-[#e8563c]',
    },
    {
      num: '02',
      title: 'CivicSignal reads the agenda',
      detail: 'Directly from the official municipal source the second it is published, with no manual tagging or human delay.',
      icon: Sparkles,
      accent: 'text-[#2ba89c]',
    },
    {
      num: '03',
      title: 'You get your feed',
      detail: 'Plain English summaries matched directly to your neighborhood, always verified and linked to the legal record.',
      icon: Newspaper,
      accent: 'text-[#e8563c]',
    },
  ];

  return (
    <section 
      id="how-it-works-section"
      className="bg-[#f4f1ea] text-[#1c2430] py-20 px-4 sm:px-8 border-b border-[rgba(11,27,46,0.1)] transition-colors"
    >
      <div className="max-w-7xl mx-auto space-y-12">
        
        {/* Header */}
        <div className="max-w-3xl space-y-4">
          <div className="flex items-center gap-2">
            <span className="font-mono text-xs uppercase tracking-widest text-[#2ba89c] font-semibold bg-[#2ba89c]/10 px-2.5 py-1 rounded">
              How it works
            </span>
            <div className="h-px bg-[rgba(11,27,46,0.12)] flex-1 max-w-[80px]"></div>
          </div>

          <h2 className="font-fraunces text-3xl sm:text-4xl md:text-5xl font-medium text-[#1c2430] tracking-tight">
            Three steps, in this order.
          </h2>

          <p className="font-inter text-base sm:text-lg text-[#5c6b7f] leading-relaxed">
            No endless scrolling through municipal PDF repositories. Just the legislative decisions that change your everyday surroundings.
          </p>
        </div>

        {/* 3 Columns divided by thin vertical rules */}
        <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-[rgba(11,27,46,0.12)] bg-[#e8e3d6] rounded-2xl border border-[rgba(11,27,46,0.12)] overflow-hidden shadow-xs">
          {steps.map((step, idx) => {
            const Icon = step.icon;
            return (
              <div 
                key={step.num} 
                className="p-8 sm:p-10 flex flex-col justify-between space-y-6 hover:bg-[#e2ddd0] transition-colors"
              >
                <div className="space-y-4">
                  {/* Step Monospace Number */}
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-2xl sm:text-3xl font-semibold text-[#1c2430] bg-[#f4f1ea] px-3 py-1 rounded border border-[rgba(11,27,46,0.1)]">
                      {step.num}
                    </span>
                    <Icon className={`w-5 h-5 ${step.accent}`} />
                  </div>

                  {/* Bold short title */}
                  <h3 className="font-fraunces text-xl sm:text-2xl font-medium text-[#1c2430]">
                    {step.title}
                  </h3>

                  {/* One clear sentence */}
                  <p className="font-inter text-sm sm:text-base text-[#5c6b7f] leading-relaxed">
                    {step.detail}
                  </p>
                </div>

                <div className="pt-4 border-t border-[rgba(11,27,46,0.08)] flex items-center gap-1 text-xs font-mono text-[#5c6b7f]">
                  <span>Step {idx + 1} of 3</span>
                  <ArrowRight className="w-3.5 h-3.5 ml-auto text-[#2ba89c]" />
                </div>
              </div>
            );
          })}
        </div>

      </div>
    </section>
  );
};
