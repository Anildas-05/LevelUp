import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { useAuth } from '@/context/AuthContext';
import {
  activateSplit,
  createBodyMeasurement,
  createCustomSplit,
  createWorkoutExercise,
  deleteBodyMeasurement,
  deleteWorkoutExercise,
  fetchFitnessBundle,
  FitnessBundle,
  persistExerciseOrder,
  saveWorkoutSession,
  SaveSessionInput,
  updateWorkoutDay,
  updateWorkoutExercise,
} from '@/services/fitnessService';
import {
  BodyMeasurementInput,
  WorkoutExerciseInput,
} from '@/types/levelup';
import {
  computeFitnessAnalytics,
  FitnessAnalyticsSummary,
} from '@/utils/fitnessAnalytics';

interface FitnessContextValue extends FitnessBundle {
  loading: boolean;
  error: string | null;
  analytics: FitnessAnalyticsSummary;
  refreshFitness: () => Promise<void>;
  addSplit: (name: string, template?: 'default' | 'blank') => Promise<{ error: string | null }>;
  switchSplit: (splitId: string) => Promise<{ error: string | null }>;
  editDay: (
    dayId: string,
    updates: { title: string; focus_muscles: string; is_rest_day: boolean }
  ) => Promise<{ error: string | null }>;
  addExercise: (input: WorkoutExerciseInput) => Promise<{ error: string | null }>;
  editExercise: (
    exerciseId: string,
    input: WorkoutExerciseInput
  ) => Promise<{ error: string | null }>;
  removeExercise: (exerciseId: string) => Promise<{ error: string | null }>;
  moveExerciseOrder: (
    dayId: string,
    exerciseId: string,
    direction: 'up' | 'down'
  ) => Promise<{ error: string | null }>;
  logSession: (payload: SaveSessionInput) => Promise<{ error: string | null }>;
  addMeasurement: (input: BodyMeasurementInput) => Promise<{ error: string | null }>;
  removeMeasurement: (measurementId: string) => Promise<{ error: string | null }>;
}

const EMPTY_BUNDLE: FitnessBundle = {
  splits: [],
  days: [],
  exercises: [],
  sessions: [],
  exerciseLogs: [],
  measurements: [],
};

const FitnessContext = createContext<FitnessContextValue | undefined>(undefined);

