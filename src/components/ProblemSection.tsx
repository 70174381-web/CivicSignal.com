import React from 'react';
import { FileText, Video, EyeOff, Users, ArrowUpRight } from 'lucide-react';

export const ProblemSection: React.FC = () => {
  return (
    <section 
      id="problem-section"
      className="bg-[#f4f1ea] text-[#1c2430] py-20 px-4 sm:px-8 border-b border-[rgba(11,27,46,0.1)] transition-colors"
    >
      <div className="max-w-4xl mx-auto space-y-8">
        
        {/* Eyebrow in Coral & IBM Plex Mono */}
        <div className="flex items-center gap-2">
          <span className="font-mono text-xs uppercase tracking-widest text-[#e8563c] font-semibold bg-[#e8563c]/10 px-2.5 py-1 rounded">
            The problem
          </span>
          <div className="h-px bg-[rgba(11,27,46,0.12)] flex-1 max-w-[80px]"></div>
        </div>

        {/* Display Headline in Fraunces */}
        <h2 className="font-fraunces text-3xl sm:text-4xl md:text-5xl font-medium text-[#1c2430] leading-[1.15] tracking-tight">
          Public doesn't mean visible.
        </h2>

        {/* Editorial Body Text */}
        <div className="space-y-5 text-base sm:text-lg text-[#5c6b7f] font-inter leading-relaxed">
          <p>
            Every single month, municipal city councils and regional planning commissions approve multi-million dollar public contracts, rezoning initiatives, transit overhauls, and property tax assessments that directly reshape our streets and lives.
          </p>
          <p>
            By law, all of these records are technically “public.” But in reality, they are buried inside 300-page scanned PDF packets, unsearchable four-hour video streams with no timestamps, and dense legislative legal jargon designed by attorneys for attorneys.
          </p>
          <p className="font-medium text-[#1c2430]">
            Single-digit local voter turnout and empty public comment chambers are not caused by citizen apathy — they are caused by a catastrophic information distribution failure.
          </p>
        </div>

        {/* 3 Core Pain Point Pillars in Paper Dim cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 pt-4">
          <div className="p-5 bg-[#e8e3d6] rounded-xl border border-[rgba(11,27,46,0.1)] space-y-2.5">
            <div className="w-8 h-8 rounded bg-[#1c2430] text-[#f4f1ea] flex items-center justify-center">
              <FileText className="w-4 h-4 text-[#e8563c]" />
            </div>
            <h3 className="font-fraunces text-lg font-medium text-[#1c2430]">
              200+ Page Agenda PDFs
            </h3>
            <p className="text-xs font-inter text-[#5c6b7f] leading-relaxed">
              Crucial zoning changes and budget amendments are hidden under opaque docket labels like "Ordinance 24-819A".
            </p>
          </div>

          <div className="p-5 bg-[#e8e3d6] rounded-xl border border-[rgba(11,27,46,0.1)] space-y-2.5">
            <div className="w-8 h-8 rounded bg-[#1c2430] text-[#f4f1ea] flex items-center justify-center">
              <Video className="w-4 h-4 text-[#2ba89c]" />
            </div>
            <h3 className="font-fraunces text-lg font-medium text-[#1c2430]">
              4-Hour City Streams
            </h3>
            <p className="text-xs font-inter text-[#5c6b7f] leading-relaxed">
              Important neighborhood debates happen at 10 PM on a Tuesday, with no chapters, transcripts, or summaries.
            </p>
          </div>

          <div className="p-5 bg-[#e8e3d6] rounded-xl border border-[rgba(11,27,46,0.1)] space-y-2.5">
            <div className="w-8 h-8 rounded bg-[#1c2430] text-[#f4f1ea] flex items-center justify-center">
              <EyeOff className="w-4 h-4 text-[#e8563c]" />
            </div>
            <h3 className="font-fraunces text-lg font-medium text-[#1c2430]">
              Zero Proximity Filter
            </h3>
            <p className="text-xs font-inter text-[#5c6b7f] leading-relaxed">
              No city government portal tells you which item affects your exact street, your children’s school, or your property tax.
            </p>
          </div>
        </div>

      </div>
    </section>
  );
};
