import { isSupabaseConfigured, supabase } from '@/lib/supabase';
import { clearQuotesCache } from '@/services/quotesService';
import { AppRole, QuoteCategory } from '@/types/levelup';

export interface AdminOverviewMetrics {
  total_users: number;
  total_admins: number;
  total_dsa_problems: number;
  total_workouts: number;
  total_projects: number;
  total_skills: number;
  total_learning_minutes: number;
  active_quotes: number;
  total_quotes: number;
  open_feedback: number;
}

export interface AdminUserRow {
  user_id: string;
  full_name: string | null;
  username: string | null;
  email: string;
  role: AppRole;
  created_at: string;
  dsa_count: number;
  workouts_count: number;
  projects_count: number;
  skills_count: number;
}

export interface AdminQuoteRow {
  id: string;
  quote_text: string;
  author: string;
  category: QuoteCategory;
  is_active: boolean;
  created_at: string;
}

export interface AdminTemplateRow {
  id: string;
  template_type: 'default' | 'workout' | 'skill_roadmap';
  name: string;
  description: string;
  payload: Record<string, unknown>;
  is_active: boolean;
  created_at: string;
}

export interface AchievementDefRow {
  id: string;
  code: string;
  title: string;
  description: string;
  category: 'DSA' | 'Fitness' | 'Projects' | 'Skills' | 'Consistency' | 'General';
  metric_key: string;
  threshold_value: number;
  is_active: boolean;
}

export interface FeedbackRow {
  id: string;
  user_id: string;
  category: 'Bug' | 'Feature' | 'General';
  subject: string;
  message: string;
  status: 'Open' | 'Reviewed' | 'Resolved';
  admin_notes: string;
  created_at: string;
}

export interface GlobalAppSettingsRow {
  id: string;
  maintenance_mode: boolean;
  allow_public_signups: boolean;
  default_daily_dsa_target: number;
  default_weekly_learning_hours: number;
  announcement_banner: string;
}

export interface AdminBundle {
  overview: AdminOverviewMetrics;
  users: AdminUserRow[];
  quotes: AdminQuoteRow[];
  templates: AdminTemplateRow[];
  achievements: AchievementDefRow[];
  feedback: FeedbackRow[];
  appSettings: GlobalAppSettingsRow | null;
}

const EMPTY_OVERVIEW: AdminOverviewMetrics = {
  total_users: 0,
  total_admins: 0,
  total_dsa_problems: 0,
  total_workouts: 0,
  total_projects: 0,
  total_skills: 0,
  total_learning_minutes: 0,
  active_quotes: 0,
  total_quotes: 0,
  open_feedback: 0,
};

export async function fetchAdminBundle(): Promise<{
  data: AdminBundle;
  error: string | null;
}> {
  if (!isSupabaseConfigured || !supabase) {
    return {
      data: {
        overview: EMPTY_OVERVIEW,
        users: [],
        quotes: [],
        templates: [],
        achievements: [],
        feedback: [],
        appSettings: null,
      },
      error: 'Supabase is not configured.',
    };
  }

  const [ovRes, usersRes, quotesRes, tplRes, achRes, fbRes, appRes] =
    await Promise.all([
      supabase.rpc('admin_get_overview_metrics'),
      supabase.rpc('admin_list_users'),
      supabase
        .from('quotes')
        .select('id, quote_text, author, category, is_active, created_at')
        .order('created_at', { ascending: false }),
      supabase
        .from('admin_templates')
        .select('*')
        .order('created_at', { ascending: false }),
      supabase
        .from('achievement_definitions')
        .select('*')
        .order('created_at', { ascending: true }),
      supabase
        .from('feedback_submissions')
        .select('*')
        .order('created_at', { ascending: false }),
      supabase.from('app_settings').select('*').eq('id', 'global').maybeSingle(),
    ]);

  const firstErr =
    ovRes.error ||
    usersRes.error ||
    quotesRes.error ||
    tplRes.error ||
    achRes.error ||
    fbRes.error ||
    appRes.error;

  if (firstErr) {
    return {
      data: {
        overview: EMPTY_OVERVIEW,
        users: [],
        quotes: [],
        templates: [],
        achievements: [],
        feedback: [],
        appSettings: null,
      },
      error: firstErr.message,
    };
  }

  return {
    data: {
      overview: (ovRes.data as AdminOverviewMetrics) ?? EMPTY_OVERVIEW,
      users: (usersRes.data ?? []) as AdminUserRow[],
      quotes: (quotesRes.data ?? []) as AdminQuoteRow[],
      templates: (tplRes.data ?? []) as AdminTemplateRow[],
      achievements: (achRes.data ?? []) as AchievementDefRow[],
      feedback: (fbRes.data ?? []) as FeedbackRow[],
      appSettings: (appRes.data as GlobalAppSettingsRow) ?? null,
    },
    error: null,
  };
}

