import {
  DsaProblemRecord,
  JobApplicationRecord,
  LearningLogRecord,
  PlacementPrepTaskRecord,
  ProjectMilestoneRecord,
  ProjectRecord,
  ProjectTaskRecord,
  ReminderRecord,
  SkillRecord,
  WorkoutSessionRecord,
} from '@/types/levelup';
import { getStartOfWeekStr, shiftDateStr } from '@/utils/dsaAnalytics';

export type AnalyticsRangeKey = '7d' | '30d' | '90d' | 'year' | 'custom';

export interface ProductivityTrendPoint {
  date: string;
  label: string;
  dsa: number;
  fitness: number;
  projects: number;
  skills: number;
  total: number;
}

export interface GlobalAnalyticsReport {
  startDate: string;
  endDate: string;
  totalTasksCompleted: number;
  dailyCompletionCount: number;
  weeklyCompletionCount: number;
  monthlyCompletionCount: number;
  dsaSolvedInRange: number;
  dsaTopicBreakdown: { topic: string; count: number }[];
  dsaDifficultyBreakdown: { easy: number; medium: number; hard: number };
  workoutsInRange: number;
  workoutTotalMinutesInRange: number;
  projectTasksDoneInRange: number;
  projectsCompletedTotal: number;
  milestonesCompletedTotal: number;
  learningHoursInRange: number;
  learningSessionsInRange: number;
  applicationsTotal: number;
  prepTasksCompletedInRange: number;
  trends: ProductivityTrendPoint[];
}

export function resolveRangeBounds(
  range: AnalyticsRangeKey,
  todayStr: string,
  customFrom: string,
  customTo: string
): { startDate: string; endDate: string } {
  if (range === '7d') return { startDate: shiftDateStr(todayStr, -6), endDate: todayStr };
  if (range === '30d') return { startDate: shiftDateStr(todayStr, -29), endDate: todayStr };
  if (range === '90d') return { startDate: shiftDateStr(todayStr, -89), endDate: todayStr };
  if (range === 'year') return { startDate: shiftDateStr(todayStr, -364), endDate: todayStr };

  const start = customFrom || shiftDateStr(todayStr, -29);
  const end = customTo || todayStr;
  return start <= end ? { startDate: start, endDate: end } : { startDate: end, endDate: start };
}

