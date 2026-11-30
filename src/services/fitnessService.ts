import { isSupabaseConfigured, supabase } from '@/lib/supabase';
import {
  BodyMeasurementInput,
  BodyMeasurementRecord,
  ExerciseLogRecord,
  WorkoutDayRecord,
  WorkoutExerciseInput,
  WorkoutExerciseRecord,
  WorkoutSessionRecord,
  WorkoutSplitRecord,
} from '@/types/levelup';

export const DAY_NAMES: Record<number, string> = {
  1: 'Monday',
  2: 'Tuesday',
  3: 'Wednesday',
  4: 'Thursday',
  5: 'Friday',
  6: 'Saturday',
  7: 'Sunday',
};

export interface DefaultDaySeed {
  day_of_week: number;
  title: string;
  focus_muscles: string;
  is_rest_day: boolean;
  exercises: {
    name: string;
    muscle_group: string;
    sets: number;
    reps: string;
    weight: number;
    rest_seconds: number;
    duration_minutes: number | null;
    notes: string;
  }[];
}

export const DEFAULT_WEEKLY_SPLIT_DAYS: DefaultDaySeed[] = [
  {
    day_of_week: 1,
    title: 'Push',
    focus_muscles: 'Chest, Shoulders, Triceps',
    is_rest_day: false,
    exercises: [
      { name: 'Incline Dumbbell Press', muscle_group: 'Chest', sets: 4, reps: '8-10', weight: 30, rest_seconds: 90, duration_minutes: null, notes: 'Controlled 2s eccentric' },
      { name: 'Overhead Barbell Press', muscle_group: 'Shoulders', sets: 3, reps: '8', weight: 40, rest_seconds: 90, duration_minutes: null, notes: 'Brace core' },
      { name: 'Cable Lateral Raises', muscle_group: 'Shoulders', sets: 4, reps: '12-15', weight: 10, rest_seconds: 60, duration_minutes: null, notes: 'Lead with elbows' },
      { name: 'Rope Tricep Pushdowns', muscle_group: 'Triceps', sets: 3, reps: '12', weight: 20, rest_seconds: 60, duration_minutes: null, notes: 'Full lockout' },
    ],
  },
  {
    day_of_week: 2,
    title: 'Pull',
    focus_muscles: 'Back, Biceps',
    is_rest_day: false,
    exercises: [
      { name: 'Weighted Pull-Ups', muscle_group: 'Back', sets: 4, reps: '6-8', weight: 10, rest_seconds: 120, duration_minutes: null, notes: 'Full dead hang' },
      { name: 'Chest-Supported Row', muscle_group: 'Back', sets: 3, reps: '10', weight: 50, rest_seconds: 90, duration_minutes: null, notes: 'Pause at peak' },
      { name: 'Face Pulls', muscle_group: 'Shoulders', sets: 3, reps: '15', weight: 17.5, rest_seconds: 60, duration_minutes: null, notes: 'External rotation' },
      { name: 'Incline Dumbbell Curls', muscle_group: 'Biceps', sets: 3, reps: '10-12', weight: 14, rest_seconds: 60, duration_minutes: null, notes: 'No swinging' },
    ],
  },
  {
    day_of_week: 3,
    title: 'Legs',
    focus_muscles: 'Quads, Hamstrings, Glutes, Calves',
    is_rest_day: false,
    exercises: [
      { name: 'Barbell Back Squat', muscle_group: 'Quads', sets: 4, reps: '6-8', weight: 80, rest_seconds: 150, duration_minutes: null, notes: 'Below parallel' },
      { name: 'Romanian Deadlift', muscle_group: 'Hamstrings', sets: 3, reps: '8-10', weight: 75, rest_seconds: 120, duration_minutes: null, notes: 'Hinge cleanly' },
      { name: 'Walking Lunges', muscle_group: 'Glutes', sets: 3, reps: '12/leg', weight: 20, rest_seconds: 90, duration_minutes: null, notes: '' },
      { name: 'Standing Calf Raises', muscle_group: 'Calves', sets: 4, reps: '15', weight: 40, rest_seconds: 60, duration_minutes: null, notes: '2s pause at bottom' },
    ],
  },
  {
    day_of_week: 4,
    title: 'Upper Body',
    focus_muscles: 'Chest, Back, Shoulders, Arms',
    is_rest_day: false,
    exercises: [
      { name: 'Flat Bench Press', muscle_group: 'Chest', sets: 4, reps: '6-8', weight: 70, rest_seconds: 120, duration_minutes: null, notes: '' },
      { name: 'Lat Pulldown', muscle_group: 'Back', sets: 3, reps: '10-12', weight: 55, rest_seconds: 90, duration_minutes: null, notes: '' },
      { name: 'Dumbbell Shoulder Press', muscle_group: 'Shoulders', sets: 3, reps: '10', weight: 22, rest_seconds: 90, duration_minutes: null, notes: '' },
      { name: 'Hammer Curls + Skullcrushers', muscle_group: 'Biceps', sets: 3, reps: '12', weight: 16, rest_seconds: 60, duration_minutes: null, notes: 'Superset' },
    ],
  },
  {
    day_of_week: 5,
    title: 'Lower Body',
    focus_muscles: 'Quads, Posterior Chain, Core',
    is_rest_day: false,
    exercises: [
      { name: 'Trap Bar / Conventional Deadlift', muscle_group: 'Hamstrings', sets: 3, reps: '5', weight: 100, rest_seconds: 150, duration_minutes: null, notes: '' },
      { name: 'Bulgarian Split Squat', muscle_group: 'Quads', sets: 3, reps: '10/leg', weight: 18, rest_seconds: 90, duration_minutes: null, notes: '' },
      { name: 'Leg Curl Machine', muscle_group: 'Hamstrings', sets: 3, reps: '12', weight: 45, rest_seconds: 60, duration_minutes: null, notes: '' },
      { name: 'Hanging Leg Raises', muscle_group: 'Core', sets: 3, reps: '12-15', weight: 0, rest_seconds: 60, duration_minutes: null, notes: '' },
    ],
  },
  {
    day_of_week: 6,
    title: 'Cardio and Core',
    focus_muscles: 'Zone 2 Conditioning, Abs',
    is_rest_day: false,
    exercises: [
      { name: 'Zone 2 Incline Treadmill / Run', muscle_group: 'Cardio', sets: 1, reps: '1', weight: 0, rest_seconds: 0, duration_minutes: 30, notes: '135-145 bpm heart rate' },
      { name: 'Ab Wheel Rollouts', muscle_group: 'Core', sets: 3, reps: '12', weight: 0, rest_seconds: 60, duration_minutes: null, notes: '' },
      { name: 'Plank Hold', muscle_group: 'Core', sets: 3, reps: '60s', weight: 0, rest_seconds: 45, duration_minutes: 3, notes: '' },
    ],
  },
  {
    day_of_week: 7,
    title: 'Recovery and Rest',
    focus_muscles: 'Mobility, Walking, Sleep',
    is_rest_day: true,
    exercises: [],
  },
];