export async function adminSetUserRole(
  targetUserId: string,
  newRole: AppRole
): Promise<{ error: string | null }> {
  if (!supabase) return { error: 'Supabase not configured.' };
  const { error } = await supabase.rpc('admin_set_user_role', {
    target_user_id: targetUserId,
    new_role: newRole,
  });
  return { error: error?.message ?? null };
}

// ---------------- Quotes Admin ----------------

export async function adminCreateQuote(params: {
  quote_text: string;
  author: string;
  category: QuoteCategory;
  is_active: boolean;
  created_by: string;
}): Promise<{ error: string | null }> {
  if (!supabase) return { error: 'Supabase not configured.' };
  if (!params.quote_text.trim()) return { error: 'Quote text is required.' };
  const { error } = await supabase.from('quotes').insert({
    quote_text: params.quote_text.trim(),
    author: params.author.trim() || 'LevelUp Bro reminder',
    category: params.category,
    is_active: params.is_active,
    created_by: params.created_by,
  });
  if (!error) clearQuotesCache();
  return { error: error?.message ?? null };
}

export async function adminUpdateQuote(
  quoteId: string,
  params: {
    quote_text: string;
    author: string;
    category: QuoteCategory;
    is_active: boolean;
  }
): Promise<{ error: string | null }> {
  if (!supabase) return { error: 'Supabase not configured.' };
  if (!params.quote_text.trim()) return { error: 'Quote text is required.' };
  const { error } = await supabase
    .from('quotes')
    .update({
      quote_text: params.quote_text.trim(),
      author: params.author.trim() || 'LevelUp Bro reminder',
      category: params.category,
      is_active: params.is_active,
    })
    .eq('id', quoteId);
  if (!error) clearQuotesCache();
  return { error: error?.message ?? null };
}

export async function adminDeleteQuote(
  quoteId: string
): Promise<{ error: string | null }> {
  if (!supabase) return { error: 'Supabase not configured.' };
  const { error } = await supabase.from('quotes').delete().eq('id', quoteId);
  if (!error) clearQuotesCache();
  return { error: error?.message ?? null };
}

// ---------------- Templates Admin ----------------

export async function adminCreateTemplate(params: {
  template_type: 'default' | 'workout' | 'skill_roadmap';
  name: string;
  description: string;
  created_by: string;
}): Promise<{ error: string | null }> {
  if (!supabase) return { error: 'Supabase not configured.' };
  if (!params.name.trim()) return { error: 'Template name is required.' };
  const { error } = await supabase.from('admin_templates').insert({
    template_type: params.template_type,
    name: params.name.trim(),
    description: params.description.trim(),
    is_active: true,
    created_by: params.created_by,
  });
  return { error: error?.message ?? null };
}

export async function adminToggleTemplateActive(
  id: string,
  is_active: boolean
): Promise<{ error: string | null }> {
  if (!supabase) return { error: 'Supabase not configured.' };
  const { error } = await supabase
    .from('admin_templates')
    .update({ is_active })
    .eq('id', id);
  return { error: error?.message ?? null };
}

export async function adminDeleteTemplate(
  id: string
): Promise<{ error: string | null }> {
  if (!supabase) return { error: 'Supabase not configured.' };
  const { error } = await supabase.from('admin_templates').delete().eq('id', id);
  return { error: error?.message ?? null };
}

