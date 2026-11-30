import { isSupabaseConfigured, supabase } from '@/lib/supabase';
import {
  DSA_DIFFICULTIES,
  DSA_PLATFORMS,
  DSA_TOPICS,
  DsaProblemInput,
  DsaProblemRecord,
} from '@/types/levelup';

export function isValidOptionalUrl(value: string): boolean {
  const trimmed = value.trim();
  if (!trimmed) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export function validateDsaProblemInput(input: DsaProblemInput): {
  valid: boolean;
  errors: Partial<Record<keyof DsaProblemInput, string>>;
} {
  const errors: Partial<Record<keyof DsaProblemInput, string>> = {};

  if (!input.title.trim() || input.title.trim().length < 2) {
    errors.title = 'Problem name must be at least 2 characters.';
  } else if (input.title.trim().length > 160) {
    errors.title = 'Problem name must be under 160 characters.';
  }

  if (!DSA_PLATFORMS.includes(input.platform)) {
    errors.platform = 'Select a valid platform.';
  }

  if (!DSA_TOPICS.includes(input.topic)) {
    errors.topic = 'Select a valid topic.';
  }

  if (!DSA_DIFFICULTIES.includes(input.difficulty)) {
    errors.difficulty = 'Select a valid difficulty.';
  }

  if (!/^\d{4}-\d{2}-\d{2}$/.test(input.solved_date)) {
    errors.solved_date = 'Enter a valid date (YYYY-MM-DD).';
  }

  if (!isValidOptionalUrl(input.problem_url)) {
    errors.problem_url = 'Enter a valid http(s) URL.';
  }

  if (
    input.time_spent_minutes !== null &&
    (!Number.isFinite(input.time_spent_minutes) ||
      input.time_spent_minutes < 0 ||
      input.time_spent_minutes > 1440)
  ) {
    errors.time_spent_minutes = 'Time taken must be between 0 and 1440 minutes.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export async function fetchDsaProblems(userId: string): Promise<{
  data: DsaProblemRecord[];
  error: string | null;
}> {
  if (!isSupabaseConfigured || !supabase) {
    return { data: [], error: null };
  }

  const { data, error } = await supabase
    .from('dsa_problems')
    .select('*')
    .eq('user_id', userId)
    .order('solved_date', { ascending: false })
    .order('created_at', { ascending: false });

  if (error) {
    return { data: [], error: error.message };
  }

  return { data: (data ?? []) as DsaProblemRecord[], error: null };
}

export async function createDsaProblem(
  userId: string,
  input: DsaProblemInput
): Promise<{ data: DsaProblemRecord | null; error: string | null }> {
  if (!isSupabaseConfigured || !supabase) {
    return { data: null, error: 'Supabase is not configured.' };
  }

  const validation = validateDsaProblemInput(input);
  if (!validation.valid) {
    const firstErr = Object.values(validation.errors)[0] ?? 'Invalid input.';
    return { data: null, error: firstErr };
  }

  const payload = {
    user_id: userId,
    title: input.title.trim(),
    platform: input.platform,
    problem_url: input.problem_url.trim() || null,
    topic: input.topic,
    difficulty: input.difficulty,
    status: 'Solved' as const,
    solved_date: input.solved_date,
    solved_at: new Date(`${input.solved_date}T12:00:00Z`).toISOString(),
    time_spent_minutes: input.time_spent_minutes,
    notes: input.notes.trim(),
    solution_reference: input.solution_reference.trim(),
  };

  const { data, error } = await supabase
    .from('dsa_problems')
    .insert(payload)
    .select('*')
    .single();

  if (error) {
    return { data: null, error: error.message };
  }

  return { data: data as DsaProblemRecord, error: null };
}

export async function updateDsaProblem(
  userId: string,
  problemId: string,
  input: DsaProblemInput
): Promise<{ data: DsaProblemRecord | null; error: string | null }> {
  if (!isSupabaseConfigured || !supabase) {
    return { data: null, error: 'Supabase is not configured.' };
  }

  const validation = validateDsaProblemInput(input);
  if (!validation.valid) {
    const firstErr = Object.values(validation.errors)[0] ?? 'Invalid input.';
    return { data: null, error: firstErr };
  }

  const payload = {
    title: input.title.trim(),
    platform: input.platform,
    problem_url: input.problem_url.trim() || null,
    topic: input.topic,
    difficulty: input.difficulty,
    solved_date: input.solved_date,
    solved_at: new Date(`${input.solved_date}T12:00:00Z`).toISOString(),
    time_spent_minutes: input.time_spent_minutes,
    notes: input.notes.trim(),
    solution_reference: input.solution_reference.trim(),
  };

  const { data, error } = await supabase
    .from('dsa_problems')
    .update(payload)
    .eq('id', problemId)
    .eq('user_id', userId)
    .select('*')
    .single();

  if (error) {
    return { data: null, error: error.message };
  }

  return { data: data as DsaProblemRecord, error: null };
}

export async function deleteDsaProblem(
  userId: string,
  problemId: string
): Promise<{ error: string | null }> {
  if (!isSupabaseConfigured || !supabase) {
    return { error: 'Supabase is not configured.' };
  }

  const { error } = await supabase
    .from('dsa_problems')
    .delete()
    .eq('id', problemId)
    .eq('user_id', userId);

  if (error) {
    return { error: error.message };
  }

  return { error: null };
}