export interface FitnessBundle {
  splits: WorkoutSplitRecord[];
  days: WorkoutDayRecord[];
  exercises: WorkoutExerciseRecord[];
  sessions: WorkoutSessionRecord[];
  exerciseLogs: ExerciseLogRecord[];
  measurements: BodyMeasurementRecord[];
}

export async function ensureDefaultSplit(userId: string): Promise<void> {
  if (!isSupabaseConfigured || !supabase) return;

  const { data: existingSplits, error: checkErr } = await supabase
    .from('workout_splits')
    .select('id')
    .eq('user_id', userId)
    .limit(1);

  if (checkErr || (existingSplits && existingSplits.length > 0)) {
    return;
  }

  const { data: split, error: splitErr } = await supabase
    .from('workout_splits')
    .insert({
      user_id: userId,
      name: 'Default Performance Split',
      is_active: true,
    })
    .select('*')
    .single();

  if (splitErr || !split) return;

  for (const seed of DEFAULT_WEEKLY_SPLIT_DAYS) {
    const { data: dayRow, error: dayErr } = await supabase
      .from('workout_days')
      .insert({
        user_id: userId,
        split_id: split.id,
        day_of_week: seed.day_of_week,
        title: seed.title,
        focus_muscles: seed.focus_muscles,
        is_rest_day: seed.is_rest_day,
      })
      .select('*')
      .single();

    if (dayErr || !dayRow || seed.exercises.length === 0) continue;

    const exercisePayloads = seed.exercises.map((ex, idx) => ({
      user_id: userId,
      workout_day_id: dayRow.id,
      name: ex.name,
      muscle_group: ex.muscle_group,
      sets: ex.sets,
      reps: ex.reps,
      weight: ex.weight,
      weight_unit: 'kg',
      rest_seconds: ex.rest_seconds,
      duration_minutes: ex.duration_minutes,
      notes: ex.notes,
      sort_order: idx,
    }));

    await supabase.from('workout_exercises').insert(exercisePayloads);
  }
}

