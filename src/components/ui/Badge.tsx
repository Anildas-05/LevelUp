import React from 'react';

export type BadgeTone = 'neutral' | 'emerald' | 'blue' | 'coral' | 'violet' | 'amber';

interface BadgeProps {
  children: React.ReactNode;
  tone?: BadgeTone;
  className?: string;
}

const TONE_CLASSES: Record<BadgeTone, string> = {
  neutral:
    'border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-secondary)]',
  emerald:
    'border-[#34D399]/25 bg-[#34D399]/10 text-[#34D399]',
  blue:
    'border-[#60A5FA]/25 bg-[#60A5FA]/10 text-[#60A5FA]',
  coral:
    'border-[#FB7185]/25 bg-[#FB7185]/10 text-[#FB7185]',
  violet:
    'border-[#A78BFA]/25 bg-[#A78BFA]/10 text-[#A78BFA]',
  amber:
    'border-[#FBBF24]/25 bg-[#FBBF24]/10 text-[#FBBF24]',
};

export function Badge({ children, tone = 'neutral', className = '' }: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[11px] font-medium leading-4 ${TONE_CLASSES[tone]} ${className}`}
    >
      {children}
    </span>
  );
}
