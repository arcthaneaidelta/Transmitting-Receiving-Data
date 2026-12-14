import React from 'react';

type BadgeTone = 'success' | 'warning' | 'error' | 'neutral' | 'brand';

const TONE_CLASSES: Record<BadgeTone, string> = {
  success: 'bg-[#DCE7DF] text-[#365D50] border-[#BBD2C3]',
  warning: 'bg-[#F5EFE2] text-[#8E6B32] border-[#E4D5B7]',
  error: 'bg-[#F6E8E7] text-[#9A4742] border-[#E6C5C3]',
  neutral: 'bg-[#EEF0EA] text-[#68736D] border-[#E3E7E0]',
  brand: 'bg-[#365D50] text-[#FFFFFF] border-[#365D50]',
};

export const StatusBadge: React.FC<{
  tone?: BadgeTone;
  dot?: boolean;
  children: React.ReactNode;
  className?: string;
}> = ({ tone = 'neutral', dot = false, children, className = '' }) => {
  const dotColor =
    tone === 'success'
      ? 'bg-[#438568]'
      : tone === 'warning'
      ? 'bg-[#B48B4E]'
      : tone === 'error'
      ? 'bg-[#B65F59]'
      : tone === 'brand'
      ? 'bg-[#DCE7DF]'
      : 'bg-[#929A94]';

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md text-[11px] font-medium border tabular-nums ${TONE_CLASSES[tone]} ${className}`}
    >
      {dot && <span className={`w-1.5 h-1.5 rounded-full ${dotColor}`} />}
      {children}
    </span>
  );
};
