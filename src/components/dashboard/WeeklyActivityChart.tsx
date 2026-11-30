import { useState } from 'react';
import { BarChart3 } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { EmptyState } from '@/components/ui/EmptyState';
import { WeeklyActivityDay } from '@/types/levelup';

interface WeeklyActivityChartProps {
  data: WeeklyActivityDay[];
  isEmpty?: boolean;
}

export function WeeklyActivityChart({
  data,
  isEmpty = false,
}: WeeklyActivityChartProps) {
  const [activeIndex, setActiveIndex] = useState<number>(data.length - 1);

  const maxMinutes = Math.max(...data.map((d) => d.totalMinutes), 1);
  const selected = data[activeIndex] ?? data[0];
  const totalWeekHours = isEmpty
    ? '0.0'
    : (data.reduce((acc, d) => acc + d.totalMinutes, 0) / 60).toFixed(1);

  return (
    <Card className="flex flex-col justify-between p-4 sm:p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="text-sm font-semibold text-[var(--text-primary)]">
            Weekly Activity
          </h3>
          <p className="mt-0.5 text-xs text-[var(--text-muted)]">
            {isEmpty
              ? 'Past 7 days across all pillars'
              : `${totalWeekHours} hrs logged over the past 7 days`}
          </p>
        </div>

        {!isEmpty && (
          <div className="flex flex-wrap items-center gap-3 text-[11px] text-[var(--text-muted)]">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-xs bg-[#60A5FA]" />
              DSA
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-xs bg-[#FB7185]" />
              Fitness
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-xs bg-[#FBBF24]" />
              Projects
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-xs bg-[#A78BFA]" />
              Skills
            </span>
          </div>
        )}
      </div>

      {isEmpty ? (
        <div className="mt-4">
          <EmptyState
            compact
            icon={BarChart3}
            title="No weekly activity recorded yet"
            description="Completed DSA problems, workouts, projects, and learning blocks will appear here."
          />
        </div>
      ) : (
        <>
          {/* Interactive Bar Chart */}
          <div className="mt-5 grid grid-cols-7 items-end gap-2 sm:gap-3 h-40 pt-2">
            {data.map((item, idx) => {
              const isSelected = idx === activeIndex;
              const heightPct = Math.max(
                8,
                Math.round((item.totalMinutes / maxMinutes) * 100)
              );

              const dsaFlex = item.dsa;
              const fitnessFlex = item.fitness;
              const projectsFlex = item.projects;
              const skillsFlex = item.skills;

              return (
                <button
                  key={item.day}
                  type="button"
                  onMouseEnter={() => setActiveIndex(idx)}
                  onFocus={() => setActiveIndex(idx)}
                  onClick={() => setActiveIndex(idx)}
                  className="group flex h-full flex-col items-center justify-end gap-2 focus:outline-none"
                >
                  <span
                    className={`text-[10px] font-medium transition-opacity ${
                      isSelected
                        ? 'text-[var(--text-primary)] opacity-100'
                        : 'text-[var(--text-muted)] opacity-0 group-hover:opacity-100'
                    }`}
                  >
                    {Math.round((item.totalMinutes / 60) * 10) / 10}h
                  </span>

                  <div
                    className={`flex w-full max-w-[34px] flex-col-reverse overflow-hidden rounded-md border transition-all duration-200 ${
                      isSelected
                        ? 'border-[var(--border-strong)] ring-1 ring-[var(--border-strong)]'
                        : 'border-transparent opacity-80 group-hover:opacity-100'
                    }`}
                    style={{ height: `${heightPct}%` }}
                  >
                    {dsaFlex > 0 && (
                      <div
                        className="w-full bg-[#60A5FA]"
                        style={{ flexGrow: dsaFlex }}
                      />
                    )}
                    {fitnessFlex > 0 && (
                      <div
                        className="w-full bg-[#FB7185]"
                        style={{ flexGrow: fitnessFlex }}
                      />
                    )}
                    {projectsFlex > 0 && (
                      <div
                        className="w-full bg-[#FBBF24]"
                        style={{ flexGrow: projectsFlex }}
                      />
                    )}
                    {skillsFlex > 0 && (
                      <div
                        className="w-full bg-[#A78BFA]"
                        style={{ flexGrow: skillsFlex }}
                      />
                    )}
                  </div>

                  <span
                    className={`text-[11px] font-medium ${
                      isSelected
                        ? 'text-[var(--text-primary)]'
                        : 'text-[var(--text-muted)]'
                    }`}
                  >
                    {item.day}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Selected Day Breakdown */}
          {selected && (
            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-xs">
              <span className="font-medium text-[var(--text-primary)]">
                {selected.day}, {selected.dateLabel}
              </span>
              <div className="flex flex-wrap items-center gap-3 text-[11px] text-[var(--text-secondary)]">
                <span>DSA: {selected.dsa}m</span>
                <span>Fitness: {selected.fitness}m</span>
                <span>Projects: {selected.projects}m</span>
                <span>Skills: {selected.skills}m</span>
              </div>
            </div>
          )}
        </>
      )}
    </Card>
  );
}
