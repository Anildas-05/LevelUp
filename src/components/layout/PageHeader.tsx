import React from 'react';
import { Badge, BadgeTone } from '@/components/ui/Badge';

interface PageHeaderProps {
  title: string;
  description: string;
  badge?: string;
  badgeTone?: BadgeTone;
  actions?: React.ReactNode;
}

export function PageHeader({
  title,
  description,
  badge,
  badgeTone = 'neutral',
  actions,
}: PageHeaderProps) {
  return (
    <div className="flex flex-col gap-3 border-b border-[var(--border-subtle)] pb-5 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <div className="flex items-center gap-2.5">
          <h1 className="text-xl font-semibold tracking-tight text-[var(--text-primary)] sm:text-2xl">
            {title}
          </h1>
          {badge && <Badge tone={badgeTone}>{badge}</Badge>}
        </div>
        <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)] sm:text-sm">
          {description}
        </p>
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}
