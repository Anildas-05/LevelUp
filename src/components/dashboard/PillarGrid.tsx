import { Link } from 'react-router-dom';
import {
  ArrowUpRight,
  Code2,
  Dumbbell,
  FolderKanban,
  Layers,
} from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { PillarSummary } from '@/types/levelup';

interface PillarGridProps {
  pillars: PillarSummary;
  isEmpty?: boolean;
}

export function PillarGrid({ pillars, isEmpty = false }: PillarGridProps) {
  const dsaPct = isEmpty
    ? 0
    : Math.min(100, Math.round((pillars.dsa.solvedToday / pillars.dsa.dailyTarget) * 100));
  const fitnessPct = isEmpty
    ? 0
    : Math.min(
        100,
        Math.round(
          (pillars.fitness.exercisesCompleted / pillars.fitness.exercisesTotal) *
            100
        )
      );
  const skillsPct = isEmpty
    ? 0
    : Math.min(
        100,
        Math.round(
          (pillars.skills.hoursThisWeek / pillars.skills.weeklyTargetHours) * 100
        )
      );

  return (
    <section aria-label="Primary Pillars">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {/* DSA — Blue Accent */}
        <Link to="/dsa" className="group block focus:outline-none">
          <Card interactive className="flex h-full flex-col justify-between p-4">
            <div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#60A5FA]/12 text-[#60A5FA]">
                    <Code2 className="h-4 w-4" />
                  </span>
                  <span className="text-xs font-semibold text-[var(--text-primary)]">
                    DSA
                  </span>
                </div>
                <ArrowUpRight className="h-3.5 w-3.5 text-[var(--text-muted)] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[var(--text-primary)]" />
              </div>

              <div className="mt-3.5 flex items-baseline justify-between">
                <p className="text-xl font-semibold tracking-tight text-[var(--text-primary)]">
                  {isEmpty ? '0' : pillars.dsa.solvedToday}
                  <span className="text-xs font-normal text-[var(--text-muted)]">
                    {' '}
                    / {isEmpty ? 4 : pillars.dsa.dailyTarget} solved
                  </span>
                </p>
                <Badge tone="blue">
                  {isEmpty ? '0d streak' : `${pillars.dsa.streakDays}d streak`}
                </Badge>
              </div>
            </div>

            <div className="mt-4">
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--bg-elevated)]">
                <div
                  className="h-full rounded-full bg-[#60A5FA] transition-all duration-500"
                  style={{ width: `${dsaPct}%` }}
                />
              </div>
              <p className="mt-2 truncate text-[11px] text-[var(--text-muted)]">
                {isEmpty ? 'No problems logged today' : pillars.dsa.lastTopic}
              </p>
            </div>
          </Card>
        </Link>

        {/* Fitness — Coral Accent */}
        <Link to="/fitness" className="group block focus:outline-none">
          <Card interactive className="flex h-full flex-col justify-between p-4">
            <div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#FB7185]/12 text-[#FB7185]">
                    <Dumbbell className="h-4 w-4" />
                  </span>
                  <span className="text-xs font-semibold text-[var(--text-primary)]">
                    Fitness
                  </span>
                </div>
                <ArrowUpRight className="h-3.5 w-3.5 text-[var(--text-muted)] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[var(--text-primary)]" />
              </div>

              <div className="mt-3.5 flex items-baseline justify-between gap-2">
                <p className="text-xl font-semibold tracking-tight text-[var(--text-primary)]">
                  {isEmpty ? '0' : pillars.fitness.exercisesCompleted}
                  <span className="text-xs font-normal text-[var(--text-muted)]">
                    {' '}
                    / {isEmpty ? 0 : pillars.fitness.exercisesTotal} exercises
                  </span>
                </p>
                <Badge tone="coral">
                  {isEmpty ? 'Rest / Unset' : pillars.fitness.status}
                </Badge>
              </div>
            </div>

            <div className="mt-4">
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--bg-elevated)]">
                <div
                  className="h-full rounded-full bg-[#FB7185] transition-all duration-500"
                  style={{ width: `${fitnessPct}%` }}
                />
              </div>
              <p className="mt-2 truncate text-[11px] text-[var(--text-muted)]">
                {isEmpty ? 'No workout scheduled' : pillars.fitness.workoutName}
              </p>
            </div>
          </Card>
        </Link>

        {/* Projects — Amber Accent */}
        <Link to="/projects" className="group block focus:outline-none">
          <Card interactive className="flex h-full flex-col justify-between p-4">
            <div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#FBBF24]/12 text-[#FBBF24]">
                    <FolderKanban className="h-4 w-4" />
                  </span>
                  <span className="text-xs font-semibold text-[var(--text-primary)]">
                    Projects
                  </span>
                </div>
                <ArrowUpRight className="h-3.5 w-3.5 text-[var(--text-muted)] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[var(--text-primary)]" />
              </div>

              <div className="mt-3.5 flex items-baseline justify-between gap-2">
                <p className="text-xl font-semibold tracking-tight text-[var(--text-primary)]">
                  {isEmpty ? '0' : pillars.projects.activeCount}
                  <span className="text-xs font-normal text-[var(--text-muted)]">
                    {' '}
                    active
                  </span>
                </p>
                <Badge tone="amber">
                  {isEmpty ? 'No deadline' : pillars.projects.upcomingDeadline}
                </Badge>
              </div>
            </div>

            <div className="mt-4">
              <p className="text-[11px] font-medium text-[var(--text-muted)]">
                Today’s priority
              </p>
              <p className="mt-0.5 truncate text-xs text-[var(--text-secondary)]">
                {isEmpty
                  ? 'Create a project to set your priority'
                  : pillars.projects.todaysPriority}
              </p>
            </div>
          </Card>
        </Link>

        {/* Skills — Violet Accent */}
        <Link to="/skills" className="group block focus:outline-none">
          <Card interactive className="flex h-full flex-col justify-between p-4">
            <div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#A78BFA]/12 text-[#A78BFA]">
                    <Layers className="h-4 w-4" />
                  </span>
                  <span className="text-xs font-semibold text-[var(--text-primary)]">
                    Skills
                  </span>
                </div>
                <ArrowUpRight className="h-3.5 w-3.5 text-[var(--text-muted)] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[var(--text-primary)]" />
              </div>

              <div className="mt-3.5 flex items-baseline justify-between gap-2">
                <p className="text-xl font-semibold tracking-tight text-[var(--text-primary)]">
                  {isEmpty ? '0' : pillars.skills.hoursThisWeek}h
                  <span className="text-xs font-normal text-[var(--text-muted)]">
                    {' '}
                    / {isEmpty ? 10 : pillars.skills.weeklyTargetHours}h goal
                  </span>
                </p>
                <Badge tone="violet">
                  {isEmpty ? '0 active' : `${pillars.skills.activeCount} active`}
                </Badge>
              </div>
            </div>

            <div className="mt-4">
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--bg-elevated)]">
                <div
                  className="h-full rounded-full bg-[#A78BFA] transition-all duration-500"
                  style={{ width: `${skillsPct}%` }}
                />
              </div>
              <p className="mt-2 truncate text-[11px] text-[var(--text-muted)]">
                {isEmpty
                  ? 'Start a roadmap to track hours'
                  : `Focus: ${pillars.skills.focusSkill}`}
              </p>
            </div>
          </Card>
        </Link>
      </div>
    </section>
  );
}
