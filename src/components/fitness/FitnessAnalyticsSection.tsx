import { useMemo, useState } from 'react';
import { Award, BarChart3, Clock, TrendingUp } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { FitnessAnalyticsSummary } from '@/utils/fitnessAnalytics';

interface FitnessAnalyticsSectionProps {
  analytics: FitnessAnalyticsSummary;
}

export function FitnessAnalyticsSection({
  analytics,
}: FitnessAnalyticsSectionProps) {
  const exerciseNames = useMemo(
    () => Object.keys(analytics.exerciseProgressionByName),
    [analytics.exerciseProgressionByName]
  );
  const [selectedExercise, setSelectedExercise] = useState<string>(
    exerciseNames[0] ?? ''
  );

  const activeExerciseKey =
    exerciseNames.includes(selectedExercise)
      ? selectedExercise
      : exerciseNames[0] ?? '';

  const progressionPoints = activeExerciseKey
    ? analytics.exerciseProgressionByName[activeExerciseKey] ?? []
    : [];

  const maxWeeklySess = Math.max(
    ...analytics.weeklyFrequency8.map((w) => w.sessions),
    1
  );
  const maxMonthlyMins = Math.max(
    ...analytics.monthlyTrends6.map((m) => m.minutes),
    1
  );

  const maxWeight = Math.max(
    ...progressionPoints.map((p) => p.weight),
    1
  );
  const svgW = 360;
  const svgH = 110;
  const padX = 12;
  const padY = 12;
  const pts = progressionPoints.map((p, idx) => {
    const x =
      progressionPoints.length <= 1
        ? svgW / 2
        : padX + (idx / (progressionPoints.length - 1)) * (svgW - padX * 2);
    const y = svgH - padY - (p.weight / maxWeight) * (svgH - padY * 2);
    return { x, y, ...p };
  });
  const polyline = pts.map((p) => `${p.x},${p.y}`).join(' ');

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {/* Weekly Frequency */}
        <Card className="p-4 sm:p-5">
          <div className="flex items-center justify-between">
            <div>
              <div className="flex items-center gap-2">
                <BarChart3 className="h-4 w-4 text-[#FB7185]" />
                <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                  Workout Frequency (8 Weeks)
                </h3>
              </div>
              <p className="mt-0.5 text-xs text-[var(--text-muted)]">
                Weekly consistency: {analytics.weeklyConsistencyPercent}% of planned training days
              </p>
            </div>
            <Badge tone="coral">{analytics.weeklyWorkoutStreak}w streak</Badge>
          </div>

          <div className="mt-5 flex h-36 items-end gap-2.5 pt-2">
            {analytics.weeklyFrequency8.map((w) => {
              const heightPct =
                w.sessions === 0
                  ? 4
                  : Math.max(12, Math.round((w.sessions / maxWeeklySess) * 100));
              return (
                <div
                  key={w.key}
                  className="flex h-full flex-1 flex-col items-center justify-end gap-1.5"
                >
                  <span className="text-[10px] font-medium text-[var(--text-secondary)]">
                    {w.sessions}
                  </span>
                  <div
                    className={`w-full max-w-[32px] rounded-t-md ${
                      w.sessions === 0 ? 'bg-[var(--bg-elevated)]' : 'bg-[#FB7185]'
                    }`}
                    style={{ height: `${heightPct}%` }}
                  />
                  <span className="truncate text-[10px] text-[var(--text-muted)]">
                    {w.label}
                  </span>
                </div>
              );
            })}
          </div>
        </Card>

        {/* Monthly Workout Duration Trends */}
        <Card className="p-4 sm:p-5">
          <div className="flex items-center justify-between">
            <div>
              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4 text-[#34D399]" />
                <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                  Monthly Duration Trends
                </h3>
              </div>
              <p className="mt-0.5 text-xs text-[var(--text-muted)]">
                Total logged: {analytics.totalWorkoutMinutes} minutes across all sessions
              </p>
            </div>
          </div>

          <div className="mt-5 flex h-36 items-end gap-2.5 pt-2">
            {analytics.monthlyTrends6.map((m) => {
              const heightPct =
                m.minutes === 0
                  ? 4
                  : Math.max(12, Math.round((m.minutes / maxMonthlyMins) * 100));
              return (
                <div
                  key={m.key}
                  className="flex h-full flex-1 flex-col items-center justify-end gap-1.5"
                >
                  <span className="text-[10px] font-medium text-[var(--text-secondary)]">
                    {m.minutes}m
                  </span>
                  <div
                    className={`w-full max-w-[36px] rounded-t-md ${
                      m.minutes === 0 ? 'bg-[var(--bg-elevated)]' : 'bg-[#34D399]'
                    }`}
                    style={{ height: `${heightPct}%` }}
                  />
                  <span className="text-[10px] text-[var(--text-muted)]">
                    {m.label}
                  </span>
                </div>
              );
            })}
          </div>
        </Card>
      </div>

      {/* Exercise & Weight Progression + Personal Records */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card className="p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <TrendingUp className="h-4 w-4 text-[#60A5FA]" />
              <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                Weight & Exercise Progression
              </h3>
            </div>
            {exerciseNames.length > 0 && (
              <select
                aria-label="Select exercise progression"
                value={activeExerciseKey}
                onChange={(e) => setSelectedExercise(e.target.value)}
                className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1 text-xs text-[var(--text-primary)] focus:outline-none"
              >
                {exerciseNames.map((name) => (
                  <option key={name} value={name}>
                    {name}
                  </option>
                ))}
              </select>
            )}
          </div>

          {pts.length === 0 ? (
            <p className="py-10 text-center text-xs text-[var(--text-muted)]">
              Complete workouts in Workout Mode to plot weight progression over time.
            </p>
          ) : (
            <div className="mt-4">
              <svg viewBox={`0 0 ${svgW} ${svgH}`} className="h-32 w-full overflow-visible">
                {pts.length > 1 && (
                  <polyline
                    fill="none"
                    stroke="#FB7185"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    points={polyline}
                  />
                )}
                {pts.map((pt, i) => (
                  <circle key={`${pt.date}-${i}`} cx={pt.x} cy={pt.y} r="3" fill="#FB7185">
                    <title>{`${pt.label}: ${pt.weight} (${pt.setsCompleted} sets)`}</title>
                  </circle>
                ))}
              </svg>
              <div className="mt-2 flex justify-between text-[11px] text-[var(--text-muted)]">
                <span>First: {pts[0].weight}</span>
                <span>Latest: {pts[pts.length - 1].weight}</span>
              </div>
            </div>
          )}
        </Card>

        <Card className="p-4 sm:p-5">
          <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-3">
            <div className="flex items-center gap-2">
              <Award className="h-4 w-4 text-[#FBBF24]" />
              <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                Personal Records (PRs)
              </h3>
            </div>
            <span className="text-xs text-[var(--text-muted)]">
              {analytics.personalRecords.length} tracked
            </span>
          </div>

          {analytics.personalRecords.length === 0 ? (
            <p className="py-10 text-center text-xs text-[var(--text-muted)]">
              No personal records yet. Complete a session to record your best lifts.
            </p>
          ) : (
            <div className="mt-3 max-h-56 divide-y divide-[var(--border-subtle)] overflow-y-auto">
              {analytics.personalRecords.slice(0, 8).map((pr) => (
                <div
                  key={pr.exerciseName}
                  className="flex items-center justify-between py-2.5 text-xs"
                >
                  <div>
                    <p className="font-medium text-[var(--text-primary)]">
                      {pr.exerciseName}
                    </p>
                    <p className="text-[11px] text-[var(--text-muted)]">
                      {pr.muscleGroup} · {pr.achievedDate}
                    </p>
                  </div>
                  <Badge tone="amber">
                    {pr.maxWeight} {pr.weightUnit} × {pr.reps}
                  </Badge>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
