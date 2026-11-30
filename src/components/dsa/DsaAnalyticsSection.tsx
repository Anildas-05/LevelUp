import { useState } from 'react';
import { BarChart3, Layers, Target, TrendingUp } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { DsaAnalyticsSummary } from '@/utils/dsaAnalytics';

interface DsaAnalyticsSectionProps {
  analytics: DsaAnalyticsSummary;
  dailyTarget: number;
}

export function DsaAnalyticsSection({
  analytics,
  dailyTarget,
}: DsaAnalyticsSectionProps) {
  const [periodMode, setPeriodMode] = useState<'weekly' | 'monthly'>('weekly');
  const [hoveredDailyIdx, setHoveredDailyIdx] = useState<number>(
    analytics.dailyChart14.length - 1
  );

  const maxDaily = Math.max(...analytics.dailyChart14.map((d) => d.count), dailyTarget, 1);
  const periodData =
    periodMode === 'weekly' ? analytics.weeklyChart8 : analytics.monthlyChart6;
  const maxPeriod = Math.max(...periodData.map((p) => p.count), 1);

  const easyPct =
    analytics.total > 0 ? Math.round((analytics.easy / analytics.total) * 100) : 0;
  const medPct =
    analytics.total > 0 ? Math.round((analytics.medium / analytics.total) * 100) : 0;
  const hardPct =
    analytics.total > 0 ? Math.max(0, 100 - easyPct - medPct) : 0;

  // Cumulative SVG points
  const cumData = analytics.cumulativeSeries;
  const maxCum = Math.max(...cumData.map((c) => c.total), 1);
  const svgW = 360;
  const svgH = 110;
  const padX = 10;
  const padY = 12;
  const points = cumData.map((pt, i) => {
    const x =
      cumData.length <= 1
        ? padX
        : padX + (i / (cumData.length - 1)) * (svgW - padX * 2);
    const y =
      svgH - padY - (pt.total / maxCum) * (svgH - padY * 2);
    return { x, y, ...pt };
  });
  const polylineStr = points.map((p) => `${p.x},${p.y}`).join(' ');
  const areaStr =
    points.length > 0
      ? `${points[0].x},${svgH - padY} ${polylineStr} ${points[points.length - 1].x},${svgH - padY}`
      : '';

  const activeDaily =
    analytics.dailyChart14[hoveredDailyIdx] ??
    analytics.dailyChart14[analytics.dailyChart14.length - 1];

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {/* Daily Problem Graph (Last 14 Days) */}
        <Card className="p-4 sm:p-5">
          <div className="flex items-center justify-between gap-2">
            <div>
              <div className="flex items-center gap-2">
                <BarChart3 className="h-4 w-4 text-[#60A5FA]" />
                <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                  Daily Problems (14 Days)
                </h3>
              </div>
              <p className="mt-0.5 text-xs text-[var(--text-muted)]">
                Target line: {dailyTarget} problems/day
              </p>
            </div>
            {activeDaily && (
              <Badge tone={activeDaily.count >= dailyTarget ? 'emerald' : 'blue'}>
                {activeDaily.label}: {activeDaily.count} solved
              </Badge>
            )}
          </div>

          <div className="relative mt-5 flex h-36 items-end gap-1.5 pt-2">
            {/* Daily Target Dashed Line */}
            <div
              className="pointer-events-none absolute inset-x-0 border-t border-dashed border-[#34D399]/40"
              style={{
                bottom: `${Math.min(100, Math.round((dailyTarget / maxDaily) * 100))}%`,
              }}
            />

            {analytics.dailyChart14.map((day, idx) => {
              const heightPct =
                day.count === 0
                  ? 4
                  : Math.max(10, Math.round((day.count / maxDaily) * 100));
              const metGoal = day.count >= dailyTarget;
              const isSelected = idx === hoveredDailyIdx;

              return (
                <button
                  key={day.date}
                  type="button"
                  onMouseEnter={() => setHoveredDailyIdx(idx)}
                  onFocus={() => setHoveredDailyIdx(idx)}
                  onClick={() => setHoveredDailyIdx(idx)}
                  className="group flex h-full flex-1 flex-col items-center justify-end gap-1.5 focus:outline-none"
                >
                  <div
                    className={`w-full max-w-[20px] rounded-t-sm transition-all ${
                      day.count === 0
                        ? 'bg-[var(--bg-elevated)]'
                        : metGoal
                        ? 'bg-[#34D399]'
                        : 'bg-[#60A5FA]'
                    } ${isSelected ? 'ring-1 ring-[var(--text-primary)]' : 'opacity-85 group-hover:opacity-100'}`}
                    style={{ height: `${heightPct}%` }}
                  />
                  <span className="text-[9px] text-[var(--text-muted)]">
                    {day.date.slice(8)}
                  </span>
                </button>
              );
            })}
          </div>
        </Card>

        {/* Weekly & Monthly Bar Charts */}
        <Card className="p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                {periodMode === 'weekly' ? 'Weekly Volume (8 Weeks)' : 'Monthly Volume (6 Months)'}
              </h3>
              <p className="mt-0.5 text-xs text-[var(--text-muted)]">
                Solved problems grouped by {periodMode === 'weekly' ? 'week' : 'month'}
              </p>
            </div>

            <div className="inline-flex rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-0.5 text-[11px]">
              <button
                type="button"
                onClick={() => setPeriodMode('weekly')}
                className={`rounded-md px-2.5 py-1 font-medium transition-colors ${
                  periodMode === 'weekly'
                    ? 'bg-[var(--bg-elevated)] text-[var(--text-primary)]'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-secondary)]'
                }`}
              >
                Weekly
              </button>
              <button
                type="button"
                onClick={() => setPeriodMode('monthly')}
                className={`rounded-md px-2.5 py-1 font-medium transition-colors ${
                  periodMode === 'monthly'
                    ? 'bg-[var(--bg-elevated)] text-[var(--text-primary)]'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-secondary)]'
                }`}
              >
                Monthly
              </button>
            </div>
          </div>

          <div className="mt-5 flex h-36 items-end gap-2.5 pt-2">
            {periodData.map((bar) => {
              const heightPct =
                bar.count === 0
                  ? 4
                  : Math.max(10, Math.round((bar.count / maxPeriod) * 100));
              return (
                <div
                  key={bar.key}
                  className="flex h-full flex-1 flex-col items-center justify-end gap-1.5"
                >
                  <span className="text-[10px] font-medium text-[var(--text-secondary)]">
                    {bar.count}
                  </span>
                  <div
                    className={`w-full max-w-[34px] rounded-t-md transition-all ${
                      bar.count === 0 ? 'bg-[var(--bg-elevated)]' : 'bg-[#60A5FA]'
                    }`}
                    style={{ height: `${heightPct}%` }}
                  />
                  <span className="truncate text-[10px] text-[var(--text-muted)]">
                    {bar.label}
                  </span>
                </div>
              );
            })}
          </div>
        </Card>
      </div>

      {/* Row 2: Difficulty Distribution, Cumulative Over Time, Goal Completion */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        {/* Difficulty Distribution */}
        <Card className="p-4 sm:p-5">
          <h3 className="text-sm font-semibold text-[var(--text-primary)]">
            Difficulty Distribution
          </h3>
          <p className="mt-0.5 text-xs text-[var(--text-muted)]">
            {analytics.total} total solved problems
          </p>

          <div className="mt-4 flex h-2.5 w-full overflow-hidden rounded-full bg-[var(--bg-elevated)]">
            {analytics.total > 0 && (
              <>
                <div className="bg-[#34D399]" style={{ width: `${easyPct}%` }} />
                <div className="bg-[#FBBF24]" style={{ width: `${medPct}%` }} />
                <div className="bg-[#FB7185]" style={{ width: `${hardPct}%` }} />
              </>
            )}
          </div>

          <div className="mt-4 space-y-2.5 text-xs">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2 text-[var(--text-secondary)]">
                <span className="h-2 w-2 rounded-full bg-[#34D399]" />
                Easy
              </span>
              <span className="font-medium text-[var(--text-primary)]">
                {analytics.easy} ({easyPct}%)
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2 text-[var(--text-secondary)]">
                <span className="h-2 w-2 rounded-full bg-[#FBBF24]" />
                Medium
              </span>
              <span className="font-medium text-[var(--text-primary)]">
                {analytics.medium} ({medPct}%)
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2 text-[var(--text-secondary)]">
                <span className="h-2 w-2 rounded-full bg-[#FB7185]" />
                Hard
              </span>
              <span className="font-medium text-[var(--text-primary)]">
                {analytics.hard} ({hardPct}%)
              </span>
            </div>
          </div>
        </Card>

        {/* Problems Solved Over Time */}
        <Card className="p-4 sm:p-5">
          <div className="flex items-center justify-between">
            <div>
              <div className="flex items-center gap-2">
                <TrendingUp className="h-4 w-4 text-[#34D399]" />
                <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                  Solved Over Time
                </h3>
              </div>
              <p className="mt-0.5 text-xs text-[var(--text-muted)]">
                12-week cumulative growth
              </p>
            </div>
            <span className="text-sm font-semibold text-[var(--text-primary)]">
              {analytics.total}
            </span>
          </div>

          <div className="mt-3">
            <svg viewBox={`0 0 ${svgW} ${svgH}`} className="h-28 w-full overflow-visible">
              <defs>
                <linearGradient id="dsaCumGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#60A5FA" stopOpacity="0.28" />
                  <stop offset="100%" stopColor="#60A5FA" stopOpacity="0.0" />
                </linearGradient>
              </defs>
              {areaStr && <polygon points={areaStr} fill="url(#dsaCumGrad)" />}
              {polylineStr && (
                <polyline
                  fill="none"
                  stroke="#60A5FA"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  points={polylineStr}
                />
              )}
              {points.map((pt) => (
                <circle
                  key={pt.date}
                  cx={pt.x}
                  cy={pt.y}
                  r="2.5"
                  fill="#60A5FA"
                >
                  <title>{`${pt.label}: ${pt.total} total solved`}</title>
                </circle>
              ))}
            </svg>
          </div>
        </Card>

        {/* Goal Completion Rate */}
        <Card className="flex flex-col justify-between p-4 sm:p-5">
          <div>
            <div className="flex items-center gap-2">
              <Target className="h-4 w-4 text-[#34D399]" />
              <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                Goal Completion Rate
              </h3>
            </div>
            <p className="mt-0.5 text-xs text-[var(--text-muted)]">
              Against daily target of {dailyTarget} problem{dailyTarget === 1 ? '' : 's'}
            </p>
          </div>

          <div className="mt-4 space-y-3">
            <div>
              <div className="mb-1 flex justify-between text-xs">
                <span className="text-[var(--text-secondary)]">Active days meeting goal</span>
                <span className="font-semibold text-[var(--text-primary)]">
                  {analytics.goalCompletionRateActiveDays}%
                </span>
              </div>
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--bg-elevated)]">
                <div
                  className="h-full rounded-full bg-[#34D399]"
                  style={{ width: `${analytics.goalCompletionRateActiveDays}%` }}
                />
              </div>
            </div>

            <div>
              <div className="mb-1 flex justify-between text-xs">
                <span className="text-[var(--text-secondary)]">Last 30 calendar days</span>
                <span className="font-semibold text-[var(--text-primary)]">
                  {analytics.goalCompletionRate30Days}%
                </span>
              </div>
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--bg-elevated)]">
                <div
                  className="h-full rounded-full bg-[#60A5FA]"
                  style={{ width: `${analytics.goalCompletionRate30Days}%` }}
                />
              </div>
            </div>
          </div>
        </Card>
      </div>

      {/* Topic-Wise Statistics */}
      <Card className="p-4 sm:p-5">
        <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-3">
          <div className="flex items-center gap-2">
            <Layers className="h-4 w-4 text-[#A78BFA]" />
            <h3 className="text-sm font-semibold text-[var(--text-primary)]">
              Topic-Wise Mastery
            </h3>
          </div>
          <span className="text-xs text-[var(--text-muted)]">
            {analytics.topicStats.length} topic{analytics.topicStats.length === 1 ? '' : 's'} practiced
          </span>
        </div>

        {analytics.topicStats.length === 0 ? (
          <p className="py-6 text-center text-xs text-[var(--text-muted)]">
            Log problems to see topic distribution and Easy/Medium/Hard coverage.
          </p>
        ) : (
          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {analytics.topicStats.map((t) => (
              <div
                key={t.topic}
                className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="truncate text-xs font-semibold text-[var(--text-primary)]">
                    {t.topic}
                  </span>
                  <span className="shrink-0 text-xs font-medium text-[#60A5FA]">
                    {t.count} ({t.sharePercent}%)
                  </span>
                </div>
                <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[var(--bg-elevated)]">
                  <div
                    className="h-full rounded-full bg-[#60A5FA]"
                    style={{ width: `${t.sharePercent}%` }}
                  />
                </div>
                <div className="mt-2 flex items-center gap-3 text-[10px] text-[var(--text-muted)]">
                  <span className="text-[#34D399]">E: {t.easy}</span>
                  <span className="text-[#FBBF24]">M: {t.medium}</span>
                  <span className="text-[#FB7185]">H: {t.hard}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
