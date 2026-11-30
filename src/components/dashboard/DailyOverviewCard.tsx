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
    <Card className="flex flex-col justify-between p-4 sm:p-5 lg:col-span-2">
      <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4">
          <CircularProgress
            value={completion}
            size={84}
            strokeWidth={7}
            color="var(--accent-emerald)"
            label="Done"
          />
          <div>
            <p className="text-xs font-medium tracking-wider text-[var(--text-muted)] uppercase">
              Daily Overview
            </p>
            <h2 className="mt-1 text-lg font-semibold tracking-tight text-[var(--text-primary)]">
              {isEmpty
                ? 'Ready to start your day'
                : `${completion}% daily execution`}
            </h2>
            <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
              {isEmpty
                ? 'Add focus tasks or log a session to build today’s momentum.'
                : 'Balanced pace across coding, training, and project shipping.'}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-3 border-t border-[var(--border-subtle)] pt-4 sm:border-t-0 sm:border-l sm:pt-0 sm:pl-6">
          <div>
            <div className="flex items-center gap-1.5 text-[11px] text-[var(--text-muted)]">
              <CheckCircle2 className="h-3.5 w-3.5 text-[var(--accent-emerald)]" />
              <span>Tasks</span>
            </div>
            <p className="mt-1 text-base font-semibold text-[var(--text-primary)]">
              {completed}/{total}
            </p>
          </div>

          <div>
            <div className="flex items-center gap-1.5 text-[11px] text-[var(--text-muted)]">
              <Flame className="h-3.5 w-3.5 text-[var(--accent-amber)]" />
              <span>Streak</span>
            </div>
            <p className="mt-1 text-base font-semibold text-[var(--text-primary)]">
              {streak}d
            </p>
          </div>

          <div>
            <div className="flex items-center gap-1.5 text-[11px] text-[var(--text-muted)]">
              <TrendingUp className="h-3.5 w-3.5 text-[var(--accent-blue)]" />
              <span>Trend</span>
            </div>
            <p className="mt-1 text-xs font-semibold text-[var(--text-primary)] sm:text-sm">
              {isEmpty ? '—' : trend.split(' ')[0]}
            </p>
            {!isEmpty && (
              <p className="text-[10px] text-[var(--text-muted)]">vs last week</p>
            )}
          </div>
        </div>
      </div>
    </Card>
  );
}
