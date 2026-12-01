import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { AnimeEmblem } from '@/components/brand/AnimeEmblem';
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
    : pillars.fitness.exercisesTotal > 0
    ? Math.min(
        100,
        Math.round(
          (pillars.fitness.exercisesCompleted / pillars.fitness.exercisesTotal) *
            100
        )
      )
    : 0;
  const skillsPct = isEmpty
    ? 0
    : pillars.skills.weeklyTargetHours > 0
    ? Math.min(
        100,
        Math.round(
          (pillars.skills.hoursThisWeek / pillars.skills.weeklyTargetHours) * 100
        )
      )
    : 0;

  return (
    <section aria-label="Primary Pillars">
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {/* DSA — Blue Accent */}
        <Link to="/dsa" className="group block focus:outline-none">
          <Card
            interactive
            className="animate-fade-up relative flex h-full flex-col justify-between overflow-hidden bg-gradient-to-br from-[#60A5FA]/[0.09] via-[var(--bg-card)] to-transparent p-5"
          >
            <div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <AnimeEmblem variant="dsa" size="sm" />
                  <div>
                    <span className="text-sm font-semibold text-[var(--text-primary)]">
                      DSA
                    </span>
                    <p className="text-[11px] text-[var(--text-muted)]">Algorithms</p>
                  </div>
                </div>
                <ArrowUpRight className="h-4 w-4 text-[var(--text-muted)] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#60A5FA]" />
              </div>

              <div className="mt-5 flex items-baseline justify-between gap-2">
                <p className="text-2xl font-bold tracking-tight text-[var(--text-primary)]">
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

            <div className="mt-5">
              <div className="h-2 w-full overflow-hidden rounded-full bg-[var(--bg-elevated)]">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#3B82F6] to-[#38BDF8] transition-all duration-500"
                  style={{ width: `${dsaPct}%` }}
                />
              </div>
              <p className="mt-2.5 truncate text-[11px] text-[var(--text-muted)]">
                {isEmpty ? 'No problems logged today' : pillars.dsa.lastTopic}
              </p>
            </div>
          </Card>
        </Link>

        {/* Fitness — Coral Accent */}
        <Link to="/fitness" className="group block focus:outline-none">
          <Card
            interactive
            className="animate-fade-up relative flex h-full flex-col justify-between overflow-hidden bg-gradient-to-br from-[#FB7185]/[0.09] via-[var(--bg-card)] to-transparent p-5"
          >
            <div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <AnimeEmblem variant="fitness" size="sm" />
                  <div>
                    <span className="text-sm font-semibold text-[var(--text-primary)]">
                      Fitness
                    </span>
                    <p className="text-[11px] text-[var(--text-muted)]">Training</p>
                  </div>
                </div>
                <ArrowUpRight className="h-4 w-4 text-[var(--text-muted)] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#FB7185]" />
              </div>

              <div className="mt-5 flex items-baseline justify-between gap-2">
                <p className="text-2xl font-bold tracking-tight text-[var(--text-primary)]">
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

            <div className="mt-5">
              <div className="h-2 w-full overflow-hidden rounded-full bg-[var(--bg-elevated)]">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#FB7185] to-[#FBBF24] transition-all duration-500"
                  style={{ width: `${fitnessPct}%` }}
                />
              </div>
              <p className="mt-2.5 truncate text-[11px] text-[var(--text-muted)]">
                {isEmpty ? 'No workout scheduled' : pillars.fitness.workoutName}
              </p>
            </div>
          </Card>
        </Link>

        {/* Projects — Amber Accent */}
        <Link to="/projects" className="group block focus:outline-none">
          <Card
            interactive
            className="animate-fade-up relative flex h-full flex-col justify-between overflow-hidden bg-gradient-to-br from-[#FBBF24]/[0.09] via-[var(--bg-card)] to-transparent p-5"
          >
            <div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <AnimeEmblem variant="projects" size="sm" />
                  <div>
                    <span className="text-sm font-semibold text-[var(--text-primary)]">
                      Projects
                    </span>
                    <p className="text-[11px] text-[var(--text-muted)]">Shipping</p>
                  </div>
                </div>
                <ArrowUpRight className="h-4 w-4 text-[var(--text-muted)] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#FBBF24]" />
              </div>

              <div className="mt-5 flex items-baseline justify-between gap-2">
                <p className="text-2xl font-bold tracking-tight text-[var(--text-primary)]">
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

            <div className="mt-5">
              <p className="text-[11px] font-medium text-[var(--text-muted)]">
                Today’s priority
              </p>
              <p className="mt-1 truncate text-xs font-medium text-[var(--text-secondary)]">
                {isEmpty
                  ? 'Create a project to set your priority'
                  : pillars.projects.todaysPriority}
              </p>
            </div>
          </Card>
        </Link>

        {/* Skills — Violet Accent */}
        <Link to="/skills" className="group block focus:outline-none">
          <Card
            interactive
            className="animate-fade-up relative flex h-full flex-col justify-between overflow-hidden bg-gradient-to-br from-[#A78BFA]/[0.09] via-[var(--bg-card)] to-transparent p-5"
          >
            <div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <AnimeEmblem variant="skills" size="sm" />
                  <div>
                    <span className="text-sm font-semibold text-[var(--text-primary)]">
                      Skills
                    </span>
                    <p className="text-[11px] text-[var(--text-muted)]">Roadmaps</p>
                  </div>
                </div>
                <ArrowUpRight className="h-4 w-4 text-[var(--text-muted)] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#A78BFA]" />
              </div>

              <div className="mt-5 flex items-baseline justify-between gap-2">
                <p className="text-2xl font-bold tracking-tight text-[var(--text-primary)]">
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

            <div className="mt-5">
              <div className="h-2 w-full overflow-hidden rounded-full bg-[var(--bg-elevated)]">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#A78BFA] to-[#60A5FA] transition-all duration-500"
                  style={{ width: `${skillsPct}%` }}
                />
              </div>
              <p className="mt-2.5 truncate text-[11px] text-[var(--text-muted)]">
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
