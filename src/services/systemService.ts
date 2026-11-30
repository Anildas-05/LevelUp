import { isSupabaseConfigured, supabase } from '@/lib/supabase';
import {
  CalendarEventRecord,
  NotificationPreferencesRecord,
  PublicProfileRecord,
  PublicProfileSnapshot,
  ReminderInput,
  ReminderRecord,
} from '@/types/levelup';

export interface SystemBundle {
  reminders: ReminderRecord[];
  calendarEvents: CalendarEventRecord[];
  notificationPrefs: NotificationPreferencesRecord | null;
  publicProfile: PublicProfileRecord | null;
}

export async function fetchSystemBundle(userId: string): Promise<{
  data: SystemBundle;
  error: string | null;
}> {
  if (!isSupabaseConfigured || !supabase) {
    return {
      data: {
        reminders: [],
        calendarEvents: [],
        notificationPrefs: null,
        publicProfile: null,
      },
      error: null,
    };
  }

  const [remRes, calRes, notifRes, pubRes] = await Promise.all([
    supabase
      .from('reminders')
      .select('*')
      .eq('user_id', userId)
      .order('completed', { ascending: true })
      .order('remind_date', { ascending: true })
      .order('created_at', { ascending: false }),
    supabase
      .from('calendar_events')
      .select('*')
      .eq('user_id', userId)
      .order('starts_at', { ascending: true }),
    supabase
      .from('notification_preferences')
      .select('*')
      .eq('user_id', userId)
      .maybeSingle(),
    supabase
      .from('public_profiles')
      .select('*')
      .eq('user_id', userId)
      .maybeSingle(),
  ]);

  const firstErr =
    remRes.error || calRes.error || notifRes.error || pubRes.error;

  if (firstErr) {
    return {
      data: {
        reminders: [],
        calendarEvents: [],
        notificationPrefs: null,
        publicProfile: null,
      },
      error: firstErr.message,
    };
  }

  return {
    data: {
      reminders: (remRes.data ?? []) as ReminderRecord[],
      calendarEvents: (calRes.data ?? []) as CalendarEventRecord[],
      notificationPrefs:
        (notifRes.data as NotificationPreferencesRecord) ?? null,
      publicProfile: (pubRes.data as PublicProfileRecord) ?? null,
    },
    error: null,
  };
}

// ---------------- Reminders ----------------

export async function createReminder(
  userId: string,
  input: ReminderInput
): Promise<{ error: string | null }> {
  if (!supabase) return { error: 'Supabase not configured.' };
  if (!input.title.trim()) return { error: 'Reminder title is required.' };

  const remindAtIso =
    input.remind_date && input.remind_time
      ? new Date(`${input.remind_date}T${input.remind_time}:00`).toISOString()
      : input.remind_date
      ? new Date(`${input.remind_date}T09:00:00`).toISOString()
      : null;

  const { error } = await supabase.from('reminders').insert({
    user_id: userId,
    title: input.title.trim(),
    category: input.category,
    priority: input.priority,
    time_block: input.time_block,
    estimated_minutes: Math.max(5, Math.round(input.estimated_minutes || 30)),
    remind_date: input.remind_date || null,
    remind_time: input.remind_time || '09:00',
    remind_at: remindAtIso,
    repeat_rule: input.repeat_rule,
    linked_module: input.linked_module || 'General',
    notes: input.notes.trim(),
    completed: false,
  });

  return { error: error?.message ?? null };
}

export async function updateReminder(
  userId: string,
  reminderId: string,
  input: ReminderInput
): Promise<{ error: string | null }> {
  if (!supabase) return { error: 'Supabase not configured.' };
  if (!input.title.trim()) return { error: 'Reminder title is required.' };

  const remindAtIso =
    input.remind_date && input.remind_time
      ? new Date(`${input.remind_date}T${input.remind_time}:00`).toISOString()
      : input.remind_date
      ? new Date(`${input.remind_date}T09:00:00`).toISOString()
      : null;

  const { error } = await supabase
    .from('reminders')
    .update({
      title: input.title.trim(),
      category: input.category,
      priority: input.priority,
      time_block: input.time_block,
      estimated_minutes: Math.max(5, Math.round(input.estimated_minutes || 30)),
      remind_date: input.remind_date || null,
      remind_time: input.remind_time || '09:00',
      remind_at: remindAtIso,
      repeat_rule: input.repeat_rule,
      linked_module: input.linked_module || 'General',
      notes: input.notes.trim(),
    })
    .eq('id', reminderId)
    .eq('user_id', userId);

  return { error: error?.message ?? null };
}

export async function toggleReminderCompleted(
  userId: string,
  reminderId: string,
  completed: boolean
): Promise<{ error: string | null }> {
  if (!supabase) return { error: 'Supabase not configured.' };
  const { error } = await supabase
    .from('reminders')
    .update({ completed })
    .eq('id', reminderId)
    .eq('user_id', userId);
  return { error: error?.message ?? null };
}

export async function snoozeReminder(
  userId: string,
  reminderId: string,
  minutesFromNow: number
): Promise<{ error: string | null }> {
  if (!supabase) return { error: 'Supabase not configured.' };
  const next = new Date(Date.now() + minutesFromNow * 60_000);
  const dateStr = next.toISOString().slice(0, 10);
  const hh = String(next.getHours()).padStart(2, '0');
  const mm = String(next.getMinutes()).padStart(2, '0');

  const { error } = await supabase
    .from('reminders')
    .update({
      snoozed_until: next.toISOString(),
      remind_at: next.toISOString(),
      remind_date: dateStr,
      remind_time: `${hh}:${mm}`,
    })
    .eq('id', reminderId)
    .eq('user_id', userId);

  return { error: error?.message ?? null };
}

