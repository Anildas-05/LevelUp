import { useMemo, useState } from 'react';
import { CalendarDays, ChevronLeft, ChevronRight } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import {
  buildFitnessCalendarMonth,
  CalendarDayStatus,
  FitnessAnalyticsSummary,
} from '@/utils/fitnessAnalytics';
import { WorkoutSessionRecord } from '@/types/levelup';

interface FitnessCalendarSectionProps {
  analytics: FitnessAnalyticsSummary;
  sessions: WorkoutSessionRecord[];
}

const STATUS_STYLE: Record<CalendarDayStatus, string> = {
  completed: 'border-[#34D399]/50 bg-[#34D399]/15 text-[#34D399]',
  planned: 'border-[#FB7185]/60 bg-[#FB7185]/15 text-[#FB7185]',
  rest: 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-muted)]',
  missed: 'border-[#FBBF24]/40 bg-[#FBBF24]/10 text-[#FBBF24]',
  future: 'border-[var(--border-subtle)]/60 bg-[var(--bg-card)] text-[var(--text-secondary)]',
};

export function FitnessCalendarSection({
  analytics,
  sessions,
}: FitnessCalendarSectionProps) {
  const [todayYear, todayMonth] = analytics.todayStr.split('-').map(Number);
  const [year, setYear] = useState(todayYear);
  const [monthIndex, setMonthIndex] = useState((todayMonth || 1) - 1);

  const monthLabel = new Date(Date.UTC(year, monthIndex, 1)).toLocaleDateString(
    'en-US',
    { month: 'long', year: 'numeric', timeZone: 'UTC' }
  );

  const { leadingEmpty, cells } = useMemo(
    () =>
      buildFitnessCalendarMonth({
        year,
        monthIndex,
        activeDays: analytics.activeDays,
        sessions,
        todayStr: analytics.todayStr,
      }),
    [year, monthIndex, analytics.activeDays, sessions, analytics.todayStr]
  );

  const counts = useMemo(() => {
    let completed = 0;
    let rest = 0;
    let missed = 0;
    for (const c of cells) {
      if (c.status === 'completed') completed += 1;
      else if (c.status === 'rest') rest += 1;
      else if (c.status === 'missed') missed += 1;
    }
    return { completed, rest, missed };
  }, [cells]);

  const shiftMonth = (delta: number) => {
    const dt = new Date(Date.UTC(year, monthIndex + delta, 1));
    setYear(dt.getUTCFullYear());
    setMonthIndex(dt.getUTCMonth());
  };

  return (
    <Card className="p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-subtle)] pb-4">
        <div>
          <div className="flex items-center gap-2">
            <CalendarDays className="h-4 w-4 text-[#FB7185]" />
            <h3 className="text-sm font-semibold text-[var(--text-primary)]">
              Training Calendar — {monthLabel}
            </h3>
          </div>
          <p className="mt-0.5 text-xs text-[var(--text-muted)]">
            {counts.completed} completed · {counts.rest} planned rest days (not counted as missed) · {counts.missed} missed
          </p>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => shiftMonth(-1)}
            className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-1.5 text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            aria-label="Previous month"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => shiftMonth(1)}
            className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-1.5 text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            aria-label="Next month"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Weekday Header */}
      <div className="mt-4 grid grid-cols-7 gap-1.5 text-center text-[11px] font-medium text-[var(--text-muted)]">
        <span>Mon</span>
        <span>Tue</span>
        <span>Wed</span>
        <span>Thu</span>
        <span>Fri</span>
        <span>Sat</span>
        <span>Sun</span>
      </div>

      {/* Days Grid */}
      <div className="mt-2 grid grid-cols-7 gap-1.5">
        {Array.from({ length: leadingEmpty }).map((_, idx) => (
          <div key={`pad-${idx}`} className="h-14 sm:h-16" />
        ))}
        {cells.map((cell) => (
          <div
            key={cell.date}
            title={`${cell.date}: ${cell.workoutTitle} (${cell.status})`}
            className={`flex h-14 flex-col justify-between rounded-lg border p-1.5 sm:h-16 sm:p-2 ${STATUS_STYLE[cell.status]}`}
          >
            <div className="flex items-center justify-between text-[11px] font-semibold">
              <span>{cell.dayNumber}</span>
              {cell.sessionMinutes && (
                <span className="hidden text-[10px] sm:inline">
                  {cell.sessionMinutes}m
                </span>
              )}
            </div>
            <span className="truncate text-[10px] opacity-90">
              {cell.status === 'rest' ? 'Rest' : cell.workoutTitle}
            </span>
          </div>
        ))}
      </div>

      {/* Legend */}
      <div className="mt-4 flex flex-wrap items-center gap-4 border-t border-[var(--border-subtle)] pt-3 text-[11px] text-[var(--text-muted)]">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-xs bg-[#34D399]" />
          Completed
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-xs bg-[#FB7185]" />
          Planned Today
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-xs border border-[var(--border-subtle)] bg-[var(--bg-surface)]" />
          Rest Day
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-xs bg-[#FBBF24]" />
          Missed
        </span>
      </div>
    </Card>
  );
}
