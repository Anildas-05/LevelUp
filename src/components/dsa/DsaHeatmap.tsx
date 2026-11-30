import { useMemo, useState } from 'react';
import { CalendarDays, Flame, Info, Trophy } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { DsaAnalyticsSummary, HeatmapDay } from '@/utils/dsaAnalytics';

interface DsaHeatmapProps {
  analytics: DsaAnalyticsSummary;
}

const LEVEL_CLASSES: Record<0 | 1 | 2 | 3 | 4, string> = {
  0: 'bg-[var(--bg-elevated)] border border-[var(--border-subtle)]/60',
  1: 'bg-[#60A5FA]/30 border border-[#60A5FA]/40',
  2: 'bg-[#60A5FA]/55 border border-[#60A5FA]/60',
  3: 'bg-[#60A5FA]/80 border border-[#60A5FA]/90',
  4: 'bg-[#34D399] border border-[#34D399]',
};

export function DsaHeatmap({ analytics }: DsaHeatmapProps) {
  const [hoveredDay, setHoveredDay] = useState<HeatmapDay | null>(null);

  const { columns, monthLabels } = useMemo(() => {
    const days = analytics.heatmapDays;
    if (days.length === 0) {
      return { columns: [] as (HeatmapDay | null)[][], monthLabels: [] as { col: number; label: string }[] };
    }

    const firstDow = days[0].dayOfWeek;
    const padded: (HeatmapDay | null)[] = [
      ...Array.from({ length: firstDow }, () => null),
      ...days,
    ];

    const cols: (HeatmapDay | null)[][] = [];
    for (let i = 0; i < padded.length; i += 7) {
      cols.push(padded.slice(i, i + 7));
    }

    const labels: { col: number; label: string }[] = [];
    let lastMonth = '';
    cols.forEach((col, colIdx) => {
      const firstReal = col.find((d) => d !== null);
      if (!firstReal) return;
      const monthKey = firstReal.date.slice(0, 7);
      if (monthKey !== lastMonth) {
        const monthShort = new Date(`${firstReal.date}T00:00:00Z`).toLocaleDateString(
          'en-US',
          { month: 'short', timeZone: 'UTC' }
        );
        labels.push({ col: colIdx, label: monthShort });
        lastMonth = monthKey;
      }
    });

    return { columns: cols, monthLabels: labels };
  }, [analytics.heatmapDays]);

  return (
    <Card className="p-4 sm:p-5">
      <div className="flex flex-col gap-3 border-b border-[var(--border-subtle)] pb-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <CalendarDays className="h-4 w-4 text-[#60A5FA]" />
            <h2 className="text-sm font-semibold text-[var(--text-primary)]">
              365-Day Coding Consistency
            </h2>
          </div>
          <p className="mt-0.5 text-xs text-[var(--text-muted)]">
            Timezone: {analytics.timezone} · {analytics.activeDays} active days in the past year
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-4 text-xs">
          <div className="flex items-center gap-1.5">
            <Flame className="h-3.5 w-3.5 text-[#FBBF24]" />
            <span className="text-[var(--text-muted)]">Current:</span>
            <span className="font-semibold text-[var(--text-primary)]">
              {analytics.currentStreak}d
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            <Trophy className="h-3.5 w-3.5 text-[#34D399]" />
            <span className="text-[var(--text-muted)]">Longest:</span>
            <span className="font-semibold text-[var(--text-primary)]">
              {analytics.longestStreak}d
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="text-[var(--text-muted)]">Weekly streak:</span>
            <span className="font-semibold text-[var(--text-primary)]">
              {analytics.weeklyStreak}w
            </span>
          </div>
        </div>
      </div>

      {/* Heatmap Grid */}
      <div className="mt-4 overflow-x-auto pb-2">
        <div className="min-w-[720px]">
          {/* Month labels */}
          <div className="relative mb-1.5 ml-7 h-4 text-[10px] text-[var(--text-muted)]">
            {monthLabels.map((m) => (
              <span
                key={`${m.col}-${m.label}`}
                style={{ left: `${(m.col / columns.length) * 100}%` }}
                className="absolute top-0"
              >
                {m.label}
              </span>
            ))}
          </div>

          <div className="flex gap-1.5">
            {/* Weekday labels */}
            <div className="grid w-6 shrink-0 grid-rows-7 gap-1 text-[10px] text-[var(--text-muted)]">
              <span className="leading-[11px]" />
              <span className="leading-[11px]">Mon</span>
              <span className="leading-[11px]" />
              <span className="leading-[11px]">Wed</span>
              <span className="leading-[11px]" />
              <span className="leading-[11px]">Fri</span>
              <span className="leading-[11px]" />
            </div>

            {/* 53-week columns */}
            <div
              className="grid flex-1 gap-[3px]"
              style={{
                gridTemplateColumns: `repeat(${columns.length}, minmax(10px, 1fr))`,
              }}
            >
              {columns.map((col, colIdx) => (
                <div key={colIdx} className="grid grid-rows-7 gap-[3px]">
                  {col.map((day, rowIdx) =>
                    day ? (
                      <button
                        key={day.date}
                        type="button"
                        onMouseEnter={() => setHoveredDay(day)}
                        onFocus={() => setHoveredDay(day)}
                        onClick={() => setHoveredDay(day)}
                        title={`${day.count} problem${day.count === 1 ? '' : 's'} solved on ${day.label}`}
                        aria-label={`${day.count} problems solved on ${day.label}`}
                        className={`aspect-square w-full rounded-[2px] transition-transform hover:scale-125 focus:outline-none focus:ring-1 focus:ring-[var(--text-primary)] ${LEVEL_CLASSES[day.level]}`}
                      />
                    ) : (
                      <span key={`empty-${colIdx}-${rowIdx}`} className="aspect-square w-full" />
                    )
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Tooltip bar + Legend */}
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-subtle)] pt-3 text-[11px]">
        <div className="flex items-center gap-1.5 text-[var(--text-secondary)]">
          <Info className="h-3.5 w-3.5 text-[var(--text-muted)]" />
          {hoveredDay ? (
            <span>
              <strong className="text-[var(--text-primary)]">
                {hoveredDay.count} problem{hoveredDay.count === 1 ? '' : 's'}
              </strong>{' '}
              solved on {hoveredDay.label}
            </span>
          ) : (
            <span>
              Hover or select any square to inspect daily solved count. Streak rule: ≥ 1 solved problem/day.
            </span>
          )}
        </div>

        <div className="flex items-center gap-1.5 text-[var(--text-muted)]">
          <span>Less</span>
          {([0, 1, 2, 3, 4] as const).map((lvl) => (
            <span
              key={lvl}
              className={`inline-block h-2.5 w-2.5 rounded-[2px] ${LEVEL_CLASSES[lvl]}`}
            />
          ))}
          <span>More</span>
        </div>
      </div>
    </Card>
  );
}
