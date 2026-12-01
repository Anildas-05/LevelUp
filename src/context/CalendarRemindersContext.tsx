import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { useAuth } from '@/context/AuthContext';
import { useDsa } from '@/context/DsaContext';
import { useFitness } from '@/context/FitnessContext';
import { useCareer } from '@/context/CareerContext';
import { useSkills } from '@/context/SkillsContext';
import { useToast } from '@/context/ToastContext';
import {
  createCalendarEvent,
  createReminder,
  deleteCalendarEvent,
  deleteReminder,
  fetchSystemBundle,
  snoozeReminder,
  SystemBundle,
  toggleReminderCompleted,
  updateCalendarEventStatus,
  updateReminder,
  upsertNotificationPreferences,
  upsertPublicProfile,
} from '@/services/systemService';
import {
  CalendarEventRecord,
  ConsistencyRule,
  NotificationPreferencesRecord,
  PublicProfileRecord,
  PublicProfileSnapshot,
  ReminderInput,
} from '@/types/levelup';
import {
  buildGlobalCalendarEvents,
  computeUnifiedStreakCalendar,
  GlobalCalendarEvent,
  UnifiedStreakSummary,
} from '@/utils/globalCalendar';
import {
  isWithinQuietHours,
  showLevelUpNotification,
} from '@/services/notificationService';
import { playTonePreview } from '@/utils/soundEngine';

interface CalendarRemindersContextValue extends SystemBundle {
  loading: boolean;
  error: string | null;
  unifiedEvents: GlobalCalendarEvent[];
  streakCalendar: UnifiedStreakSummary;
  consistencyRule: ConsistencyRule;
  refreshSystem: () => Promise<void>;
  addReminder: (input: ReminderInput) => Promise<{ error: string | null }>;
  editReminder: (reminderId: string, input: ReminderInput) => Promise<{ error: string | null }>;
  setReminderDone: (reminderId: string, completed: boolean) => Promise<{ error: string | null }>;
  snoozeReminderBy: (reminderId: string, minutes: number) => Promise<{ error: string | null }>;
  removeReminder: (reminderId: string) => Promise<{ error: string | null }>;
  addCalendarEvent: (params: {
    title: string;
    category: CalendarEventRecord['category'];
    event_type: CalendarEventRecord['event_type'];
    event_date: string;
    time: string;
    notes: string;
  }) => Promise<{ error: string | null }>;
  setCalendarEventStatus: (
    eventId: string,
    status: CalendarEventRecord['status']
  ) => Promise<{ error: string | null }>;
  removeCalendarEvent: (eventId: string) => Promise<{ error: string | null }>;
  saveNotificationPrefs: (
    updates: Partial<
      Omit<NotificationPreferencesRecord, 'user_id' | 'created_at' | 'updated_at'>
    >
  ) => Promise<{ error: string | null }>;
  savePublicProfile: (params: {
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
  }) => Promise<{ data: PublicProfileRecord | null; error: string | null }>;
}

const EMPTY_SYSTEM: SystemBundle = {
  reminders: [],
  calendarEvents: [],
  notificationPrefs: null,
  publicProfile: null,
};

const CalendarRemindersContext = createContext<
  CalendarRemindersContextValue | undefined
>(undefined);

