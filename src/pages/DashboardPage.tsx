import { useMemo, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { AppShellOutletContext } from '@/components/layout/AppShell';
import { DailyOverviewCard } from '@/components/dashboard/DailyOverviewCard';
import { QuoteCard } from '@/components/dashboard/QuoteCard';
import { PillarGrid } from '@/components/dashboard/PillarGrid';
import { TodaysFocusCard } from '@/components/dashboard/TodaysFocusCard';
import { WeeklyActivityChart } from '@/components/dashboard/WeeklyActivityChart';
import { UpcomingTimeline } from '@/components/dashboard/UpcomingTimeline';
import { QuickActionsBar } from '@/components/dashboard/QuickActionsBar';
import { DashboardSkeleton } from '@/components/ui/Skeleton';
import {
  SAMPLE_DAILY_OVERVIEW,
  SAMPLE_FOCUS_TASKS,
  SAMPLE_PILLARS,
  SAMPLE_UPCOMING,
  SAMPLE_WEEKLY_ACTIVITY,
} from '@/data/sampleData';
import { FocusTask, PillarSummary, UpcomingItem, WeeklyActivityDay } from '@/types/levelup';
import { LEVELUP_BRAND } from '@/components/brand/LevelUpLogo';
import { useDsa } from '@/context/DsaContext';
import { useFitness } from '@/context/FitnessContext';
import { useCareer } from '@/context/CareerContext';
import { useSkills } from '@/context/SkillsContext';
import { useCalendarReminders } from '@/context/CalendarRemindersContext';
import { useAuth } from '@/context/AuthContext';
import { parseDateStrUtc, shiftDateStr } from '@/utils/dsaAnalytics';

type ViewMode = 'sample' | 'empty' | 'loading';

export function DashboardPage() {
  const { openQuickAction } = useOutletContext<AppShellOutletContext>();
  const { isConfigured, user } = useAuth();
  const { problems: dsaProblems, dailyTarget, analytics: dsaAnalytics } = useDsa();
  const { sessions: workoutSessions, analytics: fitnessAnalytics } = useFitness();
  const { analytics: careerAnalytics } = useCareer();
  const { learningLogs, analytics: skillsAnalytics } = useSkills();
  const {
    reminders,
    unifiedEvents,
    streakCalendar,
    setReminderDone,
  } = useCalendarReminders();

  const [viewMode, setViewMode] = useState<ViewMode>('sample');
  const [sampleTasks, setSampleTasks] = useState<FocusTask[]>(SAMPLE_FOCUS_TASKS);

  const isLive = Boolean(isConfigured && user);

  const liveFocusTasks: FocusTask[] = useMemo(() => {
    if (!isLive) return sampleTasks;
    return reminders
      .filter((r) => !r.remind_date || r.remind_date <= streakCalendar.todayStr)
      .map((r) => ({
        id: r.id,
        title: r.title,
        category: r.category,
        priority: r.priority,
        estimatedMinutes: r.estimated_minutes,
        timeBlock: r.time_block,
        completed: r.completed,
        hasReminder: true,
        reminderTime: r.remind_time || undefined,
      }));
  }, [isLive, sampleTasks, reminders, streakCalendar.todayStr]);

  const toggleTask = async (id: string) => {
    if (isLive) {
      const target = reminders.find((r) => r.id === id);
      if (target) {
        await setReminderDone(id, !target.completed);
      }
      return;
    }
    setSampleTasks((prev) =>
      prev.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t))
    );
  };

  const liveOverview = useMemo(() => {
    const completed = liveFocusTasks.filter((t) => t.completed).length;
    const total = liveFocusTasks.length;
    const pct = total > 0 ? Math.round((completed / total) * 100) : 0;

    if (!isLive) {
      return {
        ...SAMPLE_DAILY_OVERVIEW,
        tasksCompleted: completed,
        totalTasks: total,
        completionPercent: pct,
      };
    }

    return {
      completionPercent: pct,
      tasksCompleted: completed,
      totalTasks: total,
      streakDays: streakCalendar.currentStreak,
      weeklyTrendDelta: `${streakCalendar.activeDays} active days`,
    };
  }, [isLive, liveFocusTasks, streakCalendar]);

  const livePillars: PillarSummary = useMemo(() => {
    if (!isLive) return SAMPLE_PILLARS;
    const todaysSession = fitnessAnalytics.todaysSession;
    const todaysDay = fitnessAnalytics.todaysWorkoutDay;
    const totalExercises =
      todaysSession?.exercises_total ?? fitnessAnalytics.todaysExercises.length;
    const completedExercises = todaysSession?.exercises_completed ?? 0;

    return {
      dsa: {
        solvedToday: dsaAnalytics.solvedToday,
        dailyTarget,
        streakDays: dsaAnalytics.currentStreak,
        lastTopic: dsaAnalytics.lastTopic,
      },
      fitness: {
        workoutName: todaysDay?.title ?? 'No workout split set',
        exercisesCompleted: completedExercises,
        exercisesTotal: totalExercises,
        status: todaysSession ? 'Completed' : 'Scheduled',
      },
      projects: {
        activeCount: careerAnalytics.activeProjectsCount,
        todaysPriority: careerAnalytics.todaysProjectPriorityLabel,
        upcomingDeadline: careerAnalytics.nearestDeadlineLabel,
      },
      skills: {
        activeCount: skillsAnalytics.activeSkillsCount,
        hoursThisWeek: skillsAnalytics.weeklyLearningHours,
        weeklyTargetHours: skillsAnalytics.weeklyLearningGoal,
        focusSkill: skillsAnalytics.focusSkillName,
      },
    };
  }, [
    isLive,
    dsaAnalytics,
    dailyTarget,
    fitnessAnalytics,
    careerAnalytics,
    skillsAnalytics,
  ]);

  const liveWeeklyActivity: WeeklyActivityDay[] = useMemo(() => {
    if (!isLive) return SAMPLE_WEEKLY_ACTIVITY;
    const result: WeeklyActivityDay[] = [];
    for (let i = 6; i >= 0; i -= 1) {
      const dateStr = shiftDateStr(streakCalendar.todayStr, -i);
      const dt = parseDateStrUtc(dateStr);
      const day = dt.toLocaleDateString('en-US', {
        weekday: 'short',
        timeZone: 'UTC',
      });
      const dateLabel = dt.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        timeZone: 'UTC',
      });

      const dsaMins = dsaProblems
        .filter((p) => p.solved_date === dateStr)
        .reduce((acc, p) => acc + (p.time_spent_minutes || 25), 0);
      const fitMins = workoutSessions
        .filter((s) => s.status === 'Completed' && s.session_date === dateStr)
        .reduce((acc, s) => acc + (s.duration_minutes || 45), 0);
      const projMins = 0;
      const skillMins = learningLogs
        .filter((l) => l.logged_date === dateStr)
        .reduce((acc, l) => acc + l.duration_minutes, 0);

      result.push({
        day,
        dateLabel,
        dsa: dsaMins,
        fitness: fitMins,
        projects: projMins,
        skills: skillMins,
        totalMinutes: dsaMins + fitMins + projMins + skillMins,
      });
    }
    return result;
  }, [isLive, streakCalendar.todayStr, dsaProblems, workoutSessions, learningLogs]);

  const liveUpcoming: UpcomingItem[] = useMemo(() => {
    if (!isLive) return SAMPLE_UPCOMING;
    return unifiedEvents
      .filter((e) => e.status === 'Planned' && e.date >= streakCalendar.todayStr)
      .slice(0, 6)
      .map((e) => ({
        id: e.id,
        title: e.title,
        type:
          e.category === 'Fitness'
            ? 'Workout'
            : e.category === 'Skills'
            ? 'Learning'
            : e.category === 'Projects'
            ? 'Deadline'
            : 'Reminder',
        timeLabel: `${e.date} · ${e.time}`,
        category:
          e.category === 'Placement'
            ? 'Career'
            : e.category === 'Reminders'
            ? 'General'
            : e.category,
      }));
  }, [isLive, unifiedEvents, streakCalendar.todayStr]);

  const isEmpty = viewMode === 'empty';

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="text-[11px] font-medium tracking-wider text-[var(--accent-emerald)] uppercase">
            {LEVELUP_BRAND.name} · {LEVELUP_BRAND.tagline}
          </p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-[var(--text-primary)] sm:text-[26px]">
            Your progress, at a glance.
          </h1>
        </div>

        <div
          className="inline-flex w-fit items-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] p-0.5 text-[11px]"
          role="group"
          aria-label="Dashboard preview mode"
        >
          {(
            [
              { id: 'sample', label: isLive ? 'Live Workspace' : 'Sample Data' },
              { id: 'empty', label: 'Empty State' },
              { id: 'loading', label: 'Skeleton' },
            ] as const
          ).map((mode) => (
            <button
              key={mode.id}
              type="button"
              onClick={() => setViewMode(mode.id)}
              className={`rounded-md px-2.5 py-1 font-medium transition-colors ${
                viewMode === mode.id
                  ? 'bg-[var(--bg-elevated)] text-[var(--text-primary)]'
                  : 'text-[var(--text-muted)] hover:text-[var(--text-secondary)]'
              }`}
            >
              {mode.label}
            </button>
          ))}
        </div>
      </div>

      <QuickActionsBar onAction={openQuickAction} />

      {viewMode === 'loading' ? (
        <DashboardSkeleton />
      ) : (
        <>
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
            <DailyOverviewCard stats={liveOverview} isEmpty={isEmpty} />
            <QuoteCard />
          </div>

          <PillarGrid pillars={livePillars} isEmpty={isEmpty} />

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
            <div className="lg:col-span-2 space-y-4">
              <TodaysFocusCard
                tasks={liveFocusTasks}
                onToggleTask={toggleTask}
                onAddReminder={() => openQuickAction('reminder')}
                isEmpty={isEmpty}
              />
              <WeeklyActivityChart
                data={liveWeeklyActivity}
                isEmpty={isEmpty}
              />
            </div>

            <div className="space-y-4">
              <UpcomingTimeline
                items={liveUpcoming}
                onCreateReminder={() => openQuickAction('reminder')}
                isEmpty={isEmpty}
              />
            </div>
          </div>
        </>
      )}
    </div>
  );
}