export async function fetchFitnessBundle(userId: string): Promise<{
  data: FitnessBundle;
  error: string | null;
}> {
  if (!isSupabaseConfigured || !supabase) {
    return {
      data: {
        splits: [],
        days: [],
        exercises: [],
        sessions: [],
        exerciseLogs: [],
        measurements: [],
      },
      error: null,
    };
  }

  await ensureDefaultSplit(userId);

  const [splitsRes, daysRes, exRes, sessRes, logsRes, measRes] = await Promise.all([
    supabase
      .from('workout_splits')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: true }),
    supabase
      .from('workout_days')
      .select('*')
      .eq('user_id', userId)
      .order('day_of_week', { ascending: true }),
    supabase
      .from('workout_exercises')
      .select('*')
      .eq('user_id', userId)
      .order('sort_order', { ascending: true })
      .order('created_at', { ascending: true }),
    supabase
      .from('workout_sessions')
      .select('*')
      .eq('user_id', userId)
      .order('session_date', { ascending: false })
      .order('created_at', { ascending: false }),
    supabase
      .from('exercise_logs')
      .select('*')
      .eq('user_id', userId)
      .order('logged_date', { ascending: false })
      .order('created_at', { ascending: false }),
    supabase
      .from('body_measurements')
      .select('*')
      .eq('user_id', userId)
      .order('measured_date', { ascending: false })
      .order('created_at', { ascending: false }),
  ]);

  const firstError =
    splitsRes.error ||
    daysRes.error ||
    exRes.error ||
    sessRes.error ||
    logsRes.error ||
    measRes.error;

  if (firstError) {
    return {
      data: {
        splits: [],
        days: [],
        exercises: [],
        sessions: [],
        exerciseLogs: [],
        measurements: [],
      },
      error: firstError.message,
    };
  }

  return {
    data: {
      splits: (splitsRes.data ?? []) as WorkoutSplitRecord[],
      days: (daysRes.data ?? []) as WorkoutDayRecord[],
      exercises: (exRes.data ?? []) as WorkoutExerciseRecord[],
      sessions: (sessRes.data ?? []) as WorkoutSessionRecord[],
      exerciseLogs: (logsRes.data ?? []) as ExerciseLogRecord[],
      measurements: (measRes.data ?? []) as BodyMeasurementRecord[],
    },
    error: null,
  };
}

