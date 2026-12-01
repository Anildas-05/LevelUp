import { CheckCircle2, Flame, TrendingUp } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { CircularProgress } from '@/components/ui/CircularProgress';
import { DailyOverviewStats } from '@/types/levelup';

interface DailyOverviewCardProps {
  stats: DailyOverviewStats;
  isEmpty?: boolean;
}

export function DailyOverviewCard({
  stats,
  isEmpty = false,
}: DailyOverviewCardProps) {
  const completion = isEmpty ? 0 : stats.completionPercent;
  const completed = isEmpty ? 0 : stats.tasksCompleted;
  const total = isEmpty ? 0 : stats.totalTasks;
  const streak = isEmpty ? 0 : stats.streakDays;
  const trend = isEmpty ? 'No baseline yet' : stats.weeklyTrendDelta;

  return (
    <Card className="animate-fade-up relative flex flex-col justify-between overflow-hidden bg-gradient-to-br from-[#34D399]/[0.07] via-[var(--bg-card)] to-[#60A5FA]/[0.07] p-5 sm:p-6 lg:col-span-2">
      <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-5">
          <div className="relative shrink-0">
            <div
              aria-hidden="true"
              className="animate-pulse-glow absolute -inset-2 rounded-full bg-[#34D399]/18 blur-md"
            />
            <div className="relative">
              <CircularProgress
                value={completion}
                size={92}
                strokeWidth={7}
                color="var(--accent-emerald)"
                label="Done"
              />
            </div>
          </div>
          <div>
            <p className="text-[11px] font-semibold tracking-wider text-[var(--accent-emerald)] uppercase">
              Daily Overview
            </p>
            <h2 className="mt-1 text-xl font-bold tracking-tight text-[var(--text-primary)]">
              {isEmpty
                ? 'Ready to start your day'
                : `${completion}% daily execution`}
            </h2>
            <p className="mt-1 max-w-md text-xs leading-relaxed text-[var(--text-secondary)]">
              {isEmpty
                ? 'Add focus tasks or log a session to build today’s momentum.'
                : 'Balanced pace across coding, training, and project shipping.'}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-3 sm:min-w-[280px]">
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]/75 p-3">
            <div className="flex items-center gap-1.5 text-[11px] text-[var(--text-muted)]">
              <CheckCircle2 className="h-3.5 w-3.5 text-[var(--accent-emerald)]" />
              <span>Tasks</span>
            </div>
            <p className="mt-1.5 text-lg font-bold text-[var(--text-primary)]">
              {completed}/{total}
            </p>
          </div>

          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]/75 p-3">
            <div className="flex items-center gap-1.5 text-[11px] text-[var(--text-muted)]">
              <Flame className="h-3.5 w-3.5 text-[var(--accent-amber)]" />
              <span>Streak</span>
            </div>
            <p className="mt-1.5 text-lg font-bold text-[var(--text-primary)]">
              {streak}d
            </p>
          </div>

          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]/75 p-3">
            <div className="flex items-center gap-1.5 text-[11px] text-[var(--text-muted)]">
              <TrendingUp className="h-3.5 w-3.5 text-[var(--accent-blue)]" />
              <span>Trend</span>
            </div>
            <p className="mt-1.5 text-sm font-bold text-[var(--text-primary)] sm:text-base">
              {isEmpty ? '—' : trend.split(' ')[0]}
            </p>
            {!isEmpty && (
              <p className="text-[10px] text-[var(--text-muted)]">active</p>
            )}
          </div>
        </div>
      </div>
    </Card>
  );
}
