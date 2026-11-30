import { useMemo, useState } from 'react';
import {
  BarChart3,
  Code2,
  Dumbbell,
  Flame,
  FolderKanban,
  Layers,
  TrendingUp,
} from 'lucide-react';
import { PageHeader } from '@/components/layout/PageHeader';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { useDsa } from '@/context/DsaContext';
import { useFitness } from '@/context/FitnessContext';
import { useCareer } from '@/context/CareerContext';
import { useSkills } from '@/context/SkillsContext';
import { useCalendarReminders } from '@/context/CalendarRemindersContext';
import {
  AnalyticsRangeKey,
  computeGlobalAnalytics,
} from '@/utils/globalAnalytics';
import { shiftDateStr } from '@/utils/dsaAnalytics';

export function AnalyticsPage() {
  const { problems: dsaProblems, analytics: dsaAnalytics } = useDsa();
  const { sessions: workoutSessions, analytics: fitnessAnalytics } = useFitness();
  const {
    projects,
    projectTasks,
    milestones,
    applications,
    prepTasks,
    analytics: careerAnalytics,
  } = useCareer();
  const { skills, learningLogs, analytics: skillsAnalytics } = useSkills();
  const { reminders, streakCalendar } = useCalendarReminders();

  const [range, setRange] = useState<AnalyticsRangeKey>('30d');
  const [customFrom, setCustomFrom] = useState(
    shiftDateStr(streakCalendar.todayStr, -29)
  );
  const [customTo, setCustomTo] = useState(streakCalendar.todayStr);

  const report = useMemo(
    () =>
      computeGlobalAnalytics({
        range,
        todayStr: streakCalendar.todayStr,
        customFrom,
        customTo,
        dsaProblems,
        workoutSessions,
        projects,
        projectTasks,
        milestones,
        skills,
        learningLogs,
        applications,
        prepTasks,
        reminders,
      }),
    [
      range,
      streakCalendar.todayStr,
      customFrom,
      customTo,
      dsaProblems,
      workoutSessions,
      projects,
      projectTasks,
      milestones,
      skills,
      learningLogs,
      applications,
      prepTasks,
      reminders,
    ]
  );

  const maxTrend = Math.max(...report.trends.map((t) => t.total), 1);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Global Analytics"
        description="Unified productivity, streak, and pillar-by-pillar performance intelligence."
        badge={`${report.startDate} → ${report.endDate}`}
        badgeTone="blue"
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] p-0.5 text-xs">
              {(
                [
                  { id: '7d', label: '7d' },
                  { id: '30d', label: '30d' },
                  { id: '90d', label: '90d' },
                  { id: 'year', label: 'Year' },
                  { id: 'custom', label: 'Custom' },
                ] as const
              ).map((r) => (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => setRange(r.id)}
                  className={`rounded-md px-2.5 py-1 font-medium ${
                    range === r.id
                      ? 'bg-[var(--bg-elevated)] text-[var(--text-primary)]'
                      : 'text-[var(--text-muted)]'
                  }`}
                >
                  {r.label}
                </button>
              ))}
            </div>
          </div>
        }
      />

      {range === 'custom' && (
        <Card className="flex flex-wrap items-center gap-3 p-3.5 text-xs">
          <span className="font-medium text-[var(--text-secondary)]">
            Custom Range:
          </span>
          <input
            type="date"
            value={customFrom}
            onChange={(e) => setCustomFrom(e.target.value)}
            className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1 text-xs text-[var(--text-primary)]"
          />
          <span className="text-[var(--text-muted)]">to</span>
          <input
            type="date"
            value={customTo}
            onChange={(e) => setCustomTo(e.target.value)}
            className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1 text-xs text-[var(--text-primary)]"
          />
        </Card>
      )}

      {/* Overall Summary Metrics */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        <Card className="p-4">
          <p className="text-[11px] text-[var(--text-muted)]">Tasks Completed</p>
          <p className="mt-1 text-2xl font-semibold text-[var(--text-primary)]">
            {report.totalTasksCompleted}
          </p>
        </Card>
        <Card className="p-4">
          <p className="text-[11px] text-[var(--text-muted)]">Daily</p>
          <p className="mt-1 text-2xl font-semibold text-[#34D399]">
            {report.dailyCompletionCount}
          </p>
        </Card>
        <Card className="p-4">
          <p className="text-[11px] text-[var(--text-muted)]">Weekly</p>
          <p className="mt-1 text-2xl font-semibold text-[#60A5FA]">
            {report.weeklyCompletionCount}
          </p>
        </Card>
        <Card className="p-4">
          <p className="text-[11px] text-[var(--text-muted)]">Monthly</p>
          <p className="mt-1 text-2xl font-semibold text-[#A78BFA]">
            {report.monthlyCompletionCount}
          </p>
        </Card>
        <Card className="p-4">
          <div className="flex items-center gap-1 text-[11px] text-[var(--text-muted)]">
            <Flame className="h-3.5 w-3.5 text-[#FBBF24]" />
            <span>Current Streak</span>
          </div>
          <p className="mt-1 text-2xl font-semibold text-[var(--text-primary)]">
            {streakCalendar.currentStreak}d
          </p>
        </Card>
        <Card className="p-4">
          <p className="text-[11px] text-[var(--text-muted)]">Longest Streak</p>
          <p className="mt-1 text-2xl font-semibold text-[var(--text-primary)]">
            {streakCalendar.longestStreak}d
          </p>
        </Card>
      </div>

      {/* Productivity Trends Chart */}
      <Card className="p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <TrendingUp className="h-4 w-4 text-[#34D399]" />
            <div>
              <h2 className="text-sm font-semibold text-[var(--text-primary)]">
                Productivity Trends
              </h2>
              <p className="text-xs text-[var(--text-muted)]">
                Daily completions stacked across DSA, Fitness, Projects, and Skills
              </p>
            </div>
          </div>
          <div className="flex gap-3 text-[11px] text-[var(--text-muted)]">
            <span className="inline-flex items-center gap-1">
              <span className="h-2 w-2 rounded-xs bg-[#60A5FA]" /> DSA
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="h-2 w-2 rounded-xs bg-[#FB7185]" /> Fitness
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="h-2 w-2 rounded-xs bg-[#FBBF24]" /> Projects
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="h-2 w-2 rounded-xs bg-[#A78BFA]" /> Skills
            </span>
          </div>
        </div>

        <div className="mt-5 flex h-40 items-end gap-2 pt-2">
          {report.trends.map((t) => {
            const pct =
              t.total === 0 ? 4 : Math.max(10, Math.round((t.total / maxTrend) * 100));
            return (
              <div
                key={t.date}
                title={`${t.date}: ${t.total} total (DSA ${t.dsa}, Fitness ${t.fitness}, Projects ${t.projects}, Skills ${t.skills})`}
                className="flex h-full flex-1 flex-col items-center justify-end gap-1.5"
              >
                <span className="text-[10px] text-[var(--text-muted)]">
                  {t.total > 0 ? t.total : ''}
                </span>
                <div
                  className="flex w-full max-w-[28px] flex-col-reverse overflow-hidden rounded-t-sm bg-[var(--bg-elevated)]"
                  style={{ height: `${pct}%` }}
                >
                  {t.dsa > 0 && <div className="bg-[#60A5FA]" style={{ flexGrow: t.dsa }} />}
                  {t.fitness > 0 && (
                    <div className="bg-[#FB7185]" style={{ flexGrow: t.fitness }} />
                  )}
                  {t.projects > 0 && (
                    <div className="bg-[#FBBF24]" style={{ flexGrow: t.projects }} />
                  )}
                  {t.skills > 0 && (
                    <div className="bg-[#A78BFA]" style={{ flexGrow: t.skills }} />
                  )}
                </div>
                <span className="text-[9px] text-[var(--text-muted)]">{t.label}</span>
              </div>
            );
          })}
        </div>
      </Card>

      {/* 4 Pillar Analytics Breakdown */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {/* DSA */}
        <Card className="p-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Code2 className="h-4 w-4 text-[#60A5FA]" />
              <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                DSA Breakdown
              </h3>
            </div>
            <Badge tone="blue">{dsaAnalytics.currentStreak}d streak</Badge>
          </div>
          <p className="mt-2 text-2xl font-semibold text-[var(--text-primary)]">
            {report.dsaSolvedInRange} solved
          </p>
          <p className="mt-1 text-xs text-[var(--text-secondary)]">
            Easy: {report.dsaDifficultyBreakdown.easy} · Medium:{' '}
            {report.dsaDifficultyBreakdown.medium} · Hard:{' '}
            {report.dsaDifficultyBreakdown.hard}
          </p>
          <div className="mt-3 flex flex-wrap gap-1.5">
            {report.dsaTopicBreakdown.map((t) => (
              <Badge key={t.topic} tone="neutral">
                {t.topic}: {t.count}
              </Badge>
            ))}
          </div>
        </Card>

        {/* Fitness */}
        <Card className="p-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Dumbbell className="h-4 w-4 text-[#FB7185]" />
              <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                Fitness Breakdown
              </h3>
            </div>
            <Badge tone="coral">{fitnessAnalytics.weeklyWorkoutStreak}w streak</Badge>
          </div>
          <p className="mt-2 text-2xl font-semibold text-[var(--text-primary)]">
            {report.workoutsInRange} workouts
          </p>
          <p className="mt-1 text-xs text-[var(--text-secondary)]">
            {report.workoutTotalMinutesInRange} training minutes · Weekly consistency:{' '}
            {fitnessAnalytics.weeklyConsistencyPercent}%
          </p>
          <div className="mt-3 flex flex-wrap gap-1.5">
            {fitnessAnalytics.personalRecords.slice(0, 4).map((pr) => (
              <Badge key={pr.exerciseName} tone="amber">
                {pr.exerciseName}: {pr.maxWeight}
                {pr.weightUnit}
              </Badge>
            ))}
          </div>
        </Card>

        {/* Projects & Placement */}
        <Card className="p-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <FolderKanban className="h-4 w-4 text-[#FBBF24]" />
              <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                Projects & Placement
              </h3>
            </div>
            <Badge tone="amber">
              {careerAnalytics.averageActiveProgress}% avg progress
            </Badge>
          </div>
          <p className="mt-2 text-2xl font-semibold text-[var(--text-primary)]">
            {report.projectTasksDoneInRange} tasks completed
          </p>
          <p className="mt-1 text-xs text-[var(--text-secondary)]">
            Projects completed: {report.projectsCompletedTotal} · Milestones done:{' '}
            {report.milestonesCompletedTotal} · Applications:{' '}
            {report.applicationsTotal} · Prep tasks done:{' '}
            {report.prepTasksCompletedInRange}
          </p>
        </Card>

        {/* Skills */}
        <Card className="p-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Layers className="h-4 w-4 text-[#A78BFA]" />
              <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                Skills & Learning
              </h3>
            </div>
            <Badge tone="violet">
              {skillsAnalytics.learningConsistencyPercent}% consistency
            </Badge>
          </div>
          <p className="mt-2 text-2xl font-semibold text-[var(--text-primary)]">
            {report.learningHoursInRange}h studied
          </p>
          <p className="mt-1 text-xs text-[var(--text-secondary)]">
            {report.learningSessionsInRange} sessions · Roadmap completion:{' '}
            {skillsAnalytics.topicCompletionPercent}% · Streak:{' '}
            {skillsAnalytics.currentLearningStreak}d
          </p>
        </Card>
      </div>

      <Card className="flex items-center gap-2.5 p-4 text-xs text-[var(--text-secondary)]">
        <BarChart3 className="h-4 w-4 text-[var(--text-muted)]" />
        <span>
          All charts and breakdowns reflect real Supabase records filtered in your profile timezone ({streakCalendar.timezone}).
        </span>
      </Card>
    </div>
  );
}