export async function createCustomSplit(
  userId: string,
  name: string,
  template: 'default' | 'blank' = 'default'
): Promise<{ error: string | null }> {
  if (!supabase) return { error: 'Supabase not configured.' };
  const trimmed = name.trim();
  if (!trimmed) return { error: 'Split name is required.' };

  // Deactivate existing splits
  await supabase
    .from('workout_splits')
    .update({ is_active: false })
    .eq('user_id', userId);

  const { data: split, error: splitErr } = await supabase
    .from('workout_splits')
    .insert({ user_id: userId, name: trimmed, is_active: true })
    .select('*')
    .single();

  if (splitErr || !split) {
    return { error: splitErr?.message ?? 'Could not create split.' };
  }

  const dayRows = DEFAULT_WEEKLY_SPLIT_DAYS.map((seed) => ({
    user_id: userId,
    split_id: split.id,
    day_of_week: seed.day_of_week,
    title:
      template === 'blank'
        ? seed.day_of_week === 7
          ? 'Rest Day'
          : `${DAY_NAMES[seed.day_of_week]} Workout`
        : seed.title,
    focus_muscles: template === 'blank' ? '' : seed.focus_muscles,
    is_rest_day: seed.day_of_week === 7,
  }));

  const { error: daysErr } = await supabase.from('workout_days').insert(dayRows);
  if (daysErr) return { error: daysErr.message };

  return { error: null };
}

export async function activateSplit(
  userId: string,
  splitId: string
): Promise<{ error: string | null }> {
  if (!supabase) return { error: 'Supabase not configured.' };
  await supabase
    .from('workout_splits')
    .update({ is_active: false })
    .eq('user_id', userId);

  const { error } = await supabase
    .from('workout_splits')
    .update({ is_active: true })
    .eq('id', splitId)
    .eq('user_id', userId);

  return { error: error?.message ?? null };
}

export async function updateWorkoutDay(
  userId: string,
  dayId: string,
  updates: { title: string; focus_muscles: string; is_rest_day: boolean }
): Promise<{ error: string | null }> {
  if (!supabase) return { error: 'Supabase not configured.' };
  const { error } = await supabase
    .from('workout_days')
    .update({
      title: updates.title.trim() || 'Workout',
      focus_muscles: updates.focus_muscles.trim(),
      is_rest_day: updates.is_rest_day,
    })
    .eq('id', dayId)
    .eq('user_id', userId);
  return { error: error?.message ?? null };
}

export async function createWorkoutExercise(
  userId: string,
  input: WorkoutExerciseInput,
  sortOrder: number
): Promise<{ data: WorkoutExerciseRecord | null; error: string | null }> {
  if (!supabase) return { data: null, error: 'Supabase not configured.' };
  if (!input.name.trim()) return { data: null, error: 'Exercise name is required.' };

  const { data, error } = await supabase
    .from('workout_exercises')
    .insert({
      user_id: userId,
      workout_day_id: input.workout_day_id,
      name: input.name.trim(),
      muscle_group: input.muscle_group,
      sets: input.sets,
      reps: input.reps.trim() || '10',
      weight: input.weight,
      weight_unit: input.weight_unit,
      rest_seconds: input.rest_seconds,
      duration_minutes: input.duration_minutes,
      notes: input.notes.trim(),
      sort_order: sortOrder,
    })
    .select('*')
    .single();

  return {
    data: (data as WorkoutExerciseRecord) ?? null,
    error: error?.message ?? null,
  };
}

export async function updateWorkoutExercise(
  userId: string,
  exerciseId: string,
  input: WorkoutExerciseInput
): Promise<{ error: string | null }> {
  if (!supabase) return { error: 'Supabase not configured.' };
  if (!input.name.trim()) return { error: 'Exercise name is required.' };

  const { error } = await supabase
    .from('workout_exercises')
    .update({
      workout_day_id: input.workout_day_id,
      name: input.name.trim(),
      muscle_group: input.muscle_group,
      sets: input.sets,
      reps: input.reps.trim() || '10',
      weight: input.weight,
      weight_unit: input.weight_unit,
      rest_seconds: input.rest_seconds,
      duration_minutes: input.duration_minutes,
      notes: input.notes.trim(),
    })
    .eq('id', exerciseId)
    .eq('user_id', userId);

  return { error: error?.message ?? null };
}

