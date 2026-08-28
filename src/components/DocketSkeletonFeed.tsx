import React from 'react';
import { Layers } from 'lucide-react';

interface DocketSkeletonFeedProps {
  count?: number;
  locationLabel?: string;
}

export const DocketSkeletonFeed: React.FC<DocketSkeletonFeedProps> = ({
  count = 3,
  locationLabel = 'your neighborhood',
}) => {
  return (
    <div className="space-y-4 animate-in fade-in duration-300">
      {/* Loading banner header */}
      <div className="p-3.5 bg-[#e8e3d6]/70 dark:bg-[#071522] border border-[rgba(11,27,46,0.1)] dark:border-[rgba(244,241,234,0.1)] rounded-xl flex items-center justify-between text-xs font-mono text-[#5c6b7f] dark:text-[#8b97a8]">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-[#2ba89c] animate-ping" />
          <span>Synchronizing verified municipal docket records for <strong className="text-[#1c2430] dark:text-[#f4f1ea]">{locationLabel}</strong>...</span>
        </div>
        <span className="text-[10px] hidden sm:inline">Official Registry Connect</span>
      </div>

      {Array.from({ length: count }).map((_, idx) => (
        <div
          key={idx}
          className="bg-[#fcfbf9] dark:bg-[#0b1b2e] border border-[rgba(11,27,46,0.1)] dark:border-[rgba(244,241,234,0.1)] rounded-xl p-5 sm:p-6 shadow-xs relative overflow-hidden"
        >
          {/* Shimmer overlay effect */}
          <div className="absolute inset-0 -translate-x-full animate-[shimmer_1.8s_infinite] bg-gradient-to-r from-transparent via-[rgba(43,168,156,0.06)] to-transparent pointer-events-none" />

          {/* Top metadata strip */}
          <div className="flex items-center justify-between gap-3 pb-3 mb-4 border-b border-[rgba(11,27,46,0.08)] dark:border-[rgba(244,241,234,0.08)]">
            <div className="flex items-center gap-2.5">
              <div className="h-5 w-24 bg-[#e8e3d6] dark:bg-[#162737] rounded-md animate-pulse" />
              <div className="h-4 w-28 bg-[#e8e3d6]/60 dark:bg-[#162737]/60 rounded animate-pulse" />
            </div>
            <div className="h-4 w-20 bg-[#e8e3d6]/60 dark:bg-[#162737]/60 rounded animate-pulse" />
          </div>

          {/* Title skeleton */}
          <div className="space-y-2 mb-4">
            <div className="h-6 w-11/12 bg-[#e8e3d6] dark:bg-[#162737] rounded animate-pulse" />
            <div className="h-6 w-3/4 bg-[#e8e3d6]/80 dark:bg-[#162737]/80 rounded animate-pulse" />
          </div>

          {/* Plain English summary skeleton */}
          <div className="space-y-2 mb-5 p-3.5 bg-[#f4f1ea]/80 dark:bg-[#071522]/80 rounded-lg border border-[rgba(11,27,46,0.05)] dark:border-[rgba(244,241,234,0.05)]">
            <div className="h-4 w-full bg-[#e8e3d6] dark:bg-[#162737] rounded animate-pulse" />
            <div className="h-4 w-5/6 bg-[#e8e3d6] dark:bg-[#162737] rounded animate-pulse" />
            <div className="h-4 w-2/3 bg-[#e8e3d6] dark:bg-[#162737] rounded animate-pulse" />
          </div>

          {/* Footer action buttons skeleton */}
          <div className="flex items-center justify-between gap-3 pt-3 border-t border-[rgba(11,27,46,0.08)] dark:border-[rgba(244,241,234,0.08)]">
            <div className="flex items-center gap-2">
              <div className="h-8 w-28 bg-[#e8e3d6] dark:bg-[#162737] rounded-lg animate-pulse" />
              <div className="h-8 w-24 bg-[#e8e3d6]/60 dark:bg-[#162737]/60 rounded-lg animate-pulse" />
            </div>
            <div className="h-8 w-32 bg-[#2ba89c]/20 rounded-lg animate-pulse" />
          </div>
        </div>
      ))}
    </div>
  );
};
