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
  createDsaProblem,
  deleteDsaProblem,
  fetchDsaProblems,
  updateDsaProblem,
} from '@/services/dsaService';
import { DsaProblemInput, DsaProblemRecord } from '@/types/levelup';
import {
  computeDsaAnalytics,
  DsaAnalyticsSummary,
} from '@/utils/dsaAnalytics';

interface DsaContextValue {
  problems: DsaProblemRecord[];
  loading: boolean;
  error: string | null;
  dailyTarget: number;
  analytics: DsaAnalyticsSummary;
  refreshProblems: () => Promise<void>;
  addProblem: (
    input: DsaProblemInput
  ) => Promise<{ data: DsaProblemRecord | null; error: string | null }>;
  editProblem: (
    problemId: string,
    input: DsaProblemInput
  ) => Promise<{ data: DsaProblemRecord | null; error: string | null }>;
  removeProblem: (problemId: string) => Promise<{ error: string | null }>;
  updateDailyTarget: (target: number) => Promise<{ error: string | null }>;
}

const DsaContext = createContext<DsaContextValue | undefined>(undefined);

export function DsaProvider({ children }: { children: React.ReactNode }) {
  const { isConfigured, user, profile, settings, updateSettings } = useAuth();
  const [problems, setProblems] = useState<DsaProblemRecord[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [localFallbackTarget, setLocalFallbackTarget] = useState<number>(4);

  const dailyTarget = settings?.daily_dsa_target ?? localFallbackTarget;

  const refreshProblems = useCallback(async () => {
    if (!isConfigured || !user) {
      setProblems([]);
      setLoading(false);
      setError(null);
      return;
    }

    setLoading(true);
    setError(null);
    const { data, error: fetchError } = await fetchDsaProblems(user.id);
    if (fetchError) {
      setError(fetchError);
    } else {
      setProblems(data);
    }
    setLoading(false);
  }, [isConfigured, user]);

  useEffect(() => {
    refreshProblems();
  }, [refreshProblems]);

  const addProblem = useCallback(
    async (input: DsaProblemInput) => {
      if (!user) {
        return { data: null, error: 'Sign in with Supabase to save DSA problems.' };
      }
      const res = await createDsaProblem(user.id, input);
      if (res.data) {
        setProblems((prev) =>
          [res.data!, ...prev].sort((a, b) =>
            b.solved_date.localeCompare(a.solved_date)
          )
        );
      }
      return res;
    },
    [user]
  );

  const editProblem = useCallback(
    async (problemId: string, input: DsaProblemInput) => {
      if (!user) {
        return { data: null, error: 'Sign in to edit DSA problems.' };
      }
      const res = await updateDsaProblem(user.id, problemId, input);
      if (res.data) {
        setProblems((prev) =>
          prev
            .map((item) => (item.id === problemId ? res.data! : item))
            .sort((a, b) => b.solved_date.localeCompare(a.solved_date))
        );
      }
      return res;
    },
    [user]
  );

  const removeProblem = useCallback(
    async (problemId: string) => {
      if (!user) {
        return { error: 'Sign in to delete DSA problems.' };
      }
      const res = await deleteDsaProblem(user.id, problemId);
      if (!res.error) {
        setProblems((prev) => prev.filter((item) => item.id !== problemId));
      }
      return res;
    },
    [user]
  );

  const updateDailyTarget = useCallback(
    async (target: number) => {
      const clamped = Math.max(1, Math.min(50, Math.round(target)));
      setLocalFallbackTarget(clamped);
      if (!isConfigured || !user) {
        return { error: 'Sign in with Supabase configured to persist target.' };
      }
      return updateSettings({ daily_dsa_target: clamped });
    },
    [isConfigured, user, updateSettings]
  );

  const analytics = useMemo(
    () => computeDsaAnalytics(problems, dailyTarget, profile?.timezone),
    [problems, dailyTarget, profile?.timezone]
  );

  return (
    <DsaContext.Provider
      value={{
        problems,
        loading,
        error,
        dailyTarget,
        analytics,
        refreshProblems,
        addProblem,
        editProblem,
        removeProblem,
        updateDailyTarget,
      }}
    >
      {children}
    </DsaContext.Provider>
  );
}

export function useDsa() {
  const ctx = useContext(DsaContext);
  if (!ctx) {
    throw new Error('useDsa must be used within a DsaProvider');
  }
  return ctx;
}