export async function deleteWorkoutExercise(
  userId: string,
  exerciseId: string
): Promise<{ error: string | null }> {
  if (!supabase) return { error: 'Supabase not configured.' };
  const { error } = await supabase
    .from('workout_exercises')
    .delete()
    .eq('id', exerciseId)
    .eq('user_id', userId);
  return { error: error?.message ?? null };
}

export async function persistExerciseOrder(
  userId: string,
  orderedExerciseIds: string[]
): Promise<{ error: string | null }> {
  if (!supabase) return { error: 'Supabase not configured.' };

  const results = await Promise.all(
    orderedExerciseIds.map((id, index) =>
      supabase!
        .from('workout_exercises')
        .update({ sort_order: index })
        .eq('id', id)
        .eq('user_id', userId)
    )
  );

  const err = results.find((r) => r.error)?.error;
  return { error: err?.message ?? null };
}

export interface SaveSessionInput {
  workout_day_id: string | null;
  session_date: string;
  workout_name: string;
  duration_minutes: number;
  notes: string;
  exerciseEntries: {
    exercise_id: string | null;
    exercise_name: string;
    muscle_group: string;
    sets_completed: number;
    reps: string;
    weight: number;
    weight_unit: 'kg' | 'lbs';
    duration_minutes: number | null;
    completed: boolean;
    notes: string;
  }[];
}

export async function saveWorkoutSession(
  userId: string,
  payload: SaveSessionInput
): Promise<{ error: string | null }> {
  if (!supabase) return { error: 'Supabase not configured.' };

  const completedCount = payload.exerciseEntries.filter((e) => e.completed).length;
  const totalCount = payload.exerciseEntries.length;

  const { data: sessionRow, error: sessErr } = await supabase
    .from('workout_sessions')
    .insert({
      user_id: userId,
      workout_day_id: payload.workout_day_id,
      session_date: payload.session_date,
      workout_name: payload.workout_name,
      duration_minutes: Math.max(1, Math.round(payload.duration_minutes)),
      exercises_completed: completedCount,
      exercises_total: totalCount,
      status: 'Completed',
      notes: payload.notes.trim(),
      completed_at: new Date().toISOString(),
    })
    .select('*')
    .single();

  if (sessErr || !sessionRow) {
    return { error: sessErr?.message ?? 'Failed to save workout session.' };
  }

  if (payload.exerciseEntries.length > 0) {
    const logPayloads = payload.exerciseEntries.map((entry) => ({
      user_id: userId,
      session_id: sessionRow.id,
      exercise_id: entry.exercise_id,
      exercise_name: entry.exercise_name,
      muscle_group: entry.muscle_group,
      sets_completed: entry.sets_completed,
      reps: entry.reps,
      weight: entry.weight,
      weight_unit: entry.weight_unit,
      duration_minutes: entry.duration_minutes,
      completed: entry.completed,
      notes: entry.notes,
      logged_date: payload.session_date,
    }));

    const { error: logsErr } = await supabase
      .from('exercise_logs')
      .insert(logPayloads);

    if (logsErr) {
      return { error: logsErr.message };
    }
  }

  return { error: null };
}

export async function createBodyMeasurement(
  userId: string,
  input: BodyMeasurementInput
): Promise<{ error: string | null }> {
  if (!supabase) return { error: 'Supabase not configured.' };

  const { error } = await supabase.from('body_measurements').insert({
    user_id: userId,
    measured_date: input.measured_date,
    bodyweight: input.bodyweight,
    waist: input.waist,
    chest: input.chest,
    arms: input.arms,
    custom_label: input.custom_label.trim(),
    custom_value: input.custom_value,
    unit_system: input.unit_system,
    notes: input.notes.trim(),
  });

  return { error: error?.message ?? null };
}

export async function deleteBodyMeasurement(
  userId: string,
  measurementId: string
): Promise<{ error: string | null }> {
  if (!supabase) return { error: 'Supabase not configured.' };

  const { error } = await supabase
    .from('body_measurements')
    .delete()
    .eq('id', measurementId)
    .eq('user_id', userId);

  return { error: error?.message ?? null };
}
