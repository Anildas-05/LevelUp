import {
  CalendarEventRecord,
  ConsistencyRule,
  DsaProblemRecord,
  JobApplicationRecord,
  LearningLogRecord,
  PlacementPrepTaskRecord,
  ProjectMilestoneRecord,
  ProjectRecord,
  ProjectTaskRecord,
  ReminderRecord,
  SkillTopicRecord,
  WorkoutDayRecord,
  WorkoutSessionRecord,
} from '@/types/levelup';
import {
  getTodayDateStr,
  resolveUserTimezone,
  shiftDateStr,
} from '@/utils/dsaAnalytics';
import { getIsoDayOfWeek } from '@/utils/fitnessAnalytics';

export type GlobalEventCategory =
  | 'DSA'
  | 'Fitness'
  | 'Projects'
  | 'Placement'
  | 'Skills'
  | 'Reminders';

export type GlobalEventStatus = 'Completed' | 'Planned' | 'Missed';

export interface GlobalCalendarEvent {
  id: string;
  sourceId?: string;
  sourceKind:
    | 'dsa'
    | 'workout_session'
    | 'workout_planned'
    | 'project'
    | 'project_task'
    | 'project_milestone'
    | 'application'
    | 'prep_task'
    | 'learning_log'
    | 'skill_topic'
    | 'reminder'
    | 'calendar_event';
  title: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:MM or 'All day'
  category: GlobalEventCategory;
  status: GlobalEventStatus;
  subtitle: string;
  linkTo: string;
  notes?: string;
}

export type UnifiedDayStatus =
  | 'completed'
  | 'partial'
  | 'missed'
  | 'rest'
  | 'inactive';

export interface UnifiedStreakDay {
  date: string;
  status: UnifiedDayStatus;
  isStreakActive: boolean;
  dsaCount: number;
  workoutCount: number;
  projectTasksCount: number;
  learningMinutes: number;
  pillarsActive: number;
}

export interface UnifiedStreakSummary {
  timezone: string;
  todayStr: string;
  currentStreak: number;
  longestStreak: number;
  activeDays: number;
  completedDays: number;
  partialDays: number;
  missedDays: number;
  restDays: number;
  days: UnifiedStreakDay[];
}

