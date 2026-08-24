import React from 'react';

interface CivicSignalLogoProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  showText?: boolean;
  className?: string;
  variant?: 'dark' | 'light' | 'auto';
}

export const CivicSignalLogo: React.FC<CivicSignalLogoProps> = ({
  size = 'md',
  showText = true,
  className = '',
  variant = 'auto',
}) => {
  // Dimensions
  const dimensions = {
    sm: { iconSize: 28, textSize: 'text-lg', gap: 'gap-2' },
    md: { iconSize: 36, textSize: 'text-2xl', gap: 'gap-2.5' },
    lg: { iconSize: 44, textSize: 'text-3xl sm:text-4xl', gap: 'gap-3.5' },
    xl: { iconSize: 56, textSize: 'text-4xl sm:text-5xl', gap: 'gap-4' },
  }[size];

  // Text color based on variant: Slate Blue on dark (#8EAEC6 / #7E9DB5), Ink Navy on light (#162737)
  const textColorClass =
    variant === 'light'
      ? 'text-[#162737]'
      : variant === 'dark'
      ? 'text-[#8EAEC6]'
      : 'text-[#162737] dark:text-[#8EAEC6]';

  return (
    <div className={`flex items-center select-none ${dimensions.gap} ${className}`}>
      {/* Exact Vector Reproduction of CivicSignal Wave Crest + Signal/Mic Icon */}
      <svg
        width={dimensions.iconSize}
        height={dimensions.iconSize}
        viewBox="0 0 100 100"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="shrink-0"
        aria-label="CivicSignal Logo"
      >
        {/* Outer Wave Crest: Wave Teal (#48C3B5) */}
        <path
          d="M24 28C14.5 39 14 57 24 70"
          stroke="#48C3B5"
          strokeWidth="6.5"
          strokeLinecap="round"
        />

        {/* Inner Wave Crest: Slate Teal (#66879F) */}
        <path
          d="M36 34C30 42 29.5 54 35.5 64"
          stroke="#66879F"
          strokeWidth="6.5"
          strokeLinecap="round"
        />

        {/* Signal / Pin Ring: Signal Red (#E84855) */}
        <circle
          cx="60"
          cy="44"
          r="15"
          stroke="#E84855"
          strokeWidth="7"
          fill="none"
        />

        {/* Signal / Pin Diagonal Slash: Signal Red (#E84855) */}
        <path
          d="M56 59L46 76"
          stroke="#E84855"
          strokeWidth="7"
          strokeLinecap="round"
        />
      </svg>

      {showText && (
        <span
          className={`font-poppins font-bold tracking-tight leading-none ${dimensions.textSize} ${textColorClass}`}
          style={{ letterSpacing: '-0.025em' }}
        >
          <span>Civic</span>
          <span className="font-extrabold">Signal</span>
        </span>
      )}
    </div>
  );
};