export function FitnessProvider({ children }: { children: React.ReactNode }) {
  const { isConfigured, user, profile } = useAuth();
  const [bundle, setBundle] = useState<FitnessBundle>(EMPTY_BUNDLE);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const refreshFitness = useCallback(async () => {
    if (!isConfigured || !user) {
      setBundle(EMPTY_BUNDLE);
      setLoading(false);
      setError(null);
      return;
    }

    setLoading(true);
    setError(null);
    const res = await fetchFitnessBundle(user.id);
    if (res.error) {
      setError(res.error);
    } else {
      setBundle(res.data);
    }
    setLoading(false);
  }, [isConfigured, user]);

  useEffect(() => {
    refreshFitness();
  }, [refreshFitness]);

  const addSplit = useCallback(
    async (name: string, template: 'default' | 'blank' = 'default') => {
      if (!user) return { error: 'Sign in with Supabase to create a split.' };
      const res = await createCustomSplit(user.id, name, template);
      if (!res.error) await refreshFitness();
      return res;
    },
    [user, refreshFitness]
  );

  const switchSplit = useCallback(
    async (splitId: string) => {
      if (!user) return { error: 'Not authenticated.' };
      const res = await activateSplit(user.id, splitId);
      if (!res.error) await refreshFitness();
      return res;
    },
    [user, refreshFitness]
  );

  const editDay = useCallback(
    async (
      dayId: string,
      updates: { title: string; focus_muscles: string; is_rest_day: boolean }
    ) => {
      if (!user) return { error: 'Not authenticated.' };
      const res = await updateWorkoutDay(user.id, dayId, updates);
      if (!res.error) await refreshFitness();
      return res;
    },
    [user, refreshFitness]
  );

  const addExercise = useCallback(
    async (input: WorkoutExerciseInput) => {
      if (!user) return { error: 'Sign in with Supabase to add exercises.' };
      const dayCount = bundle.exercises.filter(
        (e) => e.workout_day_id === input.workout_day_id
      ).length;
      const res = await createWorkoutExercise(user.id, input, dayCount);
      if (!res.error) await refreshFitness();
      return { error: res.error };
    },
    [user, bundle.exercises, refreshFitness]
  );

  const editExercise = useCallback(
    async (exerciseId: string, input: WorkoutExerciseInput) => {
      if (!user) return { error: 'Not authenticated.' };
      const res = await updateWorkoutExercise(user.id, exerciseId, input);
      if (!res.error) await refreshFitness();
      return res;
    },
    [user, refreshFitness]
  );

  const removeExercise = useCallback(
    async (exerciseId: string) => {
      if (!user) return { error: 'Not authenticated.' };
      const res = await deleteWorkoutExercise(user.id, exerciseId);
      if (!res.error) await refreshFitness();
      return res;
    },
    [user, refreshFitness]
  );

  const moveExerciseOrder = useCallback(
    async (dayId: string, exerciseId: string, direction: 'up' | 'down') => {
      if (!user) return { error: 'Not authenticated.' };
      const dayExercises = bundle.exercises
        .filter((e) => e.workout_day_id === dayId)
        .sort((a, b) => a.sort_order - b.sort_order);

      const idx = dayExercises.findIndex((e) => e.id === exerciseId);
      if (idx === -1) return { error: null };

      const targetIdx = direction === 'up' ? idx - 1 : idx + 1;
      if (targetIdx < 0 || targetIdx >= dayExercises.length) {
        return { error: null };
      }

      const reordered = [...dayExercises];
      const [moved] = reordered.splice(idx, 1);
      reordered.splice(targetIdx, 0, moved);

      const res = await persistExerciseOrder(
        user.id,
        reordered.map((e) => e.id)
      );
      if (!res.error) await refreshFitness();
      return res;
    },
    [user, bundle.exercises, refreshFitness]
  );

  const logSession = useCallback(
    async (payload: SaveSessionInput) => {
      if (!user) return { error: 'Sign in with Supabase to save workouts.' };
      const res = await saveWorkoutSession(user.id, payload);
      if (!res.error) await refreshFitness();
      return res;
    },
    [user, refreshFitness]
  );

  const addMeasurement = useCallback(
    async (input: BodyMeasurementInput) => {
      if (!user) return { error: 'Sign in with Supabase to log measurements.' };
      const res = await createBodyMeasurement(user.id, input);
      if (!res.error) await refreshFitness();
      return res;
    },
    [user, refreshFitness]
  );

  const removeMeasurement = useCallback(
    async (measurementId: string) => {
      if (!user) return { error: 'Not authenticated.' };
      const res = await deleteBodyMeasurement(user.id, measurementId);
      if (!res.error) await refreshFitness();
      return res;
    },
    [user, refreshFitness]
  );

  const analytics = useMemo(
    () =>
      computeFitnessAnalytics({
        splits: bundle.splits,
        days: bundle.days,
        exercises: bundle.exercises,
        sessions: bundle.sessions,
        exerciseLogs: bundle.exerciseLogs,
        measurements: bundle.measurements,
        preferredTimezone: profile?.timezone,
      }),
    [bundle, profile?.timezone]
  );

  return (
    <FitnessContext.Provider
      value={{
        ...bundle,
        loading,
        error,
        analytics,
        refreshFitness,
        addSplit,
        switchSplit,
        editDay,
        addExercise,
        editExercise,
        removeExercise,
        moveExerciseOrder,
        logSession,
        addMeasurement,
        removeMeasurement,
      }}
    >
      {children}
    </FitnessContext.Provider>
  );
}

export function useFitness() {
  const ctx = useContext(FitnessContext);
  if (!ctx) {
    throw new Error('useFitness must be used within a FitnessProvider');
  }
  return ctx;
}