export function buildGlobalCalendarEvents(params: {
  dsaProblems: DsaProblemRecord[];
  workoutDays: WorkoutDayRecord[];
  workoutSessions: WorkoutSessionRecord[];
  projects: ProjectRecord[];
  projectTasks: ProjectTaskRecord[];
  milestones: ProjectMilestoneRecord[];
  applications: JobApplicationRecord[];
  prepTasks: PlacementPrepTaskRecord[];
  learningLogs: LearningLogRecord[];
  skillTopics: SkillTopicRecord[];
  reminders: ReminderRecord[];
  calendarEvents: CalendarEventRecord[];
  todayStr: string;
}): GlobalCalendarEvent[] {
  const events: GlobalCalendarEvent[] = [];
  const {
    dsaProblems,
    workoutDays,
    workoutSessions,
    projects,
    projectTasks,
    milestones,
    applications,
    prepTasks,
    learningLogs,
    skillTopics,
    reminders,
    calendarEvents,
    todayStr,
  } = params;

  // 1. DSA Problems
  for (const p of dsaProblems) {
    events.push({
      id: `dsa-${p.id}`,
      sourceId: p.id,
      sourceKind: 'dsa',
      title: `DSA: ${p.title}`,
      date: p.solved_date,
      time: 'All day',
      category: 'DSA',
      status: 'Completed',
      subtitle: `${p.difficulty} · ${p.topic} (${p.platform})`,
      linkTo: '/dsa',
      notes: p.notes,
    });
  }

  // 2. Completed Workouts + Planned Today/Upcoming Workout Days
  const completedWorkoutDates = new Set<string>();
  for (const s of workoutSessions) {
    if (s.status === 'Completed') completedWorkoutDates.add(s.session_date);
    events.push({
      id: `ws-${s.id}`,
      sourceId: s.id,
      sourceKind: 'workout_session',
      title: `Workout: ${s.workout_name}`,
      date: s.session_date,
      time: 'All day',
      category: 'Fitness',
      status: s.status === 'Completed' ? 'Completed' : 'Planned',
      subtitle: `${s.exercises_completed}/${s.exercises_total} exercises · ${s.duration_minutes}m`,
      linkTo: '/fitness',
      notes: s.notes,
    });
  }

  if (workoutDays.length > 0) {
    for (let offset = -7; offset <= 14; offset += 1) {
      const dateStr = shiftDateStr(todayStr, offset);
      if (completedWorkoutDates.has(dateStr)) continue;
      const isoDow = getIsoDayOfWeek(dateStr);
      const dayPlan = workoutDays.find((d) => d.day_of_week === isoDow);
      if (!dayPlan || dayPlan.is_rest_day) continue;

      events.push({
        id: `wplan-${dateStr}`,
        sourceKind: 'workout_planned',
        title: `Workout: ${dayPlan.title}`,
        date: dateStr,
        time: 'Scheduled',
        category: 'Fitness',
        status: dateStr < todayStr ? 'Missed' : 'Planned',
        subtitle: dayPlan.focus_muscles || 'Planned training split',
        linkTo: '/fitness',
      });
    }
  }

  // 3. Projects, Milestones & Project Tasks
  for (const p of projects) {
    if (!p.target_date) continue;
    const status: GlobalEventStatus =
      p.status === 'Completed'
        ? 'Completed'
        : p.target_date < todayStr
        ? 'Missed'
        : 'Planned';
    events.push({
      id: `proj-${p.id}`,
      sourceId: p.id,
      sourceKind: 'project',
      title: `Project Deadline: ${p.name}`,
      date: p.target_date,
      time: 'Deadline',
      category: 'Projects',
      status,
      subtitle: `${p.status} · ${p.progress}%`,
      linkTo: `/projects/${p.id}`,
      notes: p.description,
    });
  }

  for (const m of milestones) {
    if (!m.due_date) continue;
    events.push({
      id: `mile-${m.id}`,
      sourceId: m.id,
      sourceKind: 'project_milestone',
      title: `Milestone: ${m.title}`,
      date: m.due_date,
      time: 'All day',
      category: 'Projects',
      status: m.completed
        ? 'Completed'
        : m.due_date < todayStr
        ? 'Missed'
        : 'Planned',
      subtitle: 'Project milestone',
      linkTo: `/projects/${m.project_id}`,
    });
  }

  for (const t of projectTasks) {
    if (!t.due_date) continue;
    events.push({
      id: `ptask-${t.id}`,
      sourceId: t.id,
      sourceKind: 'project_task',
      title: t.title,
      date: t.due_date,
      time: 'Task',
      category: 'Projects',
      status:
        t.status === 'Done'
          ? 'Completed'
          : t.due_date < todayStr
          ? 'Missed'
          : 'Planned',
      subtitle: `Project task · ${t.priority}`,
      linkTo: `/projects/${t.project_id}`,
      notes: t.notes,
    });
  }

  // 4. Placement Applications & Prep Tasks
  for (const app of applications) {
    if (app.interview_date) {
      events.push({
        id: `app-int-${app.id}`,
        sourceId: app.id,
        sourceKind: 'application',
        title: `Interview: ${app.company_name}`,
        date: app.interview_date,
        time: 'Interview',
        category: 'Placement',
        status: app.interview_date < todayStr ? 'Completed' : 'Planned',
        subtitle: app.job_role,
        linkTo: '/placement-prep',
        notes: app.notes,
      });
    } else if (app.assessment_date) {
      events.push({
        id: `app-ass-${app.id}`,
        sourceId: app.id,
        sourceKind: 'application',
        title: `Assessment: ${app.company_name}`,
        date: app.assessment_date,
        time: 'Assessment',
        category: 'Placement',
        status: app.assessment_date < todayStr ? 'Completed' : 'Planned',
        subtitle: app.job_role,
        linkTo: '/placement-prep',
      });
    } else if (app.deadline) {
      events.push({
        id: `app-dl-${app.id}`,
        sourceId: app.id,
        sourceKind: 'application',
        title: `Deadline: ${app.company_name}`,
        date: app.deadline,
        time: 'Deadline',
        category: 'Placement',
        status: app.deadline < todayStr ? 'Missed' : 'Planned',
        subtitle: app.job_role,
        linkTo: '/placement-prep',
      });
    }
  }

  for (const pt of prepTasks) {
    if (!pt.due_date) continue;
    events.push({
      id: `prep-${pt.id}`,
      sourceId: pt.id,
      sourceKind: 'prep_task',
      title: `Prep: ${pt.title}`,
      date: pt.due_date,
      time: 'Task',
      category: 'Placement',
      status: pt.completed
        ? 'Completed'
        : pt.due_date < todayStr
        ? 'Missed'
        : 'Planned',
      subtitle: `${pt.category} · ${pt.priority}`,
      linkTo: '/placement-prep',
      notes: pt.notes,
    });
  }

  // 5. Learning Sessions & Skill Topic Deadlines
  for (const log of learningLogs) {
    events.push({
      id: `learn-${log.id}`,
      sourceId: log.id,
      sourceKind: 'learning_log',
      title: `Study: ${log.topic}`,
      date: log.logged_date,
      time: `${log.duration_minutes}m`,
      category: 'Skills',
      status: 'Completed',
      subtitle: `Learning session · ${log.duration_minutes} min`,
      linkTo: log.skill_id ? `/skills/${log.skill_id}` : '/skills',
      notes: log.notes,
    });
  }

  for (const st of skillTopics) {
    if (!st.deadline) continue;
    events.push({
      id: `stopic-${st.id}`,
      sourceId: st.id,
      sourceKind: 'skill_topic',
      title: `Topic Goal: ${st.title}`,
      date: st.deadline,
      time: 'Deadline',
      category: 'Skills',
      status: st.completed
        ? 'Completed'
        : st.deadline < todayStr
        ? 'Missed'
        : 'Planned',
      subtitle: `Roadmap topic · ${st.status}`,
      linkTo: `/skills/${st.skill_id}`,
    });
  }

  // 6. Reminders
  for (const r of reminders) {
    const rDate =
      r.remind_date || (r.remind_at ? r.remind_at.slice(0, 10) : todayStr);
    events.push({
      id: `rem-${r.id}`,
      sourceId: r.id,
      sourceKind: 'reminder',
      title: r.title,
      date: rDate,
      time: r.remind_time || '09:00',
      category: 'Reminders',
      status: r.completed
        ? 'Completed'
        : rDate < todayStr
        ? 'Missed'
        : 'Planned',
      subtitle: `${r.category} · ${r.priority} · ${r.repeat_rule}`,
      linkTo: '/calendar',
      notes: r.notes,
    });
  }

  // 7. Custom Calendar Events
  for (const ce of calendarEvents) {
    const cDate = ce.event_date || ce.starts_at.slice(0, 10);
    const mappedCat: GlobalEventCategory =
      ce.category === 'Career'
        ? 'Placement'
        : ce.category === 'General'
        ? 'Reminders'
        : ce.category;
    events.push({
      id: `ce-${ce.id}`,
      sourceId: ce.id,
      sourceKind: 'calendar_event',
      title: ce.title,
      date: cDate,
      time: ce.all_day ? 'All day' : ce.starts_at.slice(11, 16),
      category: mappedCat,
      status: ce.status,
      subtitle: ce.event_type,
      linkTo: '/calendar',
      notes: ce.notes,
    });
  }

  return events.sort((a, b) => a.date.localeCompare(b.date));
}

