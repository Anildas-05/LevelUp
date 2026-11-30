import { Bell, BookOpen, CalendarClock, Dumbbell, Flag } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { EmptyState } from '@/components/ui/EmptyState';
import { UpcomingItem } from '@/types/levelup';

interface UpcomingTimelineProps {
  items: UpcomingItem[];
  onCreateReminder: () => void;
  isEmpty?: boolean;
}

const TYPE_META: Record<
  UpcomingItem['type'],
  { icon: typeof Bell; colorClass: string; bgClass: string }
> = {
  Reminder: {
    icon: Bell,
    colorClass: 'text-[#34D399]',
    bgClass: 'bg-[#34D399]/12',
  },
  Deadline: {
    icon: Flag,
    colorClass: 'text-[#FBBF24]',
    bgClass: 'bg-[#FBBF24]/12',
  },
  Workout: {
    icon: Dumbbell,
    colorClass: 'text-[#FB7185]',
    bgClass: 'bg-[#FB7185]/12',
  },
  Learning: {
    icon: BookOpen,
    colorClass: 'text-[#A78BFA]',
    bgClass: 'bg-[#A78BFA]/12',
  },
};

export function UpcomingTimeline({
  items,
  onCreateReminder,
  isEmpty = false,
}: UpcomingTimelineProps) {
  const visibleItems = isEmpty ? [] : items;

  return (
    <Card className="flex flex-col p-4 sm:p-5">
      <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-3.5">
        <div>
          <h3 className="text-sm font-semibold text-[var(--text-primary)]">
            Upcoming
          </h3>
          <p className="mt-0.5 text-xs text-[var(--text-muted)]">
            Reminders, deadlines, workouts & study
          </p>
        </div>
        <button
          type="button"
          onClick={onCreateReminder}
          className="text-xs font-medium text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)]"
        >
          + Reminder
        </button>
      </div>

      {visibleItems.length === 0 ? (
        <div className="pt-4">
          <EmptyState
            compact
            icon={CalendarClock}
            title="Nothing upcoming"
            description="Schedule a workout, study session, or deadline reminder."
            actionLabel="Create reminder"
            onAction={onCreateReminder}
          />
        </div>
      ) : (
        <ol className="relative mt-4 space-y-4">
          {visibleItems.map((item, idx) => {
            const meta = TYPE_META[item.type];
            const Icon = meta.icon;
            const isLast = idx === visibleItems.length - 1;

            return (
              <li key={item.id} className="relative flex items-start gap-3">
                {!isLast && (
                  <span
                    aria-hidden="true"
                    className="absolute top-7 left-3.5 h-[calc(100%-8px)] w-px bg-[var(--border-subtle)]"
                  />
                )}
                <div
                  className={`relative z-10 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${meta.bgClass} ${meta.colorClass}`}
                >
                  <Icon className="h-3.5 w-3.5" />
                </div>
                <div className="min-w-0 flex-1 pt-0.5">
                  <div className="flex items-center justify-between gap-2">
                    <p className="truncate text-xs font-medium text-[var(--text-primary)]">
                      {item.title}
                    </p>
                  </div>
                  <p className="mt-0.5 text-[11px] text-[var(--text-muted)]">
                    {item.timeLabel} · {item.type}
                  </p>
                </div>
              </li>
            );
          })}
        </ol>
      )}
    </Card>
  );
}
