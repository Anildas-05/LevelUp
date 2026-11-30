import {
  BodyMeasurementRecord,
  ExerciseLogRecord,
  WorkoutDayRecord,
  WorkoutExerciseRecord,
  WorkoutSessionRecord,
  WorkoutSplitRecord,
} from '@/types/levelup';
import {
  getStartOfWeekStr,
  getTodayDateStr,
  parseDateStrUtc,
  resolveUserTimezone,
  shiftDateStr,
} from '@/utils/dsaAnalytics';

export function getIsoDayOfWeek(dateStr: string): number {
  const dt = parseDateStrUtc(dateStr);
  const dow = dt.getUTCDay(); // 0 = Sun .. 6 = Sat
  return dow === 0 ? 7 : dow; // 1 = Mon .. 7 = Sun
}

export interface PersonalRecord {
  exerciseName: string;
  muscleGroup: string;
  maxWeight: number;
  weightUnit: 'kg' | 'lbs';
  reps: string;
  achievedDate: string;
}

export interface ExerciseProgressionPoint {
  date: string;
  label: string;
  weight: number;
  setsCompleted: number;
}

export interface PeriodWorkoutMetric {
  key: string;
  label: string;
  sessions: number;
  minutes: number;
}

export type CalendarDayStatus =
  | 'completed'
  | 'rest'
  | 'planned'
  | 'missed'
  | 'future';

export interface FitnessCalendarCell {
  date: string;
  dayNumber: number;
  status: CalendarDayStatus;
  workoutTitle: string;
  sessionMinutes?: number;
}

export interface FitnessAnalyticsSummary {
  timezone: string;
  todayStr: string;
  todayIsoDow: number;
  activeSplit: WorkoutSplitRecord | null;
  activeDays: WorkoutDayRecord[];
  todaysWorkoutDay: WorkoutDayRecord | null;
  todaysExercises: WorkoutExerciseRecord[];
  todaysSession: WorkoutSessionRecord | null;
  weeklyWorkoutStreak: number;
  workoutsThisMonth: number;
  totalWorkoutMinutes: number;
  weeklyConsistencyPercent: number;
  todaysProgressPercent: number;
  weeklyFrequency8: PeriodWorkoutMetric[];
  monthlyTrends6: PeriodWorkoutMetric[];
  personalRecords: PersonalRecord[];
  exerciseProgressionByName: Record<string, ExerciseProgressionPoint[]>;
  previousPerformanceByName: Record<string, ExerciseLogRecord>;
  measurementTrends: {
    date: string;
    label: string;
    bodyweight: number | null;
    waist: number | null;
    chest: number | null;
    arms: number | null;
  }[];
}

