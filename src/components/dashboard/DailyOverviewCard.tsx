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
    <Card className="animate-fade-up relative flex min-h-[290px] flex-col justify-between overflow-hidden bg-gradient-to-br from-[#34D399]/[0.08] via-[var(--bg-card)] to-[#60A5FA]/[0.08] p-5 sm:p-6">
      <div className="flex items-center justify-between gap-2">
        <div>
          <p className="text-[11px] font-semibold tracking-wider text-[var(--accent-emerald)] uppercase">
            Daily Overview
          </p>
          <h2 className="mt-1 text-lg font-bold tracking-tight text-[var(--text-primary)]">
            {isEmpty ? 'Ready to start' : `${completion}% executed`}
          </h2>
        </div>

        <div className="relative shrink-0">
          <div
            aria-hidden="true"
            className="animate-pulse-glow absolute -inset-1.5 rounded-full bg-[#34D399]/20 blur-md"
          />
          <div className="relative">
            <CircularProgress
              value={completion}
              size={84}
              strokeWidth={7}
              color="var(--accent-emerald)"
              label="Done"
            />
          </div>
        </div>
      </div>

      <p className="my-3 text-xs leading-relaxed text-[var(--text-secondary)]">
        {isEmpty
          ? 'Add focus tasks or start a Focus Mode session to build today’s momentum.'
          : 'Balanced pace across coding, training, skills, and shipping.'}
      </p>

      <div className="grid grid-cols-3 gap-2.5 pt-1">
        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]/80 p-2.5 text-center">
          <div className="flex items-center justify-center gap-1 text-[10px] text-[var(--text-muted)]">
            <CheckCircle2 className="h-3 w-3 text-[var(--accent-emerald)]" />
            <span>Tasks</span>
          </div>
          <p className="mt-1 text-base font-bold text-[var(--text-primary)]">
            {completed}/{total}
          </p>
        </div>

        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]/80 p-2.5 text-center">
          <div className="flex items-center justify-center gap-1 text-[10px] text-[var(--text-muted)]">
            <Flame className="h-3 w-3 text-[var(--accent-amber)]" />
            <span>Streak</span>
          </div>
          <p className="mt-1 text-base font-bold text-[var(--text-primary)]">
            {streak}d
          </p>
        </div>

        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]/80 p-2.5 text-center">
          <div className="flex items-center justify-center gap-1 text-[10px] text-[var(--text-muted)]">
            <TrendingUp className="h-3 w-3 text-[var(--accent-blue)]" />
            <span>Active</span>
          </div>
          <p className="mt-1 text-base font-bold text-[var(--text-primary)]">
            {isEmpty ? '—' : trend.split(' ')[0]}
          </p>
        </div>
      </div>
    </Card>
  );
}
