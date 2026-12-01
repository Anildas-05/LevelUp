import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Award,
  BarChart3,
  Bell,
  BookOpen,
  Briefcase,
  CalendarDays,
  ChevronDown,
  Code2,
  Dumbbell,
  FolderPlus,
  Menu,
  Moon,
  Plus,
  Search,
  Settings,
  ShieldCheck,
  Sun,
  Target,
  X,
} from 'lucide-react';
import { LevelUpLogo } from '@/components/brand/LevelUpLogo';
import { SAMPLE_NOTIFICATIONS, SAMPLE_USER } from '@/data/sampleData';
import { useTheme } from '@/context/ThemeContext';
import { useAuth } from '@/context/AuthContext';
import { useCalendarReminders } from '@/context/CalendarRemindersContext';
import { QuickActionType } from '@/components/modals/QuickActionModal';

interface TopHeaderProps {
  onOpenSearch: () => void;
  onTriggerQuickAction: (action: QuickActionType) => void;
  onOpenFocusMode?: () => void;
}

function getTimeGreeting(date: Date): string {
  const hour = date.getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

export function TopHeader({
  onOpenSearch,
  onTriggerQuickAction,
  onOpenFocusMode,
}: TopHeaderProps) {
  const { theme, toggleTheme } = useTheme();
  const { isConfigured, user, profile, isAdmin } = useAuth();
  const { reminders, streakCalendar } = useCalendarReminders();
  const [notifOpen, setNotifOpen] = useState(false);
  const [quickAddOpen, setQuickAddOpen] = useState(false);
  const [mobileMoreOpen, setMobileMoreOpen] = useState(false);

  const notifRef = useRef<HTMLDivElement>(null);
  const quickAddRef = useRef<HTMLDivElement>(null);

  const now = useMemo(() => new Date(), []);
  const greeting = useMemo(() => getTimeGreeting(now), [now]);
  const formattedDate = useMemo(
    () =>
      now.toLocaleDateString('en-US', {
        weekday: 'long',
        month: 'short',
        day: 'numeric',
      }),
    [now]
  );

  const displayName =
    profile?.full_name ||
    user?.user_metadata?.full_name ||
    (isConfigured ? user?.email?.split('@')[0] : SAMPLE_USER.name) ||
    SAMPLE_USER.name;
  const firstName = displayName.split(' ')[0];
  const initials =
    displayName
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part: string) => part[0])
      .join('')
      .toUpperCase() || 'LU';

  const headerNotifications = useMemo(() => {
    if (!isConfigured || !user) return SAMPLE_NOTIFICATIONS;
    const dueReminders = reminders
      .filter((r) => !r.completed)
      .slice(0, 4)
      .map((r) => ({
        id: r.id,
        title: r.title,
        description: `${r.category} · ${r.priority} priority${
          r.remind_time ? ` at ${r.remind_time}` : ''
        }`,
        time: r.remind_date || 'Upcoming',
        unread: true,
        category: r.category,
      }));
    if (streakCalendar.currentStreak > 0) {
      dueReminders.unshift({
        id: 'streak-live',
        title: `${streakCalendar.currentStreak}-day consistency streak active`,
        description: 'Keep logging across your pillars to extend your streak.',
        time: 'Today',
        unread: true,
        category: 'General',
      });
    }
    return dueReminders;
  }, [isConfigured, user, reminders, streakCalendar.currentStreak]);

  const unreadCount = headerNotifications.filter((n) => n.unread).length;

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
      }
      if (
        quickAddRef.current &&
        !quickAddRef.current.contains(e.target as Node)
      ) {
        setQuickAddOpen(false);
      }
    };
    window.addEventListener('mousedown', handleOutside);
    return () => window.removeEventListener('mousedown', handleOutside);
  }, []);

  const quickActions: {
    id: Exclude<QuickActionType, null>;
    label: string;
    icon: typeof Code2;
  }[] = [
    { id: 'dsa', label: 'Add DSA problem', icon: Code2 },
    { id: 'workout', label: 'Log workout', icon: Dumbbell },
    { id: 'project', label: 'Create project', icon: FolderPlus },
    { id: 'learning', label: 'Start learning session', icon: BookOpen },
    { id: 'reminder', label: 'Create reminder', icon: Bell },
  ];

  return (
    <>
      <header className="sticky top-0 z-30 flex h-15 items-center justify-between border-b border-[var(--border-subtle)] bg-[var(--bg-surface)]/80 px-4 backdrop-blur-xl sm:px-8">
        {/* Left: Greeting & Date (Desktop) or Brand + Menu (Mobile) */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 md:hidden">
            <button
              type="button"
              onClick={() => setMobileMoreOpen(true)}
              className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] p-1.5 text-[var(--text-secondary)]"
              aria-label="Open navigation menu"
            >
              <Menu className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setMobileMoreOpen(true)}
              className="cursor-pointer rounded-lg p-0.5 text-left focus:outline-none"
              aria-label="Open sidebar"
            >
              <LevelUpLogo size="sm" />
            </button>
          </div>

          <div className="hidden md:flex md:items-center md:gap-2.5">
            <span className="text-xs font-medium text-[var(--text-primary)]">
              {greeting}, {firstName}
            </span>
            <span className="text-xs text-[var(--border-strong)]">·</span>
            <span className="text-xs text-[var(--text-muted)]">
              {formattedDate}
            </span>
            {!isConfigured && (
              <span className="ml-2 rounded border border-[#FBBF24]/30 bg-[#FBBF24]/10 px-2 py-0.5 text-[10px] font-medium text-[#FBBF24]">
                Local Preview (Add .env for Supabase)
              </span>
            )}
          </div>
        </div>

        {/* Right: Search (mobile), Theme, Quick-add, Notifications, Avatar */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onOpenSearch}
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] text-[var(--text-secondary)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--text-primary)] md:hidden"
            aria-label="Search"
          >
            <Search className="h-3.5 w-3.5" />
          </button>

          <button
            type="button"
            onClick={toggleTheme}
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] text-[var(--text-secondary)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
            aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
            title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
          >
            {theme === 'dark' ? (
              <Sun className="h-3.5 w-3.5" />
            ) : (
              <Moon className="h-3.5 w-3.5" />
            )}
          </button>

          {/* Focus Mode trigger */}
          {onOpenFocusMode && (
            <button
              type="button"
              onClick={onOpenFocusMode}
              className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[#34D399]/35 bg-[#34D399]/12 px-2.5 text-xs font-semibold text-[#34D399] transition-all hover:bg-[#34D399]/20"
              title="Open Deep Focus Mode"
            >
              <Target className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Focus</span>
            </button>
          )}

          {/* Quick-add dropdown */}
          <div ref={quickAddRef} className="relative">
            <button
              type="button"
              onClick={() => setQuickAddOpen((prev) => !prev)}
              className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2.5 text-xs font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--border-strong)]"
              aria-expanded={quickAddOpen}
            >
              <Plus className="h-3.5 w-3.5 text-[var(--accent-emerald)]" />
              <span className="hidden sm:inline">Quick Add</span>
              <ChevronDown className="h-3 w-3 text-[var(--text-muted)]" />
            </button>

            {quickAddOpen && (
              <div className="absolute right-0 mt-2 w-56 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-1.5 shadow-xl">
                <p className="px-2.5 py-1 text-[10px] font-medium tracking-wider text-[var(--text-muted)] uppercase">
                  Quick Actions
                </p>
                {quickActions.map((action) => {
                  const Icon = action.icon;
                  return (
                    <button
                      key={action.id}
                      type="button"
                      onClick={() => {
                        setQuickAddOpen(false);
                        onTriggerQuickAction(action.id);
                      }}
                      className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-xs text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-card)] hover:text-[var(--text-primary)]"
                    >
                      <Icon className="h-3.5 w-3.5 text-[var(--text-muted)]" />
                      <span>{action.label}</span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Notifications */}
          <div ref={notifRef} className="relative">
            <button
              type="button"
              onClick={() => setNotifOpen((prev) => !prev)}
              className="relative flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] text-[var(--text-secondary)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
              aria-label="Notifications"
              aria-expanded={notifOpen}
            >
              <Bell className="h-3.5 w-3.5" />
              {unreadCount > 0 && (
                <span className="absolute top-1.5 right-1.5 h-1.5 w-1.5 rounded-full bg-[var(--accent-emerald)]" />
              )}
            </button>

            {notifOpen && (
              <div className="absolute right-0 mt-2 w-80 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-2 shadow-xl">
                <div className="flex items-center justify-between border-b border-[var(--border-subtle)] px-2 pb-2">
                  <span className="text-xs font-semibold text-[var(--text-primary)]">
                    LevelUp Bro Notifications
                  </span>
                  <span className="text-[11px] text-[var(--accent-emerald)]">
                    {unreadCount} unread
                  </span>
                </div>
                <div className="mt-1.5 space-y-1">
                  {headerNotifications.length === 0 ? (
                    <p className="px-2.5 py-4 text-center text-xs text-[var(--text-muted)]">
                      All caught up! No active reminders.
                    </p>
                  ) : (
                    headerNotifications.map((item) => (
                      <div
                        key={item.id}
                        className="rounded-lg px-2.5 py-2 transition-colors hover:bg-[var(--bg-card)]"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <p className="text-xs font-medium text-[var(--text-primary)]">
                            {item.title}
                          </p>
                          <span className="shrink-0 text-[10px] text-[var(--text-muted)]">
                            {item.time}
                          </span>
                        </div>
                        <p className="mt-0.5 text-[11px] leading-relaxed text-[var(--text-secondary)]">
                          {item.description}
                        </p>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>

          {/* User Avatar */}
          <Link
            to="/profile"
            className="flex h-8 w-8 items-center justify-center overflow-hidden rounded-full border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-xs font-semibold text-[var(--accent-emerald)] transition-colors hover:border-[var(--border-strong)]"
            title={`${displayName} · Profile`}
          >
            {profile?.avatar_url ? (
              <img
                src={profile.avatar_url}
                alt={displayName}
                className="h-full w-full object-cover"
              />
            ) : (
              initials
            )}
          </Link>
        </div>
      </header>

      {/* Mobile Drawer for Secondary Pages */}
      {mobileMoreOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-[2px] md:hidden"
          onClick={() => setMobileMoreOpen(false)}
        >
          <div
            className="h-full w-72 border-r border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-3">
              <LevelUpLogo showTagline size="sm" />
              <button
                type="button"
                onClick={() => setMobileMoreOpen(false)}
                className="rounded-md p-1 text-[var(--text-muted)] hover:bg-[var(--bg-elevated)]"
                aria-label="Close menu"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="mt-4 space-y-1">
              {[
                { label: 'Calendar', to: '/calendar', icon: CalendarDays },
                { label: 'Analytics', to: '/analytics', icon: BarChart3 },
                { label: 'Placement Prep', to: '/placement-prep', icon: Briefcase },
                { label: 'Achievements', to: '/achievements', icon: Award },
                { label: 'Settings', to: '/settings', icon: Settings },
                ...(isAdmin
                  ? [{ label: 'Admin Console', to: '/admin', icon: ShieldCheck }]
                  : []),
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <Link
                    key={item.to}
                    to={item.to}
                    onClick={() => setMobileMoreOpen(false)}
                    className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)]"
                  >
                    <Icon className="h-4 w-4" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