export async function deleteReminder(
  userId: string,
  reminderId: string
): Promise<{ error: string | null }> {
  if (!supabase) return { error: 'Supabase not configured.' };
  const { error } = await supabase
    .from('reminders')
    .delete()
    .eq('id', reminderId)
    .eq('user_id', userId);
  return { error: error?.message ?? null };
}

// ---------------- Calendar Events ----------------

export async function createCalendarEvent(
  userId: string,
  params: {
    title: string;
    category: CalendarEventRecord['category'];
    event_type: CalendarEventRecord['event_type'];
    event_date: string;
    time: string;
    notes: string;
  }
): Promise<{ error: string | null }> {
  if (!supabase) return { error: 'Supabase not configured.' };
  if (!params.title.trim()) return { error: 'Event title is required.' };

  const startsAt = new Date(
    `${params.event_date}T${params.time || '09:00'}:00`
  ).toISOString();

  const { error } = await supabase.from('calendar_events').insert({
    user_id: userId,
    title: params.title.trim(),
    category: params.category,
    event_type: params.event_type,
    event_date: params.event_date,
    starts_at: startsAt,
    all_day: false,
    status: 'Planned',
    notes: params.notes.trim(),
  });

  return { error: error?.message ?? null };
}

export async function updateCalendarEventStatus(
  userId: string,
  eventId: string,
  status: CalendarEventRecord['status']
): Promise<{ error: string | null }> {
  if (!supabase) return { error: 'Supabase not configured.' };
  const { error } = await supabase
    .from('calendar_events')
    .update({ status })
    .eq('id', eventId)
    .eq('user_id', userId);
  return { error: error?.message ?? null };
}

export async function deleteCalendarEvent(
  userId: string,
  eventId: string
): Promise<{ error: string | null }> {
  if (!supabase) return { error: 'Supabase not configured.' };
  const { error } = await supabase
    .from('calendar_events')
    .delete()
    .eq('id', eventId)
    .eq('user_id', userId);
  return { error: error?.message ?? null };
}

// ---------------- Notification Preferences ----------------

export async function upsertNotificationPreferences(
  userId: string,
  updates: Partial<
    Omit<NotificationPreferencesRecord, 'user_id' | 'created_at' | 'updated_at'>
  >
): Promise<{ data: NotificationPreferencesRecord | null; error: string | null }> {
  if (!supabase) return { data: null, error: 'Supabase not configured.' };

  const { data, error } = await supabase
    .from('notification_preferences')
    .upsert({ user_id: userId, ...updates }, { onConflict: 'user_id' })
    .select('*')
    .single();

  return {
    data: (data as NotificationPreferencesRecord) ?? null,
    error: error?.message ?? null,
  };
}

// ---------------- Public Profile Sharing ----------------

export async function upsertPublicProfile(
  userId: string,
  params: {
    username: string;
    display_name: string;
    bio: string;
    avatar_url: string | null;
    is_enabled: boolean;
    share_dsa: boolean;
    share_streaks: boolean;
    share_fitness: boolean;
    share_skills: boolean;
    share_projects: boolean;
    share_achievements: boolean;
    snapshot_stats: PublicProfileSnapshot;
  }
): Promise<{ data: PublicProfileRecord | null; error: string | null }> {
  if (!supabase) return { data: null, error: 'Supabase not configured.' };

  const cleanUsername = params.username.trim();
  if (!/^[a-zA-Z0-9_.-]{3,30}$/.test(cleanUsername)) {
    return {
      data: null,
      error:
        'Username must be 3–30 characters (letters, numbers, underscores, dots, hyphens).',
    };
  }

  const { data, error } = await supabase
    .from('public_profiles')
    .upsert(
      {
        user_id: userId,
        username: cleanUsername,
        display_name: params.display_name.trim(),
        bio: params.bio.trim(),
        avatar_url: params.avatar_url,
        is_enabled: params.is_enabled,
        share_dsa: params.share_dsa,
        share_streaks: params.share_streaks,
        share_fitness: params.share_fitness,
        share_skills: params.share_skills,
        share_projects: params.share_projects,
        share_achievements: params.share_achievements,
        snapshot_stats: params.snapshot_stats,
      },
      { onConflict: 'user_id' }
    )
    .select('*')
    .single();

  return {
    data: (data as PublicProfileRecord) ?? null,
    error: error?.message ?? null,
  };
}

export async function fetchPublicProfileByUsername(username: string): Promise<{
  data: PublicProfileRecord | null;
  error: string | null;
}> {
  if (!isSupabaseConfigured || !supabase) {
    return { data: null, error: 'Supabase is not configured.' };
  }

  const { data, error } = await supabase
    .from('public_profiles')
    .select(
      'user_id, username, display_name, bio, avatar_url, is_enabled, share_dsa, share_streaks, share_fitness, share_skills, share_projects, share_achievements, snapshot_stats, created_at, updated_at'
    )
    .eq('username', username)
    .eq('is_enabled', true)
    .maybeSingle();

  if (error) {
    return { data: null, error: error.message };
  }

  return { data: (data as PublicProfileRecord) ?? null, error: null };
}
