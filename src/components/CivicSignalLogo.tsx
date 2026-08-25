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
  // Dimensions map
  const dimensions = {
    sm: { iconWidth: 26, iconHeight: 26, textSize: 'text-lg', gap: 'gap-2' },
    md: { iconWidth: 32, iconHeight: 32, textSize: 'text-xl sm:text-2xl', gap: 'gap-2.5' },
    lg: { iconWidth: 40, iconHeight: 40, textSize: 'text-2xl sm:text-3xl', gap: 'gap-3' },
    xl: { iconWidth: 52, iconHeight: 52, textSize: 'text-3xl sm:text-4xl', gap: 'gap-3.5' },
  }[size];

  // Text color based on variant
  const textColorClass =
    variant === 'light'
      ? 'text-[#f4f1ea]'
      : variant === 'dark'
      ? 'text-[#1c2430] dark:text-[#f4f1ea]'
      : 'text-[#f4f1ea]';

  return (
    <div className={`flex items-center select-none ${dimensions.gap} ${className}`}>
      {/* Official CivicSignal Wave Crest & Location Pin Symbol */}
      <div className="shrink-0 flex items-center justify-center">
        <svg
          width={dimensions.iconWidth}
          height={dimensions.iconHeight}
          viewBox="0 0 48 48"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-label="CivicSignal Logo Symbol"
        >
          {/* Outer Teal Wave Crest Arc */}
          <path
            d="M14 10C5 18 5 30 14 38"
            stroke="#2ba89c"
            strokeWidth="3.8"
            strokeLinecap="round"
          />

          {/* Inner Slate Wave Arc */}
          <path
            d="M22 12C15 18 15 30 22 36"
            stroke="#8b97a8"
            strokeWidth="3.8"
            strokeLinecap="round"
          />

          {/* Coral Signal / Map Pin Circular Ring */}
          <circle
            cx="32"
            cy="18"
            r="7"
            stroke="#e8563c"
            strokeWidth="3.8"
            strokeLinecap="round"
          />

          {/* Coral Signal Pin Tail Slash */}
          <path
            d="M27 27L22 35"
            stroke="#e8563c"
            strokeWidth="3.8"
            strokeLinecap="round"
          />
        </svg>
      </div>

      {/* Wordmark: CivicSignal in Fraunces */}
      {showText && (
        <span
          className={`font-fraunces font-medium tracking-tight leading-none ${dimensions.textSize} ${textColorClass}`}
        >
          CivicSignal
        </span>
      )}
    </div>
  );
};