export function computeFitnessAnalytics(params: {
  splits: WorkoutSplitRecord[];
  days: WorkoutDayRecord[];
  exercises: WorkoutExerciseRecord[];
  sessions: WorkoutSessionRecord[];
  exerciseLogs: ExerciseLogRecord[];
  measurements: BodyMeasurementRecord[];
  preferredTimezone?: string | null;
}): FitnessAnalyticsSummary {
  const {
    splits,
    days,
    exercises,
    sessions,
    exerciseLogs,
    measurements,
    preferredTimezone,
  } = params;

  const timezone = resolveUserTimezone(preferredTimezone);
  const todayStr = getTodayDateStr(timezone);
  const todayIsoDow = getIsoDayOfWeek(todayStr);
  const currentMonthPrefix = todayStr.slice(0, 7);

  const activeSplit =
    splits.find((s) => s.is_active) ?? splits[0] ?? null;

  const activeDays = activeSplit
    ? days
        .filter((d) => d.split_id === activeSplit.id)
        .sort((a, b) => a.day_of_week - b.day_of_week)
    : [];

  const todaysWorkoutDay =
    activeDays.find((d) => d.day_of_week === todayIsoDow) ?? null;

  const todaysExercises = todaysWorkoutDay
    ? exercises
        .filter((ex) => ex.workout_day_id === todaysWorkoutDay.id)
        .sort((a, b) => a.sort_order - b.sort_order)
    : [];

  const completedSessions = sessions.filter((s) => s.status === 'Completed');
  const todaysSession =
    completedSessions.find((s) => s.session_date === todayStr) ??
    sessions.find((s) => s.session_date === todayStr) ??
    null;

  const todaysProgressPercent = todaysSession
    ? todaysSession.exercises_total > 0
      ? Math.min(
          100,
          Math.round(
            (todaysSession.exercises_completed / todaysSession.exercises_total) *
              100
          )
        )
      : 100
    : 0;

  const workoutsThisMonth = completedSessions.filter((s) =>
    s.session_date.startsWith(currentMonthPrefix)
  ).length;

  const totalWorkoutMinutes = completedSessions.reduce(
    (sum, s) => sum + (s.duration_minutes || 0),
    0
  );

  // Weekly workout streak: consecutive weeks with >= 1 completed session
  const sessionDatesSet = new Set(completedSessions.map((s) => s.session_date));
  const activeWeeks = new Set(
    completedSessions.map((s) => getStartOfWeekStr(s.session_date))
  );
  const thisWeekStart = getStartOfWeekStr(todayStr);
  const prevWeekStart = shiftDateStr(thisWeekStart, -7);

  let weeklyWorkoutStreak = 0;
  let weekCursor = activeWeeks.has(thisWeekStart)
    ? thisWeekStart
    : activeWeeks.has(prevWeekStart)
    ? prevWeekStart
    : null;
  while (weekCursor && activeWeeks.has(weekCursor)) {
    weeklyWorkoutStreak += 1;
    weekCursor = shiftDateStr(weekCursor, -7);
  }

  // Weekly consistency over last 28 days (excluding planned rest days!)
  const restDaySet = new Set(
    activeDays.filter((d) => d.is_rest_day).map((d) => d.day_of_week)
  );
  let plannedTrainingDays28 = 0;
  let completedTrainingDays28 = 0;
  for (let i = 0; i < 28; i += 1) {
    const d = shiftDateStr(todayStr, -i);
    const dow = getIsoDayOfWeek(d);
    if (!restDaySet.has(dow)) {
      plannedTrainingDays28 += 1;
      if (sessionDatesSet.has(d)) completedTrainingDays28 += 1;
    }
  }
  const weeklyConsistencyPercent =
    plannedTrainingDays28 > 0
      ? Math.min(
          100,
          Math.round((completedTrainingDays28 / plannedTrainingDays28) * 100)
        )
      : 0;

  // Weekly frequency (8 weeks)
  const weeklyFrequency8: PeriodWorkoutMetric[] = [];
  for (let w = 7; w >= 0; w -= 1) {
    const start = shiftDateStr(thisWeekStart, -w * 7);
    const end = shiftDateStr(start, 6);
    const matching = completedSessions.filter(
      (s) => s.session_date >= start && s.session_date <= end
    );
    const utcStart = parseDateStrUtc(start);
    weeklyFrequency8.push({
      key: start,
      label: utcStart.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        timeZone: 'UTC',
      }),
      sessions: matching.length,
      minutes: matching.reduce((acc, s) => acc + s.duration_minutes, 0),
    });
  }

  // Monthly trends (6 months)
  const monthlyTrends6: PeriodWorkoutMetric[] = [];
  const todayUtc = parseDateStrUtc(todayStr);
  for (let m = 5; m >= 0; m -= 1) {
    const dt = new Date(
      Date.UTC(todayUtc.getUTCFullYear(), todayUtc.getUTCMonth() - m, 1)
    );
    const prefix = dt.toISOString().slice(0, 7);
    const matching = completedSessions.filter((s) =>
      s.session_date.startsWith(prefix)
    );
    monthlyTrends6.push({
      key: prefix,
      label: dt.toLocaleDateString('en-US', { month: 'short', timeZone: 'UTC' }),
      sessions: matching.length,
      minutes: matching.reduce((acc, s) => acc + s.duration_minutes, 0),
    });
  }

  // Personal Records, Progression Series & Previous Performance
  const prMap = new Map<string, PersonalRecord>();
  const progressionMap: Record<string, ExerciseProgressionPoint[]> = {};
  const previousPerformanceByName: Record<string, ExerciseLogRecord> = {};

  const logsAscending = [...exerciseLogs].sort((a, b) =>
    a.logged_date.localeCompare(b.logged_date)
  );

  for (const log of logsAscending) {
    if (!log.completed) continue;
    const key = log.exercise_name;
    previousPerformanceByName[key] = log;

    if (!progressionMap[key]) progressionMap[key] = [];
    const utcDt = parseDateStrUtc(log.logged_date);
    progressionMap[key].push({
      date: log.logged_date,
      label: utcDt.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        timeZone: 'UTC',
      }),
      weight: Number(log.weight),
      setsCompleted: log.sets_completed,
    });

    const existingPr = prMap.get(key);
    if (!existingPr || Number(log.weight) > existingPr.maxWeight) {
      prMap.set(key, {
        exerciseName: log.exercise_name,
        muscleGroup: log.muscle_group,
        maxWeight: Number(log.weight),
        weightUnit: log.weight_unit,
        reps: log.reps,
        achievedDate: log.logged_date,
      });
    }
  }

  const personalRecords = Array.from(prMap.values()).sort(
    (a, b) => b.maxWeight - a.maxWeight
  );

  const measurementTrends = [...measurements]
    .sort((a, b) => a.measured_date.localeCompare(b.measured_date))
    .slice(-14)
    .map((m) => ({
      date: m.measured_date,
      label: parseDateStrUtc(m.measured_date).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        timeZone: 'UTC',
      }),
      bodyweight: m.bodyweight !== null ? Number(m.bodyweight) : null,
      waist: m.waist !== null ? Number(m.waist) : null,
      chest: m.chest !== null ? Number(m.chest) : null,
      arms: m.arms !== null ? Number(m.arms) : null,
    }));

  return {
    timezone,
    todayStr,
    todayIsoDow,
    activeSplit,
    activeDays,
    todaysWorkoutDay,
    todaysExercises,
    todaysSession,
    weeklyWorkoutStreak,
    workoutsThisMonth,
    totalWorkoutMinutes,
    weeklyConsistencyPercent,
    todaysProgressPercent,
    weeklyFrequency8,
    monthlyTrends6,
    personalRecords,
    exerciseProgressionByName: progressionMap,
    previousPerformanceByName,
    measurementTrends,
  };
}

