import {
  LearningLogRecord,
  SkillRecord,
  SkillTopicRecord,
} from '@/types/levelup';
import {
  getStartOfWeekStr,
  getTodayDateStr,
  parseDateStrUtc,
  resolveUserTimezone,
  shiftDateStr,
} from '@/utils/dsaAnalytics';

export interface LearningPeriodMetric {
  key: string;
  label: string;
  hours: number;
  minutes: number;
}

export interface SkillsAnalyticsSummary {
  timezone: string;
  todayStr: string;
  activeSkillsCount: number;
  inProgressSkillsCount: number;
  completedSkillsCount: number;
  totalLearningHours: number;
  weeklyLearningHours: number;
  weeklyLearningGoal: number;
  weeklyGoalProgressPercent: number;
  currentLearningStreak: number;
  learningConsistencyPercent: number;
  totalTopicsCount: number;
  completedTopicsCount: number;
  topicCompletionPercent: number;
  weeklyHours8: LearningPeriodMetric[];
  monthlyHours6: LearningPeriodMetric[];
  focusSkillName: string;
}

export function computeSkillsAnalytics(params: {
  skills: SkillRecord[];
  topics: SkillTopicRecord[];
  learningLogs: LearningLogRecord[];
  weeklyGoalHours: number;
  preferredTimezone?: string | null;
}): SkillsAnalyticsSummary {
  const { skills, topics, learningLogs, weeklyGoalHours, preferredTimezone } = params;
  const timezone = resolveUserTimezone(preferredTimezone);
  const todayStr = getTodayDateStr(timezone);
  const weekStartStr = getStartOfWeekStr(todayStr);

  const activeSkillsCount = skills.filter((s) => s.status !== 'Completed').length;
  const inProgressSkillsCount = skills.filter(
    (s) => s.status === 'In Progress' || s.status === 'Active' || s.status === 'On Track'
  ).length;
  const completedSkillsCount = skills.filter((s) => s.status === 'Completed').length;

  const loggedMinutesTotal = learningLogs.reduce(
    (acc, l) => acc + (l.duration_minutes || 0),
    0
  );
  const skillHoursSum = skills.reduce(
    (acc, s) => acc + Number(s.learning_hours || 0),
    0
  );
  const totalLearningHours = Number(
    Math.max(skillHoursSum, loggedMinutesTotal / 60).toFixed(1)
  );

  const weeklyMinutes = learningLogs
    .filter((l) => l.logged_date >= weekStartStr && l.logged_date <= todayStr)
    .reduce((acc, l) => acc + (l.duration_minutes || 0), 0);

  const weeklyLearningHours = Number((weeklyMinutes / 60).toFixed(1));
  const safeGoal = Math.max(1, weeklyGoalHours || 12);
  const weeklyGoalProgressPercent = Math.min(
    100,
    Math.round((weeklyLearningHours / safeGoal) * 100)
  );

  // Streak & consistency from learning_logs
  const activeDatesSet = new Set(learningLogs.map((l) => l.logged_date));
  const yesterdayStr = shiftDateStr(todayStr, -1);
  let currentLearningStreak = 0;
  let cursor = activeDatesSet.has(todayStr)
    ? todayStr
    : activeDatesSet.has(yesterdayStr)
    ? yesterdayStr
    : null;
  while (cursor && activeDatesSet.has(cursor)) {
    currentLearningStreak += 1;
    cursor = shiftDateStr(cursor, -1);
  }

  let activeLast30 = 0;
  for (let i = 0; i < 30; i += 1) {
    if (activeDatesSet.has(shiftDateStr(todayStr, -i))) activeLast30 += 1;
  }
  const learningConsistencyPercent = Math.round((activeLast30 / 30) * 100);

  // Weekly hours (8 weeks)
  const weeklyHours8: LearningPeriodMetric[] = [];
  for (let w = 7; w >= 0; w -= 1) {
    const start = shiftDateStr(weekStartStr, -w * 7);
    const end = shiftDateStr(start, 6);
    const mins = learningLogs
      .filter((l) => l.logged_date >= start && l.logged_date <= end)
      .reduce((acc, l) => acc + (l.duration_minutes || 0), 0);
    weeklyHours8.push({
      key: start,
      label: parseDateStrUtc(start).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        timeZone: 'UTC',
      }),
      minutes: mins,
      hours: Number((mins / 60).toFixed(1)),
    });
  }

  // Monthly hours (6 months)
  const monthlyHours6: LearningPeriodMetric[] = [];
  const todayUtc = parseDateStrUtc(todayStr);
  for (let m = 5; m >= 0; m -= 1) {
    const dt = new Date(
      Date.UTC(todayUtc.getUTCFullYear(), todayUtc.getUTCMonth() - m, 1)
    );
    const prefix = dt.toISOString().slice(0, 7);
    const mins = learningLogs
      .filter((l) => l.logged_date.startsWith(prefix))
      .reduce((acc, l) => acc + (l.duration_minutes || 0), 0);
    monthlyHours6.push({
      key: prefix,
      label: dt.toLocaleDateString('en-US', { month: 'short', timeZone: 'UTC' }),
      minutes: mins,
      hours: Number((mins / 60).toFixed(1)),
    });
  }

  const totalTopicsCount = topics.length;
  const completedTopicsCount = topics.filter((t) => t.completed).length;
  const topicCompletionPercent =
    totalTopicsCount > 0
      ? Math.round((completedTopicsCount / totalTopicsCount) * 100)
      : 0;

  const focusSkillName =
    skills.find((s) => s.status === 'In Progress')?.name ??
    skills[0]?.name ??
    'Start a skill roadmap';

  return {
    timezone,
    todayStr,
    activeSkillsCount,
    inProgressSkillsCount,
    completedSkillsCount,
    totalLearningHours,
    weeklyLearningHours,
    weeklyLearningGoal: safeGoal,
    weeklyGoalProgressPercent,
    currentLearningStreak,
    learningConsistencyPercent,
    totalTopicsCount,
    completedTopicsCount,
    topicCompletionPercent,
    weeklyHours8,
    monthlyHours6,
    focusSkillName,
  };
}