export function computeUnifiedStreakCalendar(params: {
  dsaProblems: DsaProblemRecord[];
  workoutDays: WorkoutDayRecord[];
  workoutSessions: WorkoutSessionRecord[];
  projectTasks: ProjectTaskRecord[];
  learningLogs: LearningLogRecord[];
  reminders: ReminderRecord[];
  consistencyRule: ConsistencyRule;
  dailyDsaTarget: number;
  preferredTimezone?: string | null;
  daySpan?: number;
}): UnifiedStreakSummary {
  const {
    dsaProblems,
    workoutDays,
    workoutSessions,
    projectTasks,
    learningLogs,
    reminders,
    consistencyRule,
    dailyDsaTarget,
    preferredTimezone,
    daySpan = 90,
  } = params;

  const timezone = resolveUserTimezone(preferredTimezone);
  const todayStr = getTodayDateStr(timezone);

  const dsaByDate = new Map<string, number>();
  for (const p of dsaProblems) {
    dsaByDate.set(p.solved_date, (dsaByDate.get(p.solved_date) ?? 0) + 1);
  }

  const workoutByDate = new Map<string, number>();
  for (const s of workoutSessions) {
    if (s.status === 'Completed') {
      workoutByDate.set(s.session_date, (workoutByDate.get(s.session_date) ?? 0) + 1);
    }
  }

  const tasksByDate = new Map<string, number>();
  for (const t of projectTasks) {
    if (t.status === 'Done') {
      const d = t.due_date || t.updated_at.slice(0, 10);
      tasksByDate.set(d, (tasksByDate.get(d) ?? 0) + 1);
    }
  }

  const learningByDate = new Map<string, number>();
  for (const l of learningLogs) {
    learningByDate.set(
      l.logged_date,
      (learningByDate.get(l.logged_date) ?? 0) + l.duration_minutes
    );
  }

  const missedRemindersByDate = new Set<string>();
  for (const r of reminders) {
    const d = r.remind_date || (r.remind_at ? r.remind_at.slice(0, 10) : null);
    if (d && d < todayStr && !r.completed) {
      missedRemindersByDate.add(d);
    }
  }

  const restDows = new Set(
    workoutDays.filter((d) => d.is_rest_day).map((d) => d.day_of_week)
  );
  const trainingDows = new Set(
    workoutDays.filter((d) => !d.is_rest_day).map((d) => d.day_of_week)
  );

  const rawDays: UnifiedStreakDay[] = [];
  let activeDays = 0;
  let completedDays = 0;
  let partialDays = 0;
  let missedDays = 0;
  let restDays = 0;

  for (let i = daySpan - 1; i >= 0; i -= 1) {
    const date = shiftDateStr(todayStr, -i);
    const isoDow = getIsoDayOfWeek(date);

    const dsaCount = dsaByDate.get(date) ?? 0;
    const workoutCount = workoutByDate.get(date) ?? 0;
    const projectTasksCount = tasksByDate.get(date) ?? 0;
    const learningMinutes = learningByDate.get(date) ?? 0;

    const pillarsActive =
      (dsaCount > 0 ? 1 : 0) +
      (workoutCount > 0 ? 1 : 0) +
      (projectTasksCount > 0 ? 1 : 0) +
      (learningMinutes > 0 ? 1 : 0);

    let meetsGoal = false;
    if (consistencyRule === 'any_pillar') {
      meetsGoal = pillarsActive >= 1;
    } else if (consistencyRule === 'two_pillars') {
      meetsGoal = pillarsActive >= 2;
    } else {
      const dsaOk = dsaCount >= Math.max(1, dailyDsaTarget);
      const workoutOk = restDows.has(isoDow) || workoutCount > 0;
      const studyOk = learningMinutes >= 30;
      meetsGoal = dsaOk && workoutOk && studyOk;
    }

    const isRest = restDows.has(isoDow);
    const hadMissedTraining =
      date < todayStr && trainingDows.has(isoDow) && workoutCount === 0;
    const hadMissedReminder = missedRemindersByDate.has(date);

    let status: UnifiedDayStatus;
    if (meetsGoal) {
      status = 'completed';
      completedDays += 1;
    } else if (pillarsActive > 0) {
      status = 'partial';
      partialDays += 1;
    } else if (isRest && !hadMissedReminder) {
      status = 'rest';
      restDays += 1;
    } else if (hadMissedTraining || hadMissedReminder) {
      status = 'missed';
      missedDays += 1;
    } else {
      status = 'inactive';
    }

    if (pillarsActive > 0) activeDays += 1;

    rawDays.push({
      date,
      status,
      isStreakActive: false,
      dsaCount,
      workoutCount,
      projectTasksCount,
      learningMinutes,
      pillarsActive,
    });
  }

  // Compute current & longest global streaks based on completed/active goal days
  // (planned rest days bridge streaks if no missed activity occurred, or count completed days)
  const isGoalMetMap = new Map<string, UnifiedDayStatus>();
  for (const d of rawDays) isGoalMetMap.set(d.date, d.status);

  const yesterdayStr = shiftDateStr(todayStr, -1);
  let currentStreak = 0;
  let cursor: string | null =
    isGoalMetMap.get(todayStr) === 'completed'
      ? todayStr
      : isGoalMetMap.get(yesterdayStr) === 'completed'
      ? yesterdayStr
      : null;

  const currentStreakDates = new Set<string>();
  while (cursor) {
    const st = isGoalMetMap.get(cursor);
    if (st === 'completed') {
      currentStreak += 1;
      currentStreakDates.add(cursor);
      cursor = shiftDateStr(cursor, -1);
    } else if (st === 'rest') {
      currentStreakDates.add(cursor);
      cursor = shiftDateStr(cursor, -1);
    } else {
      break;
    }
  }

  let longestStreak = 0;
  let run = 0;
  for (const d of rawDays) {
    if (d.status === 'completed') {
      run += 1;
      if (run > longestStreak) longestStreak = run;
    } else if (d.status !== 'rest') {
      run = 0;
    }
  }

  const days = rawDays.map((d) => ({
    ...d,
    isStreakActive: currentStreakDates.has(d.date),
  }));

  return {
    timezone,
    todayStr,
    currentStreak,
    longestStreak,
    activeDays,
    completedDays,
    partialDays,
    missedDays,
    restDays,
    days,
  };
}
