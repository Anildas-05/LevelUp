import React from 'react';
import { Sparkles } from 'lucide-react';
import { Badge, BadgeTone } from '@/components/ui/Badge';
import { AnimeEmblem, EmblemVariant } from '@/components/brand/AnimeEmblem';

interface PageHeaderProps {
  title: string;
  description: string;
  badge?: string;
  badgeTone?: BadgeTone;
  actions?: React.ReactNode;
  emblem?: EmblemVariant;
}

function inferEmblem(badgeTone: BadgeTone, title: string): EmblemVariant {
  const lower = title.toLowerCase();
  if (badgeTone === 'blue' || lower.includes('dsa')) return 'dsa';
  if (badgeTone === 'coral' || lower.includes('fitness')) return 'fitness';
  if (badgeTone === 'amber' || lower.includes('project') || lower.includes('placement')) return 'projects';
  if (badgeTone === 'violet' || lower.includes('skill')) return 'skills';
  if (lower.includes('streak') || lower.includes('achievement')) return 'streak';
  return 'rank';
}

const HEADER_GLOW: Record<BadgeTone, string> = {
  neutral: 'from-[#34D399]/10 via-transparent to-[#60A5FA]/10',
  emerald: 'from-[#34D399]/15 via-transparent to-[#60A5FA]/10',
  blue: 'from-[#60A5FA]/16 via-transparent to-[#A78BFA]/10',
  coral: 'from-[#FB7185]/16 via-transparent to-[#FBBF24]/10',
  violet: 'from-[#A78BFA]/16 via-transparent to-[#60A5FA]/10',
  amber: 'from-[#FBBF24]/16 via-transparent to-[#34D399]/10',
};

export function PageHeader({
  title,
  description,
  badge,
  badgeTone = 'neutral',
  actions,
  emblem,
}: PageHeaderProps) {
  const variant = emblem ?? inferEmblem(badgeTone, title);

  return (
    <div
      className={`animate-fade-up relative overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-gradient-to-r ${HEADER_GLOW[badgeTone]} bg-[var(--bg-card)] p-5 backdrop-blur-md sm:p-6`}
      style={{ boxShadow: 'var(--shadow-card)' }}
    >
      <div className="relative z-10 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-4">
          <div className="animate-float-slow hidden sm:block">
            <AnimeEmblem variant={variant} size="md" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="text-xl font-bold tracking-tight text-[var(--text-primary)] sm:text-2xl">
                {title}
              </h1>
              {badge && (
                <Badge tone={badgeTone}>
                  <Sparkles className="h-3 w-3" />
                  {badge}
                </Badge>
              )}
            </div>
            <p className="mt-1.5 max-w-2xl text-xs leading-relaxed text-[var(--text-secondary)] sm:text-sm">
              {description}
            </p>
          </div>
        </div>
        {actions && (
          <div className="flex flex-wrap items-center gap-2.5">{actions}</div>
        )}
      </div>
    </div>
  );
}
