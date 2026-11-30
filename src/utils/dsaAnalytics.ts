import { DsaProblemRecord, DsaTopic } from '@/types/levelup';

/**
 * Resolves a valid IANA timezone string from profile settings,
 * falling back to the browser's local timezone or UTC.
 */
export function resolveUserTimezone(preferred?: string | null): string {
  const candidate = preferred?.trim();
  if (candidate && candidate !== 'IST (UTC+5:30)') {
    try {
      Intl.DateTimeFormat('en-CA', { timeZone: candidate }).format(new Date());
      return candidate;
    } catch {
      // Fallback below
    }
  } else if (candidate === 'IST (UTC+5:30)') {
    return 'Asia/Kolkata';
  }

  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
  } catch {
    return 'UTC';
  }
}

export function getTodayDateStr(timezone: string, now: Date = new Date()): string {
  try {
    return new Intl.DateTimeFormat('en-CA', {
      timeZone: timezone,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).format(now);
  } catch {
    return now.toISOString().slice(0, 10);
  }
}

export function parseDateStrUtc(dateStr: string): Date {
  const [y, m, d] = dateStr.split('-').map(Number);
  return new Date(Date.UTC(y, (m || 1) - 1, d || 1));
}

export function formatDateStrUtc(date: Date): string {
  return date.toISOString().slice(0, 10);
}

export function shiftDateStr(dateStr: string, deltaDays: number): string {
  const dt = parseDateStrUtc(dateStr);
  dt.setUTCDate(dt.getUTCDate() + deltaDays);
  return formatDateStrUtc(dt);
}

export function getStartOfWeekStr(dateStr: string): string {
  // Monday as start of week
  const dt = parseDateStrUtc(dateStr);
  const day = dt.getUTCDay(); // 0 = Sun, 1 = Mon ... 6 = Sat
  const diffToMon = day === 0 ? -6 : 1 - day;
  dt.setUTCDate(dt.getUTCDate() + diffToMon);
  return formatDateStrUtc(dt);
}

export interface HeatmapDay {
  date: string;
  count: number;
  level: 0 | 1 | 2 | 3 | 4;
  dayOfWeek: number; // 0 = Sun .. 6 = Sat
  label: string;
}

export interface DailyPoint {
  date: string;
  label: string;
  count: number;
}

export interface PeriodBarPoint {
  key: string;
  label: string;
  count: number;
}

export interface CumulativePoint {
  date: string;
  label: string;
  total: number;
}

export interface TopicStat {
  topic: DsaTopic;
  count: number;
  easy: number;
  medium: number;
  hard: number;
  sharePercent: number;
}

export interface DsaAnalyticsSummary {
  timezone: string;
  todayStr: string;
  total: number;
  easy: number;
  medium: number;
  hard: number;
  solvedToday: number;
  solvedThisWeek: number;
  solvedThisMonth: number;
  currentStreak: number;
  longestStreak: number;
  weeklyStreak: number;
  activeDays: number;
  dailyGoalMetToday: boolean;
  dailyGoalProgressPercent: number;
  goalCompletionRateActiveDays: number;
  goalCompletionRate30Days: number;
  dailyCounts: Record<string, number>;
  heatmapDays: HeatmapDay[];
  dailyChart14: DailyPoint[];
  weeklyChart8: PeriodBarPoint[];
  monthlyChart6: PeriodBarPoint[];
  cumulativeSeries: CumulativePoint[];
  topicStats: TopicStat[];
  lastTopic: string;
}

function getHeatmapLevel(count: number, target: number): 0 | 1 | 2 | 3 | 4 {
  if (count <= 0) return 0;
  if (count >= Math.max(target, 4)) return 4;
  if (count >= Math.max(Math.ceil(target * 0.75), 3)) return 3;
  if (count >= 2) return 2;
  return 1;
}

export function computeDsaAnalytics(
  problems: DsaProblemRecord[],
  dailyTarget: number,
  preferredTimezone?: string | null
): DsaAnalyticsSummary {
  const timezone = resolveUserTimezone(preferredTimezone);
  const todayStr = getTodayDateStr(timezone);
  const currentMonthPrefix = todayStr.slice(0, 7);
  const weekStartStr = getStartOfWeekStr(todayStr);

  const solvedProblems = problems.filter((p) => p.status === 'Solved' || !p.status);

  let easy = 0;
  let medium = 0;
  let hard = 0;
  let solvedToday = 0;
  let solvedThisWeek = 0;
  let solvedThisMonth = 0;

  const dailyCounts: Record<string, number> = {};
  const topicMap = new Map<
    DsaTopic,
    { count: number; easy: number; medium: number; hard: number }
  >();

  for (const p of solvedProblems) {
    if (p.difficulty === 'Easy') easy += 1;
    else if (p.difficulty === 'Medium') medium += 1;
    else if (p.difficulty === 'Hard') hard += 1;

    const d = p.solved_date || p.created_at.slice(0, 10);
    dailyCounts[d] = (dailyCounts[d] ?? 0) + 1;

    if (d === todayStr) solvedToday += 1;
    if (d >= weekStartStr && d <= todayStr) solvedThisWeek += 1;
    if (d.startsWith(currentMonthPrefix)) solvedThisMonth += 1;

    const topicEntry = topicMap.get(p.topic) ?? {
      count: 0,
      easy: 0,
      medium: 0,
      hard: 0,
    };
    topicEntry.count += 1;
    if (p.difficulty === 'Easy') topicEntry.easy += 1;
    else if (p.difficulty === 'Medium') topicEntry.medium += 1;
    else if (p.difficulty === 'Hard') topicEntry.hard += 1;
    topicMap.set(p.topic, topicEntry);
  }

  const total = solvedProblems.length;
  const activeDatesSorted = Object.keys(dailyCounts)
    .filter((d) => dailyCounts[d] > 0)
    .sort();
  const activeDays = activeDatesSorted.length;

  // Current streak: consecutive days ending today or yesterday
  const yesterdayStr = shiftDateStr(todayStr, -1);
  let currentStreak = 0;
  let cursor =
    (dailyCounts[todayStr] ?? 0) > 0
      ? todayStr
      : (dailyCounts[yesterdayStr] ?? 0) > 0
      ? yesterdayStr
      : null;

  while (cursor && (dailyCounts[cursor] ?? 0) > 0) {
    currentStreak += 1;
    cursor = shiftDateStr(cursor, -1);
  }

  // Longest streak across all active dates
  let longestStreak = 0;
  let run = 0;
  let prevDate: string | null = null;
  for (const d of activeDatesSorted) {
    if (prevDate && shiftDateStr(prevDate, 1) === d) {
      run += 1;
    } else {
      run = 1;
    }
    if (run > longestStreak) longestStreak = run;
    prevDate = d;
  }

  // Weekly streak: consecutive weeks (Mon-Sun) with >= 1 solved problem
  const activeWeeks = new Set<string>();
  for (const d of activeDatesSorted) {
    activeWeeks.add(getStartOfWeekStr(d));
  }
  const prevWeekStartStr = shiftDateStr(weekStartStr, -7);
  let weeklyStreak = 0;
  let weekCursor = activeWeeks.has(weekStartStr)
    ? weekStartStr
    : activeWeeks.has(prevWeekStartStr)
    ? prevWeekStartStr
    : null;
  while (weekCursor && activeWeeks.has(weekCursor)) {
    weeklyStreak += 1;
    weekCursor = shiftDateStr(weekCursor, -7);
  }

  // Goal completion metrics
  const safeTarget = Math.max(1, dailyTarget);
  const dailyGoalMetToday = solvedToday >= safeTarget;
  const dailyGoalProgressPercent = Math.min(
    100,
    Math.round((solvedToday / safeTarget) * 100)
  );

  const activeDaysMeetingGoal = activeDatesSorted.filter(
    (d) => (dailyCounts[d] ?? 0) >= safeTarget
  ).length;
  const goalCompletionRateActiveDays =
    activeDays > 0 ? Math.round((activeDaysMeetingGoal / activeDays) * 100) : 0;

  let daysMeetingGoal30 = 0;
  for (let i = 0; i < 30; i += 1) {
    const d = shiftDateStr(todayStr, -i);
    if ((dailyCounts[d] ?? 0) >= safeTarget) daysMeetingGoal30 += 1;
  }
  const goalCompletionRate30Days = Math.round((daysMeetingGoal30 / 30) * 100);

  // 365-day GitHub-style heatmap ending today
  const heatmapDays: HeatmapDay[] = [];
  for (let i = 364; i >= 0; i -= 1) {
    const date = shiftDateStr(todayStr, -i);
    const count = dailyCounts[date] ?? 0;
    const utcDate = parseDateStrUtc(date);
    const label = utcDate.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      timeZone: 'UTC',
    });
    heatmapDays.push({
      date,
      count,
      level: getHeatmapLevel(count, safeTarget),
      dayOfWeek: utcDate.getUTCDay(),
      label,
    });
  }

  // Daily chart (last 14 days)
  const dailyChart14: DailyPoint[] = [];
  for (let i = 13; i >= 0; i -= 1) {
    const date = shiftDateStr(todayStr, -i);
    const utcDate = parseDateStrUtc(date);
    dailyChart14.push({
      date,
      label: utcDate.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        timeZone: 'UTC',
      }),
      count: dailyCounts[date] ?? 0,
    });
  }

  // Weekly chart (last 8 weeks)
  const weeklyChart8: PeriodBarPoint[] = [];
  for (let w = 7; w >= 0; w -= 1) {
    const start = shiftDateStr(weekStartStr, -w * 7);
    const end = shiftDateStr(start, 6);
    let sum = 0;
    for (const [d, c] of Object.entries(dailyCounts)) {
      if (d >= start && d <= end) sum += c;
    }
    const utcStart = parseDateStrUtc(start);
    weeklyChart8.push({
      key: start,
      label: utcStart.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        timeZone: 'UTC',
      }),
      count: sum,
    });
  }

  // Monthly chart (last 6 months)
  const monthlyChart6: PeriodBarPoint[] = [];
  const todayUtc = parseDateStrUtc(todayStr);
  for (let m = 5; m >= 0; m -= 1) {
    const dt = new Date(
      Date.UTC(todayUtc.getUTCFullYear(), todayUtc.getUTCMonth() - m, 1)
    );
    const prefix = dt.toISOString().slice(0, 7);
    let sum = 0;
    for (const [d, c] of Object.entries(dailyCounts)) {
      if (d.startsWith(prefix)) sum += c;
    }
    monthlyChart6.push({
      key: prefix,
      label: dt.toLocaleDateString('en-US', {
        month: 'short',
        timeZone: 'UTC',
      }),
      count: sum,
    });
  }

  // Cumulative progression (last 12 weeks)
  const cumulativeSeries: CumulativePoint[] = [];
  const twelveWeeksStart = shiftDateStr(weekStartStr, -11 * 7);
  let runningBefore = 0;
  for (const [d, c] of Object.entries(dailyCounts)) {
    if (d < twelveWeeksStart) runningBefore += c;
  }
  let cumulative = runningBefore;
  for (let w = 11; w >= 0; w -= 1) {
    const start = shiftDateStr(weekStartStr, -w * 7);
    const end = shiftDateStr(start, 6);
    for (const [d, c] of Object.entries(dailyCounts)) {
      if (d >= start && d <= end) cumulative += c;
    }
    const utcEnd = parseDateStrUtc(end > todayStr ? todayStr : end);
    cumulativeSeries.push({
      date: end,
      label: utcEnd.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        timeZone: 'UTC',
      }),
      total: cumulative,
    });
  }

  // Topic stats
  const topicStats: TopicStat[] = Array.from(topicMap.entries())
    .map(([topic, vals]) => ({
      topic,
      ...vals,
      sharePercent: total > 0 ? Math.round((vals.count / total) * 100) : 0,
    }))
    .sort((a, b) => b.count - a.count);

  const lastTopic = solvedProblems[0]?.topic ?? 'No problems logged yet';

  return {
    timezone,
    todayStr,
    total,
    easy,
    medium,
    hard,
    solvedToday,
    solvedThisWeek,
    solvedThisMonth,
    currentStreak,
    longestStreak,
    weeklyStreak,
    activeDays,
    dailyGoalMetToday,
    dailyGoalProgressPercent,
    goalCompletionRateActiveDays,
    goalCompletionRate30Days,
    dailyCounts,
    heatmapDays,
    dailyChart14,
    weeklyChart8,
    monthlyChart6,
    cumulativeSeries,
    topicStats,
    lastTopic,
  };
}
