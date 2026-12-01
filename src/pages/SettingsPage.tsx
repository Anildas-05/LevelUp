import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Bell,
  Info,
  Loader2,
  LogOut,
  Moon,
  Save,
  ShieldCheck,
  Sun,
  Volume2,
} from 'lucide-react';
import { PageHeader } from '@/components/layout/PageHeader';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { useTheme } from '@/context/ThemeContext';
import { useToast } from '@/context/ToastContext';
import { useAuth } from '@/context/AuthContext';
import { useCalendarReminders } from '@/context/CalendarRemindersContext';
import { LEVELUP_BRAND } from '@/components/brand/LevelUpLogo';
import {
  ConsistencyRule,
  NotificationFrequency,
  RINGTONE_OPTIONS,
  RingtoneName,
} from '@/types/levelup';
import { isVibrationSupported, playTonePreview } from '@/utils/soundEngine';
import {
  getBrowserNotificationPermission,
  requestBrowserNotificationPermission,
} from '@/services/notificationService';

export function SettingsPage() {
  const { theme, setTheme } = useTheme();
  const { toast } = useToast();
  const navigate = useNavigate();
  const { isConfigured, user, settings, role, isAdmin, updateSettings, signOut } =
    useAuth();
  const { notificationPrefs, saveNotificationPrefs } = useCalendarReminders();

  const [dsaTarget, setDsaTarget] = useState(4);
  const [learningTarget, setLearningTarget] = useState(12);
  const [emailNotifs, setEmailNotifs] = useState(true);
  const [reminderNotifs, setReminderNotifs] = useState(true);

  const [pushEnabled, setPushEnabled] = useState(false);
  const [remindersEnabled, setRemindersEnabled] = useState(true);
  const [ringtone, setRingtone] = useState<RingtoneName>('Default');
  const [notificationSound, setNotificationSound] =
    useState<RingtoneName>('Chime');
  const [vibrationEnabled, setVibrationEnabled] = useState(true);
  const [frequency, setFrequency] =
    useState<NotificationFrequency>('Immediate');
  const [quietHoursEnabled, setQuietHoursEnabled] = useState(false);
  const [quietStart, setQuietStart] = useState('22:30');
  const [quietEnd, setQuietEnd] = useState('07:00');
  const [consistencyRule, setConsistencyRule] =
    useState<ConsistencyRule>('any_pillar');

  const [permission, setPermission] = useState(getBrowserNotificationPermission());
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!settings) return;
    setDsaTarget(settings.daily_dsa_target);
    setLearningTarget(Number(settings.weekly_learning_target_hours));
    setEmailNotifs(settings.email_notifications);
    setReminderNotifs(settings.reminder_notifications);
  }, [settings]);

  useEffect(() => {
    if (!notificationPrefs) return;
    setPushEnabled(notificationPrefs.push_enabled);
    setRemindersEnabled(notificationPrefs.reminders_enabled);
    setRingtone(notificationPrefs.ringtone);
    setNotificationSound(notificationPrefs.notification_sound);
    setVibrationEnabled(notificationPrefs.vibration_enabled);
    setFrequency(notificationPrefs.frequency);
    setQuietHoursEnabled(notificationPrefs.quiet_hours_enabled);
    setQuietStart(notificationPrefs.quiet_start);
    setQuietEnd(notificationPrefs.quiet_end);
    setConsistencyRule(notificationPrefs.consistency_rule);
  }, [notificationPrefs]);

  const handleSaveAll = async () => {
    if (!isConfigured || !user) {
      toast({
        title: 'Local preview mode',
        description: 'Sign in with Supabase configured to persist settings.',
        variant: 'info',
      });
      return;
    }

    setSaving(true);
    const [sRes, nRes] = await Promise.all([
      updateSettings({
        theme,
        daily_dsa_target: dsaTarget,
        weekly_learning_target_hours: learningTarget,
        email_notifications: emailNotifs,
        reminder_notifications: reminderNotifs,
      }),
      saveNotificationPrefs({
        push_enabled: pushEnabled,
        reminders_enabled: remindersEnabled,
        ringtone,
        notification_sound: notificationSound,
        vibration_enabled: vibrationEnabled,
        frequency,
        quiet_hours_enabled: quietHoursEnabled,
        quiet_start: quietStart,
        quiet_end: quietEnd,
        consistency_rule: consistencyRule,
      }),
    ]);
    setSaving(false);

    if (sRes.error || nRes.error) {
      toast({
        title: 'Could not save settings',
        description: sRes.error || nRes.error || undefined,
        variant: 'warning',
      });
      return;
    }

    toast({ title: 'Settings & notification preferences saved', variant: 'success' });
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Settings & Notifications"
        description={`Configure appearance, targets, ringtones, quiet hours, and ${LEVELUP_BRAND.name} security.`}
        actions={
          <button
            type="button"
            disabled={saving}
            onClick={handleSaveAll}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#34D399] px-3.5 py-1.5 text-xs font-semibold text-[#0B0D10] disabled:opacity-60"
          >
            {saving ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Save className="h-3.5 w-3.5" />
            )}
            <span>Save All Settings</span>
          </button>
        }
      />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {/* Appearance */}
        <Card className="p-5">
          <h2 className="text-sm font-semibold text-[var(--text-primary)]">
            Appearance
          </h2>
          <p className="mt-1 text-xs text-[var(--text-secondary)]">
            Choose between the dark-first default and light surface theme.
          </p>

          <div className="mt-4 grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => {
                setTheme('dark');
                if (isConfigured && user) updateSettings({ theme: 'dark' });
                toast({ title: 'Dark theme enabled', variant: 'success' });
              }}
              className={`flex items-center gap-2.5 rounded-lg border px-3.5 py-3 text-left text-xs font-medium transition-colors ${
                theme === 'dark'
                  ? 'border-[var(--accent-emerald)] bg-[var(--bg-elevated)] text-[var(--text-primary)]'
                  : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)]'
              }`}
            >
              <Moon className="h-4 w-4" />
              <span>Dark (Default)</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setTheme('light');
                if (isConfigured && user) updateSettings({ theme: 'light' });
                toast({ title: 'Light theme enabled', variant: 'success' });
              }}
              className={`flex items-center gap-2.5 rounded-lg border px-3.5 py-3 text-left text-xs font-medium transition-colors ${
                theme === 'light'
                  ? 'border-[var(--accent-emerald)] bg-[var(--bg-elevated)] text-[var(--text-primary)]'
                  : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)]'
              }`}
            >
              <Sun className="h-4 w-4" />
              <span>Light</span>
            </button>
          </div>
        </Card>

        {/* Daily Targets & Consistency */}
        <Card className="p-5">
          <h2 className="text-sm font-semibold text-[var(--text-primary)]">
            Targets & Consistency Rule
          </h2>
          <div className="mt-4 grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-[11px] font-medium text-[var(--text-secondary)]">
                Daily DSA target
              </label>
              <input
                type="number"
                min={1}
                max={50}
                value={dsaTarget}
                onChange={(e) => setDsaTarget(Number(e.target.value))}
                className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs text-[var(--text-primary)]"
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-medium text-[var(--text-secondary)]">
                Weekly study hours
              </label>
              <input
                type="number"
                min={1}
                max={168}
                value={learningTarget}
                onChange={(e) => setLearningTarget(Number(e.target.value))}
                className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs text-[var(--text-primary)]"
              />
            </div>
          </div>

          <div className="mt-3">
            <label className="mb-1 block text-[11px] font-medium text-[var(--text-secondary)]">
              Global Streak Consistency Rule
            </label>
            <select
              value={consistencyRule}
              onChange={(e) => setConsistencyRule(e.target.value as ConsistencyRule)}
              className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs text-[var(--text-primary)]"
            >
              <option value="any_pillar">Any 1 Pillar Completed / Day</option>
              <option value="two_pillars">At Least 2 Pillars / Day</option>
              <option value="all_planned">All Planned Targets / Day</option>
            </select>
          </div>
        </Card>

        {/* Push & Reminder Settings */}
        <Card className="space-y-4 p-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Bell className="h-4 w-4 text-[#34D399]" />
              <h2 className="text-sm font-semibold text-[var(--text-primary)]">
                Push & Reminder Notifications
              </h2>
            </div>
            <Badge tone={permission === 'granted' ? 'emerald' : 'neutral'}>
              Browser: {permission}
            </Badge>
          </div>

          <div className="space-y-2.5 text-xs text-[var(--text-secondary)]">
            <label className="flex items-center justify-between">
              <span>Enable browser/PWA notifications</span>
              <input
                type="checkbox"
                checked={pushEnabled}
                onChange={async (e) => {
                  const checked = e.target.checked;
                  if (checked && permission !== 'granted') {
                    const nextPerm = await requestBrowserNotificationPermission();
                    setPermission(nextPerm);
                    setPushEnabled(nextPerm === 'granted');
                    return;
                  }
                  setPushEnabled(checked);
                }}
                className="accent-[#34D399]"
              />
            </label>

            <label className="flex items-center justify-between">
              <span>Active reminder alerts</span>
              <input
                type="checkbox"
                checked={remindersEnabled}
                onChange={(e) => setRemindersEnabled(e.target.checked)}
                className="accent-[#34D399]"
              />
            </label>

            <label className="flex items-center justify-between">
              <span>Email summaries & alerts</span>
              <input
                type="checkbox"
                checked={emailNotifs}
                onChange={(e) => setEmailNotifs(e.target.checked)}
                className="accent-[#34D399]"
              />
            </label>

            <div className="flex items-center justify-between pt-1">
              <span>Notification frequency</span>
              <select
                value={frequency}
                onChange={(e) =>
                  setFrequency(e.target.value as NotificationFrequency)
                }
                className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1 text-xs text-[var(--text-primary)]"
              >
                <option value="Immediate">Immediate</option>
                <option value="Hourly Digest">Hourly Digest</option>
                <option value="Daily Summary">Daily Summary</option>
              </select>
            </div>
          </div>

          {/* Quiet Hours */}
          <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 text-xs">
            <label className="flex items-center justify-between font-medium text-[var(--text-primary)]">
              <span>Quiet hours</span>
              <input
                type="checkbox"
                checked={quietHoursEnabled}
                onChange={(e) => setQuietHoursEnabled(e.target.checked)}
                className="accent-[#34D399]"
              />
            </label>
            <div className="mt-2 grid grid-cols-2 gap-2">
              <input
                type="time"
                disabled={!quietHoursEnabled}
                value={quietStart}
                onChange={(e) => setQuietStart(e.target.value)}
                className="rounded border border-[var(--border-subtle)] bg-[var(--bg-card)] px-2 py-1 text-xs text-[var(--text-primary)] disabled:opacity-50"
              />
              <input
                type="time"
                disabled={!quietHoursEnabled}
                value={quietEnd}
                onChange={(e) => setQuietEnd(e.target.value)}
                className="rounded border border-[var(--border-subtle)] bg-[var(--bg-card)] px-2 py-1 text-xs text-[var(--text-primary)] disabled:opacity-50"
              />
            </div>
          </div>

          <div className="flex items-start gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 text-[11px] text-[var(--text-muted)]">
            <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            <span>
              Platform note: Browser and PWA notifications fire reliably while LevelUp Bro is open or active in the background, but web platforms cannot guarantee OS-level wake alarms when the browser is fully closed.
            </span>
          </div>
        </Card>

        {/* Ringtone & Sound Selector */}
        <Card className="space-y-4 p-5">
          <div className="flex items-center gap-2">
            <Volume2 className="h-4 w-4 text-[#60A5FA]" />
            <h2 className="text-sm font-semibold text-[var(--text-primary)]">
              Ringtone & Notification Sound
            </h2>
          </div>

          <div className="space-y-3">
            <div>
              <label className="mb-1 block text-xs font-medium text-[var(--text-secondary)]">
                Reminder Ringtone
              </label>
              <div className="flex gap-2">
                <select
                  value={ringtone}
                  onChange={(e) => setRingtone(e.target.value as RingtoneName)}
                  className="flex-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs text-[var(--text-primary)]"
                >
                  {RINGTONE_OPTIONS.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={() => playTonePreview(ringtone, vibrationEnabled)}
                  className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-1.5 text-xs font-medium text-[var(--text-primary)]"
                >
                  Preview
                </button>
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-[var(--text-secondary)]">
                Notification Sound
              </label>
              <div className="flex gap-2">
                <select
                  value={notificationSound}
                  onChange={(e) =>
                    setNotificationSound(e.target.value as RingtoneName)
                  }
                  className="flex-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs text-[var(--text-primary)]"
                >
                  {RINGTONE_OPTIONS.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={() =>
                    playTonePreview(notificationSound, vibrationEnabled)
                  }
                  className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-1.5 text-xs font-medium text-[var(--text-primary)]"
                >
                  Preview
                </button>
              </div>
            </div>

            <label className="flex items-center justify-between pt-1 text-xs text-[var(--text-secondary)]">
              <span>
                Vibration on mobile{' '}
                <span className="text-[11px] text-[var(--text-muted)]">
                  ({isVibrationSupported() ? 'Supported' : 'Not supported on this device'})
                </span>
              </span>
              <input
                type="checkbox"
                checked={vibrationEnabled}
                onChange={(e) => setVibrationEnabled(e.target.checked)}
                className="accent-[#34D399]"
              />
            </label>
          </div>
        </Card>

        {/* Session & Access Role */}
        <Card className="p-5 lg:col-span-2">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-[var(--accent-emerald)]" />
                <h2 className="text-sm font-semibold text-[var(--text-primary)]">
                  Session & Access Role
                </h2>
                <Badge tone={isAdmin ? 'emerald' : 'neutral'}>Role: {role}</Badge>
              </div>
              <p className="mt-1 text-xs text-[var(--text-secondary)]">
                {user
                  ? `Signed in as ${user.email}. Role assignments are enforced server-side via PostgreSQL RLS.`
                  : 'Currently viewing local UI preview.'}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {isAdmin && (
                <Link
                  to="/admin"
                  className="rounded-lg border border-[var(--accent-emerald)]/40 bg-[var(--accent-emerald)]/10 px-3 py-1.5 text-xs font-medium text-[var(--accent-emerald)]"
                >
                  Open Admin Console
                </Link>
              )}
              {isConfigured && user ? (
                <button
                  type="button"
                  onClick={async () => {
                    await signOut();
                    toast({ title: 'Signed out', variant: 'info' });
                    navigate('/login');
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-1.5 text-xs font-medium text-[var(--text-primary)]"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span>Sign Out</span>
                </button>
              ) : (
                <Link
                  to="/login"
                  className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-1.5 text-xs font-medium text-[var(--text-primary)]"
                >
                  Sign In
                </Link>
              )}
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