export function buildFitnessCalendarMonth(params: {
  year: number;
  monthIndex: number; // 0..11
  activeDays: WorkoutDayRecord[];
  sessions: WorkoutSessionRecord[];
  todayStr: string;
}): { leadingEmpty: number; cells: FitnessCalendarCell[] } {
  const { year, monthIndex, activeDays, sessions, todayStr } = params;
  const firstOfMonth = new Date(Date.UTC(year, monthIndex, 1));
  const firstDow = firstOfMonth.getUTCDay(); // 0=Sun..6=Sat
  const leadingEmpty = firstDow === 0 ? 6 : firstDow - 1; // Mon-first grid

  const daysInMonth = new Date(Date.UTC(year, monthIndex + 1, 0)).getUTCDate();
  const dayByIso = new Map<number, WorkoutDayRecord>();
  for (const d of activeDays) dayByIso.set(d.day_of_week, d);

  const sessionByDate = new Map<string, WorkoutSessionRecord>();
  for (const s of sessions) {
    if (s.status === 'Completed' && !sessionByDate.has(s.session_date)) {
      sessionByDate.set(s.session_date, s);
    }
  }

  const cells: FitnessCalendarCell[] = [];
  for (let dayNum = 1; dayNum <= daysInMonth; dayNum += 1) {
    const dt = new Date(Date.UTC(year, monthIndex, dayNum));
    const dateStr = dt.toISOString().slice(0, 10);
    const isoDow = getIsoDayOfWeek(dateStr);
    const plannedDay = dayByIso.get(isoDow);
    const completedSession = sessionByDate.get(dateStr);

    let status: CalendarDayStatus;
    if (completedSession) {
      status = 'completed';
    } else if (plannedDay?.is_rest_day) {
      // Planned rest days are NEVER counted as missed
      status = 'rest';
    } else if (dateStr > todayStr) {
      status = 'future';
    } else if (dateStr === todayStr) {
      status = 'planned';
    } else {
      status = 'missed';
    }

    cells.push({
      date: dateStr,
      dayNumber: dayNum,
      status,
      workoutTitle:
        completedSession?.workout_name ?? plannedDay?.title ?? 'Workout',
      sessionMinutes: completedSession?.duration_minutes,
    });
  }

  return { leadingEmpty, cells };
}