export function CalendarRemindersProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const { isConfigured, user, profile } = useAuth();
  const { problems: dsaProblems, dailyTarget, analytics: dsaAnalytics } = useDsa();
  const { days: workoutDays, sessions: workoutSessions, analytics: fitnessAnalytics } =
    useFitness();
  const {
    projects,
    projectTasks,
    milestones,
    applications,
    prepTasks,
    analytics: careerAnalytics,
  } = useCareer();
  const {
    topics: skillTopics,
    learningLogs,
    analytics: skillsAnalytics,
  } = useSkills();
  const { toast } = useToast();

  const [bundle, setBundle] = useState<SystemBundle>(EMPTY_SYSTEM);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const triggeredRemindersRef = useRef<Set<string>>(new Set());

  const refreshSystem = useCallback(async () => {
    if (!isConfigured || !user) {
      setBundle(EMPTY_SYSTEM);
      setLoading(false);
      setError(null);
      return;
    }

    setLoading(true);
    setError(null);
    const res = await fetchSystemBundle(user.id);
    if (res.error) {
      setError(res.error);
    } else {
      setBundle(res.data);
    }
    setLoading(false);
  }, [isConfigured, user]);

  useEffect(() => {
    refreshSystem();
  }, [refreshSystem]);

  const consistencyRule: ConsistencyRule =
    bundle.notificationPrefs?.consistency_rule ?? 'any_pillar';

  const streakCalendar = useMemo(
    () =>
      computeUnifiedStreakCalendar({
        dsaProblems,
        workoutDays,
        workoutSessions,
        projectTasks,
        learningLogs,
        reminders: bundle.reminders,
        consistencyRule,
        dailyDsaTarget: dailyTarget,
        preferredTimezone: profile?.timezone,
        daySpan: 90,
      }),
    [
      dsaProblems,
      workoutDays,
      workoutSessions,
      projectTasks,
      learningLogs,
      bundle.reminders,
      consistencyRule,
      dailyTarget,
      profile?.timezone,
    ]
  );

  const unifiedEvents = useMemo(
    () =>
      buildGlobalCalendarEvents({
        dsaProblems,
        workoutDays,
        workoutSessions,
        projects,
        projectTasks,
        milestones,
        applications,
        prepTasks,
        learningLogs,
        skillTopics,
        reminders: bundle.reminders,
        calendarEvents: bundle.calendarEvents,
        todayStr: streakCalendar.todayStr,
      }),
    [
      dsaProblems,
      workoutDays,
      workoutSessions,
      projects,
      projectTasks,
      milestones,
      applications,
      prepTasks,
      learningLogs,
      skillTopics,
      bundle.reminders,
      bundle.calendarEvents,
      streakCalendar.todayStr,
    ]
  );

  // Foreground / active-session reminder scheduler respecting quiet hours & ringtones
  useEffect(() => {
    if (!isConfigured || !user || bundle.reminders.length === 0) return;

    const checkDueReminders = () => {
      const prefs = bundle.notificationPrefs;
      if (prefs && !prefs.reminders_enabled) return;
      if (
        prefs &&
        isWithinQuietHours(
          prefs.quiet_hours_enabled,
          prefs.quiet_start,
          prefs.quiet_end
        )
      ) {
        return;
      }

      const now = new Date();
      const todayDate = streakCalendar.todayStr;
      const nowTime = `${String(now.getHours()).padStart(2, '0')}:${String(
        now.getMinutes()
      ).padStart(2, '0')}`;

      for (const rem of bundle.reminders) {
        if (rem.completed) continue;
        const rDate = rem.remind_date || rem.remind_at?.slice(0, 10);
        const rTime = rem.remind_time || '09:00';
        if (rDate !== todayDate || rTime !== nowTime) continue;

        const key = `${rem.id}:${rDate}:${rTime}`;
        if (triggeredRemindersRef.current.has(key)) continue;
        triggeredRemindersRef.current.add(key);

        playTonePreview(
          prefs?.ringtone ?? 'Default',
          Boolean(prefs?.vibration_enabled ?? true)
        );
        toast({
          title: `Reminder: ${rem.title}`,
          description: `${rem.category} · ${rem.priority} priority`,
          variant: 'info',
        });

        if (prefs?.push_enabled) {
          showLevelUpNotification({
            title: `LevelUp Bro Reminder: ${rem.title}`,
            body: `${rem.category} · ${rem.priority} priority`,
            url: '/calendar',
          });
        }
      }
    };

    checkDueReminders();
    const interval = window.setInterval(checkDueReminders, 30_000);
    return () => window.clearInterval(interval);
  }, [
    isConfigured,
    user,
    bundle.reminders,
    bundle.notificationPrefs,
    streakCalendar.todayStr,
    toast,
  ]);

  const addReminder = useCallback(
    async (input: ReminderInput) => {
      if (!user) return { error: 'Sign in with Supabase to create reminders.' };
      const res = await createReminder(user.id, input);
      if (!res.error) await refreshSystem();
      return res;
    },
    [user, refreshSystem]
  );

  const editReminder = useCallback(
    async (reminderId: string, input: ReminderInput) => {
      if (!user) return { error: 'Not authenticated.' };
      const res = await updateReminder(user.id, reminderId, input);
      if (!res.error) await refreshSystem();
      return res;
    },
    [user, refreshSystem]
  );

  const setReminderDone = useCallback(
    async (reminderId: string, completed: boolean) => {
      if (!user) return { error: 'Not authenticated.' };
      const res = await toggleReminderCompleted(user.id, reminderId, completed);
      if (!res.error) await refreshSystem();
      return res;
    },
    [user, refreshSystem]
  );

  const snoozeReminderBy = useCallback(
    async (reminderId: string, minutes: number) => {
      if (!user) return { error: 'Not authenticated.' };
      const res = await snoozeReminder(user.id, reminderId, minutes);
      if (!res.error) await refreshSystem();
      return res;
    },
    [user, refreshSystem]
  );

  const removeReminder = useCallback(
    async (reminderId: string) => {
      if (!user) return { error: 'Not authenticated.' };
      const res = await deleteReminder(user.id, reminderId);
      if (!res.error) await refreshSystem();
      return res;
    },
    [user, refreshSystem]
  );

  const addCalendarEvent = useCallback(
    async (params: {
      title: string;
      category: CalendarEventRecord['category'];
      event_type: CalendarEventRecord['event_type'];
      event_date: string;
      time: string;
      notes: string;
    }) => {
      if (!user) return { error: 'Sign in with Supabase to create events.' };
      const res = await createCalendarEvent(user.id, params);
      if (!res.error) await refreshSystem();
      return res;
    },
    [user, refreshSystem]
  );

  const setCalendarEventStatus = useCallback(
    async (eventId: string, status: CalendarEventRecord['status']) => {
      if (!user) return { error: 'Not authenticated.' };
      const res = await updateCalendarEventStatus(user.id, eventId, status);
      if (!res.error) await refreshSystem();
      return res;
    },
    [user, refreshSystem]
  );

  const removeCalendarEvent = useCallback(
    async (eventId: string) => {
      if (!user) return { error: 'Not authenticated.' };
      const res = await deleteCalendarEvent(user.id, eventId);
      if (!res.error) await refreshSystem();
      return res;
    },
    [user, refreshSystem]
  );

  const saveNotificationPrefs = useCallback(
    async (
      updates: Partial<
        Omit<
          NotificationPreferencesRecord,
          'user_id' | 'created_at' | 'updated_at'
        >
      >
    ) => {
      if (!user) return { error: 'Sign in with Supabase to save preferences.' };
      const res = await upsertNotificationPreferences(user.id, updates);
      if (res.data) {
        setBundle((prev) => ({ ...prev, notificationPrefs: res.data }));
      }
      return { error: res.error };
    },
    [user]
  );

  const savePublicProfile = useCallback(
    async (params: {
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
    }) => {
      if (!user) {
        return {
          data: null,
          error: 'Sign in with Supabase to configure public sharing.',
        };
      }

      // Build sanitized snapshot respecting selective sharing toggles (no email/notes/reminders!)
      const snapshot: PublicProfileSnapshot = {
        updatedAt: new Date().toISOString(),
        weekly: {
          dsaSolved: params.share_dsa ? dsaAnalytics.solvedThisWeek : 0,
          workouts: params.share_fitness
            ? fitnessAnalytics.weeklyFrequency8[
                fitnessAnalytics.weeklyFrequency8.length - 1
              ]?.sessions ?? 0
            : 0,
          learningHours: params.share_skills
            ? skillsAnalytics.weeklyLearningHours
            : 0,
          tasksDone: params.share_projects
            ? careerAnalytics.completedTasksCount
            : 0,
        },
        monthly: {
          dsaSolved: params.share_dsa ? dsaAnalytics.solvedThisMonth : 0,
          workouts: params.share_fitness
            ? fitnessAnalytics.workoutsThisMonth
            : 0,
          learningHours: params.share_skills
            ? skillsAnalytics.totalLearningHours
            : 0,
          projectsCompleted: params.share_projects
            ? careerAnalytics.completedProjectsCount
            : 0,
        },
      };

      if (params.share_dsa) {
        snapshot.dsa = {
          totalSolved: dsaAnalytics.total,
          currentStreak: dsaAnalytics.currentStreak,
          longestStreak: dsaAnalytics.longestStreak,
        };
      }
      if (params.share_streaks) {
        snapshot.streaks = {
          globalCurrent: streakCalendar.currentStreak,
          globalLongest: streakCalendar.longestStreak,
        };
      }
      if (params.share_fitness) {
        snapshot.fitness = {
          workoutsThisMonth: fitnessAnalytics.workoutsThisMonth,
          weeklyStreak: fitnessAnalytics.weeklyWorkoutStreak,
          totalMinutes: fitnessAnalytics.totalWorkoutMinutes,
        };
      }
      if (params.share_skills) {
        snapshot.skills = {
          activeCount: skillsAnalytics.activeSkillsCount,
          completedCount: skillsAnalytics.completedSkillsCount,
          totalHours: skillsAnalytics.totalLearningHours,
        };
      }
      if (params.share_projects) {
        snapshot.projects = {
          activeCount: careerAnalytics.activeProjectsCount,
          completedCount: careerAnalytics.completedProjectsCount,
        };
      }
      if (params.share_achievements) {
        const unlocked: string[] = [];
        if (dsaAnalytics.longestStreak >= 7) unlocked.push('7-Day DSA Streak');
        if (streakCalendar.longestStreak >= 14)
          unlocked.push('14-Day Consistency');
        if (fitnessAnalytics.workoutsThisMonth >= 8)
          unlocked.push('Monthly Training Consistency');
        if (careerAnalytics.completedProjectsCount >= 1)
          unlocked.push('Project Shipper');
        if (skillsAnalytics.totalLearningHours >= 10)
          unlocked.push('Dedicated Learner');
        snapshot.achievements = unlocked;
      }

      const res = await upsertPublicProfile(user.id, {
        ...params,
        snapshot_stats: snapshot,
      });

      if (res.data) {
        setBundle((prev) => ({ ...prev, publicProfile: res.data }));
      }
      return res;
    },
    [
      user,
      dsaAnalytics,
      fitnessAnalytics,
      skillsAnalytics,
      careerAnalytics,
      streakCalendar,
    ]
  );

  return (
    <CalendarRemindersContext.Provider
      value={{
        ...bundle,
        loading,
        error,
        unifiedEvents,
        streakCalendar,
        consistencyRule,
        refreshSystem,
        addReminder,
        editReminder,
        setReminderDone,
        snoozeReminderBy,
        removeReminder,
        addCalendarEvent,
        setCalendarEventStatus,
        removeCalendarEvent,
        saveNotificationPrefs,
        savePublicProfile,
      }}
    >
      {children}
    </CalendarRemindersContext.Provider>
  );
}

export function useCalendarReminders() {
  const ctx = useContext(CalendarRemindersContext);
  if (!ctx) {
    throw new Error(
      'useCalendarReminders must be used within a CalendarRemindersProvider'
    );
  }
  return ctx;
}
