import React from 'react';

export const DatumLogo: React.FC<{ size?: 'sm' | 'md' | 'lg'; showSubtitle?: boolean }> = ({
  size = 'md',
  showSubtitle = false,
}) => {
  const iconSize = size === 'sm' ? 22 : size === 'lg' ? 36 : 26;
  return (
    <div className="flex items-center gap-2.5 select-none">
      <svg
        width={iconSize}
        height={iconSize}
        viewBox="0 0 32 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <rect x="2" y="2" width="28" height="28" rx="7" fill="#365D50" />
        <path
          d="M8 16H12.5L15 10.5L18.5 21.5L21 16H24"
          stroke="#F5F6F2"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="8" cy="16" r="1.5" fill="#DCE7DF" />
        <circle cx="24" cy="16" r="1.5" fill="#DCE7DF" />
      </svg>
      <div className="flex flex-col leading-none">
        <span
          className={`font-display font-semibold tracking-tight text-[#222B29] ${
            size === 'lg' ? 'text-xl' : size === 'sm' ? 'text-sm' : 'text-base'
          }`}
        >
          DATUM
        </span>
        {showSubtitle && (
          <span className="text-[10px] font-mono uppercase tracking-widest text-[#68736D] mt-0.5">
            Data Acquisition &amp; Bus Analysis
          </span>
        )}
      </div>
    </div>
  );
};