export function computeGlobalAnalytics(params: {
  range: AnalyticsRangeKey;
  todayStr: string;
  customFrom: string;
  customTo: string;
  dsaProblems: DsaProblemRecord[];
  workoutSessions: WorkoutSessionRecord[];
  projects: ProjectRecord[];
  projectTasks: ProjectTaskRecord[];
  milestones: ProjectMilestoneRecord[];
  skills: SkillRecord[];
  learningLogs: LearningLogRecord[];
  applications: JobApplicationRecord[];
  prepTasks: PlacementPrepTaskRecord[];
  reminders: ReminderRecord[];
}): GlobalAnalyticsReport {
  const { startDate, endDate } = resolveRangeBounds(
    params.range,
    params.todayStr,
    params.customFrom,
    params.customTo
  );

  const inRange = (d?: string | null) =>
    Boolean(d && d >= startDate && d <= endDate);

  const dsaInRange = params.dsaProblems.filter((p) => inRange(p.solved_date));
  const workoutsInRange = params.workoutSessions.filter(
    (s) => s.status === 'Completed' && inRange(s.session_date)
  );
  const projectTasksInRange = params.projectTasks.filter(
    (t) =>
      t.status === 'Done' &&
      inRange(t.due_date || t.updated_at.slice(0, 10))
  );
  const learningInRange = params.learningLogs.filter((l) =>
    inRange(l.logged_date)
  );
  const prepInRange = params.prepTasks.filter(
    (t) =>
      t.completed && inRange(t.due_date || t.updated_at.slice(0, 10))
  );
  const remindersInRange = params.reminders.filter(
    (r) =>
      r.completed &&
      inRange(r.remind_date || r.updated_at.slice(0, 10))
  );

  const totalTasksCompleted =
    dsaInRange.length +
    workoutsInRange.length +
    projectTasksInRange.length +
    learningInRange.length +
    prepInRange.length +
    remindersInRange.length;

  const weekStart = getStartOfWeekStr(params.todayStr);
  const monthPrefix = params.todayStr.slice(0, 7);

  const countOnPredicate = (pred: (d: string) => boolean) =>
    params.dsaProblems.filter((p) => pred(p.solved_date)).length +
    params.workoutSessions.filter(
      (s) => s.status === 'Completed' && pred(s.session_date)
    ).length +
    params.projectTasks.filter(
      (t) => t.status === 'Done' && pred(t.due_date || t.updated_at.slice(0, 10))
    ).length +
    params.learningLogs.filter((l) => pred(l.logged_date)).length;

  const dailyCompletionCount = countOnPredicate((d) => d === params.todayStr);
  const weeklyCompletionCount = countOnPredicate(
    (d) => d >= weekStart && d <= params.todayStr
  );
  const monthlyCompletionCount = countOnPredicate((d) =>
    d.startsWith(monthPrefix)
  );

  // DSA Breakdown
  const topicCounts = new Map<string, number>();
  let easy = 0;
  let medium = 0;
  let hard = 0;
  for (const p of dsaInRange) {
    topicCounts.set(p.topic, (topicCounts.get(p.topic) ?? 0) + 1);
    if (p.difficulty === 'Easy') easy += 1;
    else if (p.difficulty === 'Medium') medium += 1;
    else hard += 1;
  }

  const dsaTopicBreakdown = Array.from(topicCounts.entries())
    .map(([topic, count]) => ({ topic, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 8);

  const workoutTotalMinutesInRange = workoutsInRange.reduce(
    (acc, w) => acc + (w.duration_minutes || 0),
    0
  );

  const learningMinutesInRange = learningInRange.reduce(
    (acc, l) => acc + (l.duration_minutes || 0),
    0
  );

  // Daily trend points (last 14 days within endDate)
  const trends: ProductivityTrendPoint[] = [];
  for (let i = 13; i >= 0; i -= 1) {
    const d = shiftDateStr(endDate, -i);
    if (d < startDate) continue;
    const dsa = params.dsaProblems.filter((p) => p.solved_date === d).length;
    const fitness = params.workoutSessions.filter(
      (s) => s.status === 'Completed' && s.session_date === d
    ).length;
    const projects = params.projectTasks.filter(
      (t) =>
        t.status === 'Done' && (t.due_date || t.updated_at.slice(0, 10)) === d
    ).length;
    const skills = params.learningLogs.filter((l) => l.logged_date === d).length;

    trends.push({
      date: d,
      label: d.slice(5),
      dsa,
      fitness,
      projects,
      skills,
      total: dsa + fitness + projects + skills,
    });
  }

  return {
    startDate,
    endDate,
    totalTasksCompleted,
    dailyCompletionCount,
    weeklyCompletionCount,
    monthlyCompletionCount,
    dsaSolvedInRange: dsaInRange.length,
    dsaTopicBreakdown,
    dsaDifficultyBreakdown: { easy, medium, hard },
    workoutsInRange: workoutsInRange.length,
    workoutTotalMinutesInRange,
    projectTasksDoneInRange: projectTasksInRange.length,
    projectsCompletedTotal: params.projects.filter(
      (p) => p.status === 'Completed'
    ).length,
    milestonesCompletedTotal: params.milestones.filter((m) => m.completed).length,
    learningHoursInRange: Number((learningMinutesInRange / 60).toFixed(1)),
    learningSessionsInRange: learningInRange.length,
    applicationsTotal: params.applications.length,
    prepTasksCompletedInRange: prepInRange.length,
    trends,
  };
}