// ---------------- Achievements Admin ----------------

export async function adminCreateAchievementDef(params: {
  code: string;
  title: string;
  description: string;
  category: AchievementDefRow['category'];
  metric_key: string;
  threshold_value: number;
}): Promise<{ error: string | null }> {
  if (!supabase) return { error: 'Supabase not configured.' };
  if (!params.code.trim() || !params.title.trim()) {
    return { error: 'Code and title are required.' };
  }
  const { error } = await supabase.from('achievement_definitions').insert({
    code: params.code.trim(),
    title: params.title.trim(),
    description: params.description.trim(),
    category: params.category,
    metric_key: params.metric_key,
    threshold_value: Math.max(1, Math.round(params.threshold_value)),
    is_active: true,
  });
  return { error: error?.message ?? null };
}

export async function adminToggleAchievementDef(
  id: string,
  is_active: boolean
): Promise<{ error: string | null }> {
  if (!supabase) return { error: 'Supabase not configured.' };
  const { error } = await supabase
    .from('achievement_definitions')
    .update({ is_active })
    .eq('id', id);
  return { error: error?.message ?? null };
}

export async function adminDeleteAchievementDef(
  id: string
): Promise<{ error: string | null }> {
  if (!supabase) return { error: 'Supabase not configured.' };
  const { error } = await supabase
    .from('achievement_definitions')
    .delete()
    .eq('id', id);
  return { error: error?.message ?? null };
}

// ---------------- Feedback ----------------

export async function submitUserFeedback(
  userId: string,
  params: {
    category: 'Bug' | 'Feature' | 'General';
    subject: string;
    message: string;
  }
): Promise<{ error: string | null }> {
  if (!supabase) return { error: 'Supabase not configured.' };
  if (!params.subject.trim() || !params.message.trim()) {
    return { error: 'Subject and message are required.' };
  }
  const { error } = await supabase.from('feedback_submissions').insert({
    user_id: userId,
    category: params.category,
    subject: params.subject.trim(),
    message: params.message.trim(),
  });
  return { error: error?.message ?? null };
}

export async function adminUpdateFeedback(
  id: string,
  updates: { status: FeedbackRow['status']; admin_notes: string }
): Promise<{ error: string | null }> {
  if (!supabase) return { error: 'Supabase not configured.' };
  const { error } = await supabase
    .from('feedback_submissions')
    .update(updates)
    .eq('id', id);
  return { error: error?.message ?? null };
}

// ---------------- Global App Settings & Owner Bootstrap ----------------

export async function adminSaveAppSettings(
  userId: string,
  updates: Omit<GlobalAppSettingsRow, 'id'>
): Promise<{ error: string | null }> {
  if (!supabase) return { error: 'Supabase not configured.' };
  const { error } = await supabase.from('app_settings').upsert(
    {
      id: 'global',
      ...updates,
      updated_by: userId,
    },
    { onConflict: 'id' }
  );
  return { error: error?.message ?? null };
}

export async function fetchActiveAchievementDefinitions(): Promise<
  AchievementDefRow[]
> {
  if (!isSupabaseConfigured || !supabase) return [];
  const { data } = await supabase
    .from('achievement_definitions')
    .select('*')
    .eq('is_active', true)
    .order('threshold_value', { ascending: true });
  return (data ?? []) as AchievementDefRow[];
}

export async function invokeOwnerBootstrap(
  bootstrapSecret?: string
): Promise<{ ok: boolean; error: string | null }> {
  if (!supabase) return { ok: false, error: 'Supabase not configured.' };

  const headers: Record<string, string> = {};
  if (bootstrapSecret?.trim()) {
    headers['x-bootstrap-secret'] = bootstrapSecret.trim();
  }

  const { data, error } = await supabase.functions.invoke('bootstrap-owner', {
    headers,
  });

  if (error) {
    return { ok: false, error: error.message };
  }
  if (data?.error) {
    return { ok: false, error: String(data.error) };
  }
  return { ok: true, error: null };
}
