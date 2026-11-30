import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Bell,
  CalendarDays,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  ExternalLink,
  Pencil,
  Plus,
  Trash2,
} from 'lucide-react';
import { PageHeader } from '@/components/layout/PageHeader';
import { Card } from '@/components/ui/Card';
import { Badge, BadgeTone } from '@/components/ui/Badge';
import { Modal } from '@/components/ui/Modal';
import { ReminderModal } from '@/components/reminders/ReminderModal';
import { useCalendarReminders } from '@/context/CalendarRemindersContext';
import { useToast } from '@/context/ToastContext';
import {
  ConsistencyRule,
  PillarCategory,
  ReminderRecord,
} from '@/types/levelup';
import {
  GlobalCalendarEvent,
  GlobalEventCategory,
  GlobalEventStatus,
  UnifiedDayStatus,
} from '@/utils/globalCalendar';
import { getStartOfWeekStr, parseDateStrUtc, shiftDateStr } from '@/utils/dsaAnalytics';

type CalendarView = 'month' | 'week' | 'day' | 'agenda';

const CATEGORY_TONE: Record<GlobalEventCategory, BadgeTone> = {
  DSA: 'blue',
  Fitness: 'coral',
  Projects: 'amber',
  Placement: 'emerald',
  Skills: 'violet',
  Reminders: 'neutral',
};

const ALL_CATEGORIES: GlobalEventCategory[] = [
  'DSA',
  'Fitness',
  'Projects',
  'Placement',
  'Skills',
  'Reminders',
];

const STREAK_EMOJI: Record<UnifiedDayStatus, string> = {
  completed: '🟢',
  partial: '🟡',
  missed: '😔',
  rest: '⚪',
  inactive: '⚪',
};

export function CalendarPage() {
  const {
    reminders,
    unifiedEvents,
    streakCalendar,
    consistencyRule,
    setReminderDone,
    snoozeReminderBy,
    removeReminder,
    addCalendarEvent,
    setCalendarEventStatus,
    removeCalendarEvent,
    saveNotificationPrefs,
  } = useCalendarReminders();
  const { toast } = useToast();

  const [view, setView] = useState<CalendarView>('month');
  const [cursorDate, setCursorDate] = useState(streakCalendar.todayStr);
  const [activeCategories, setActiveCategories] = useState<GlobalEventCategory[]>(
    ALL_CATEGORIES
  );
  const [statusFilter, setStatusFilter] = useState<'ALL' | GlobalEventStatus>('ALL');
  const [selectedEvent, setSelectedEvent] = useState<GlobalCalendarEvent | null>(
    null
  );

  const [reminderModalOpen, setReminderModalOpen] = useState(false);
  const [editingReminder, setEditingReminder] = useState<ReminderRecord | null>(
    null
  );

  const [newEventOpen, setNewEventOpen] = useState(false);
  const [evTitle, setEvTitle] = useState('');
  const [evCategory, setEvCategory] = useState<PillarCategory>('General');
  const [evType, setEvType] = useState<'Reminder' | 'Deadline' | 'Workout' | 'Learning'>('Reminder');
  const [evDate, setEvDate] = useState(streakCalendar.todayStr);
  const [evTime, setEvTime] = useState('10:00');
  const [evNotes, setEvNotes] = useState('');

  const filteredEvents = useMemo(() => {
    return unifiedEvents.filter((ev) => {
      if (!activeCategories.includes(ev.category)) return false;
      if (statusFilter !== 'ALL' && ev.status !== statusFilter) return false;
      return true;
    });
  }, [unifiedEvents, activeCategories, statusFilter]);

  const eventsByDate = useMemo(() => {
    const map = new Map<string, GlobalCalendarEvent[]>();
    for (const ev of filteredEvents) {
      const list = map.get(ev.date) ?? [];
      list.push(ev);
      map.set(ev.date, list);
    }
    return map;
  }, [filteredEvents]);

  const toggleCategory = (cat: GlobalEventCategory) => {
    setActiveCategories((prev) =>
      prev.includes(cat) ? prev.filter((c) => c !== cat) : [...prev, cat]
    );
  };

  // Month grid calculation
  const [curYear, curMonth] = cursorDate.split('-').map(Number);
  const monthIndex = (curMonth || 1) - 1;
  const monthStart = new Date(Date.UTC(curYear, monthIndex, 1));
  const firstDow = monthStart.getUTCDay();
  const leadingEmpty = firstDow === 0 ? 6 : firstDow - 1;
  const daysInMonth = new Date(Date.UTC(curYear, monthIndex + 1, 0)).getUTCDate();
  const monthLabel = monthStart.toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  });

  // Week grid calculation
  const weekStart = getStartOfWeekStr(cursorDate);
  const weekDates = Array.from({ length: 7 }, (_, i) =>
    shiftDateStr(weekStart, i)
  );

  const shiftCursor = (delta: number) => {
    if (view === 'month') {
      const dt = new Date(Date.UTC(curYear, monthIndex + delta, 1));
      setCursorDate(dt.toISOString().slice(0, 10));
    } else if (view === 'week') {
      setCursorDate(shiftDateStr(cursorDate, delta * 7));
    } else {
      setCursorDate(shiftDateStr(cursorDate, delta));
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Global Calendar & Reminders"
        description="Unified schedule across DSA, Workouts, Projects, Placement, Learning, Deadlines, and Reminders."
        actions={
          <>
            <button
              type="button"
              onClick={() => setNewEventOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-1.5 text-xs font-medium text-[var(--text-primary)]"
            >
              <Plus className="h-3.5 w-3.5 text-[#60A5FA]" />
              Add Event
            </button>
            <button
              type="button"
              onClick={() => {
                setEditingReminder(null);
                setReminderModalOpen(true);
              }}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#34D399] px-3 py-1.5 text-xs font-semibold text-[#0B0D10]"
            >
              <Bell className="h-3.5 w-3.5" />
              Create Reminder
            </button>
          </>
        }
      />

      {/* Unified Streak Calendar */}
      <Card className="p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-subtle)] pb-3.5">
          <div>
            <h2 className="text-sm font-semibold text-[var(--text-primary)]">
              Unified Streak Calendar (Past 90 Days)
            </h2>
            <p className="mt-0.5 text-xs text-[var(--text-muted)]">
              🔥 {streakCalendar.currentStreak}d current · Longest:{' '}
              {streakCalendar.longestStreak}d · 🟢 {streakCalendar.completedDays} · 🟡{' '}
              {streakCalendar.partialDays} · 😔 {streakCalendar.missedDays} · ⚪{' '}
              {streakCalendar.restDays} rest
            </p>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-[11px] text-[var(--text-muted)]">Rule:</span>
            <select
              aria-label="Consistency rule"
              value={consistencyRule}
              onChange={async (e) => {
                const rule = e.target.value as ConsistencyRule;
                const { error } = await saveNotificationPrefs({
                  consistency_rule: rule,
                });
                if (!error) {
                  toast({ title: 'Consistency rule updated', variant: 'success' });
                }
              }}
              className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1 text-xs text-[var(--text-primary)]"
            >
              <option value="any_pillar">Any 1 Pillar / Day</option>
              <option value="two_pillars">2+ Pillars / Day</option>
              <option value="all_planned">All Planned Targets</option>
            </select>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap gap-1.5">
          {streakCalendar.days.map((d) => {
            const symbol =
              d.isStreakActive && d.status === 'completed'
                ? '🔥'
                : STREAK_EMOJI[d.status];
            return (
              <button
                key={d.date}
                type="button"
                onClick={() => {
                  setCursorDate(d.date);
                  setView('day');
                }}
                title={`${d.date}: ${d.status} (DSA ${d.dsaCount}, Workouts ${d.workoutCount}, Study ${d.learningMinutes}m)`}
                className={`flex h-7 w-7 items-center justify-center rounded-md border text-xs transition-transform hover:scale-110 ${
                  d.date === cursorDate
                    ? 'border-[#34D399] bg-[var(--bg-elevated)]'
                    : 'border-[var(--border-subtle)]/70 bg-[var(--bg-surface)]'
                }`}
              >
                {symbol}
              </button>
            );
          })}
        </div>

        <div className="mt-3 flex flex-wrap gap-4 border-t border-[var(--border-subtle)] pt-3 text-[11px] text-[var(--text-muted)]">
          <span>🔥 Active streak</span>
          <span>🟢 Goal completed</span>
          <span>🟡 Partial progress</span>
          <span>😔 Missed planned activity</span>
          <span>⚪ Rest / Inactive</span>
        </div>
      </Card>

      {/* Calendar Controls & Filters */}
      <Card className="p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-subtle)] pb-4">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => shiftCursor(-1)}
              className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-1.5 text-[var(--text-secondary)]"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setCursorDate(streakCalendar.todayStr)}
              className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1 text-xs font-medium text-[var(--text-primary)]"
            >
              Today
            </button>
            <button
              type="button"
              onClick={() => shiftCursor(1)}
              className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-1.5 text-[var(--text-secondary)]"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
            <span className="ml-2 text-sm font-semibold text-[var(--text-primary)]">
              {view === 'month'
                ? monthLabel
                : view === 'week'
                ? `Week of ${weekStart}`
                : cursorDate}
            </span>
          </div>

          <div className="inline-flex rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-0.5 text-xs">
            {(['month', 'week', 'day', 'agenda'] as const).map((v) => (
              <button
                key={v}
                type="button"
                onClick={() => setView(v)}
                className={`rounded-md px-3 py-1 capitalize font-medium ${
                  view === v
                    ? 'bg-[var(--bg-elevated)] text-[var(--text-primary)]'
                    : 'text-[var(--text-muted)]'
                }`}
              >
                {v}
              </button>
            ))}
          </div>
        </div>

        {/* Activity & Status Filters */}
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 pb-4">
          <div className="flex flex-wrap gap-1.5">
            {ALL_CATEGORIES.map((cat) => {
              const active = activeCategories.includes(cat);
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => toggleCategory(cat)}
                  className={`rounded-md border px-2.5 py-1 text-[11px] font-medium transition-opacity ${
                    active
                      ? 'border-[var(--border-strong)] bg-[var(--bg-elevated)] text-[var(--text-primary)]'
                      : 'border-[var(--border-subtle)] text-[var(--text-muted)] opacity-50'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>

          <select
            aria-label="Filter by event status"
            value={statusFilter}
            onChange={(e) =>
              setStatusFilter(e.target.value as 'ALL' | GlobalEventStatus)
            }
            className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1 text-xs text-[var(--text-primary)]"
          >
            <option value="ALL">All Statuses</option>
            <option value="Planned">Planned</option>
            <option value="Completed">Completed</option>
            <option value="Missed">Missed</option>
          </select>
        </div>

        {/* View 1: Month */}
        {view === 'month' && (
          <div>
            <div className="grid grid-cols-7 gap-1.5 text-center text-[11px] font-medium text-[var(--text-muted)]">
              <span>Mon</span>
              <span>Tue</span>
              <span>Wed</span>
              <span>Thu</span>
              <span>Fri</span>
              <span>Sat</span>
              <span>Sun</span>
            </div>
            <div className="mt-2 grid grid-cols-7 gap-1.5">
              {Array.from({ length: leadingEmpty }).map((_, idx) => (
                <div key={`pad-${idx}`} className="min-h-[84px]" />
              ))}
              {Array.from({ length: daysInMonth }, (_, idx) => {
                const dayNum = idx + 1;
                const dStr = new Date(Date.UTC(curYear, monthIndex, dayNum))
                  .toISOString()
                  .slice(0, 10);
                const dayEvents = eventsByDate.get(dStr) ?? [];
                const isToday = dStr === streakCalendar.todayStr;

                return (
                  <div
                    key={dStr}
                    className={`min-h-[84px] rounded-lg border p-1.5 ${
                      isToday
                        ? 'border-[#34D399]/60 bg-[var(--bg-elevated)]/50'
                        : 'border-[var(--border-subtle)] bg-[var(--bg-surface)]'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => {
                        setCursorDate(dStr);
                        setView('day');
                      }}
                      className="text-[11px] font-semibold text-[var(--text-primary)] hover:text-[#34D399]"
                    >
                      {dayNum}
                    </button>
                    <div className="mt-1 space-y-1">
                      {dayEvents.slice(0, 2).map((ev) => (
                        <button
                          key={ev.id}
                          type="button"
                          onClick={() => setSelectedEvent(ev)}
                          className="block w-full truncate rounded bg-[var(--bg-card)] px-1.5 py-0.5 text-left text-[10px] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                        >
                          {ev.title}
                        </button>
                      ))}
                      {dayEvents.length > 2 && (
                        <span className="block px-1 text-[10px] text-[var(--text-muted)]">
                          +{dayEvents.length - 2} more
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* View 2: Week */}
        {view === 'week' && (
          <div className="grid grid-cols-1 gap-3 md:grid-cols-7">
            {weekDates.map((dStr) => {
              const dt = parseDateStrUtc(dStr);
              const label = dt.toLocaleDateString('en-US', {
                weekday: 'short',
                day: 'numeric',
                timeZone: 'UTC',
              });
              const dayEvents = eventsByDate.get(dStr) ?? [];
              return (
                <div
                  key={dStr}
                  className={`rounded-lg border p-3 ${
                    dStr === streakCalendar.todayStr
                      ? 'border-[#34D399]/60 bg-[var(--bg-elevated)]/40'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-surface)]'
                  }`}
                >
                  <p className="text-xs font-semibold text-[var(--text-primary)]">
                    {label}
                  </p>
                  <div className="mt-2.5 space-y-2">
                    {dayEvents.length === 0 ? (
                      <p className="text-[11px] text-[var(--text-muted)]">No events</p>
                    ) : (
                      dayEvents.map((ev) => (
                        <button
                          key={ev.id}
                          type="button"
                          onClick={() => setSelectedEvent(ev)}
                          className="block w-full rounded-md border border-[var(--border-subtle)] bg-[var(--bg-card)] p-2 text-left text-[11px] hover:border-[var(--border-strong)]"
                        >
                          <p className="truncate font-medium text-[var(--text-primary)]">
                            {ev.title}
                          </p>
                          <p className="mt-0.5 text-[10px] text-[var(--text-muted)]">
                            {ev.category} · {ev.status}
                          </p>
                        </button>
                      ))
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* View 3: Day */}
        {view === 'day' && (
          <div className="space-y-2.5">
            {(eventsByDate.get(cursorDate) ?? []).length === 0 ? (
              <p className="py-8 text-center text-xs text-[var(--text-muted)]">
                No activities or reminders scheduled for {cursorDate}.
              </p>
            ) : (
              (eventsByDate.get(cursorDate) ?? []).map((ev) => (
                <button
                  key={ev.id}
                  type="button"
                  onClick={() => setSelectedEvent(ev)}
                  className="flex w-full items-center justify-between gap-3 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-3 text-left hover:border-[var(--border-strong)]"
                >
                  <div>
                    <p className="text-xs font-semibold text-[var(--text-primary)]">
                      {ev.title}
                    </p>
                    <p className="mt-0.5 text-[11px] text-[var(--text-muted)]">
                      {ev.time} · {ev.subtitle}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge tone={CATEGORY_TONE[ev.category]}>{ev.category}</Badge>
                    <Badge
                      tone={
                        ev.status === 'Completed'
                          ? 'emerald'
                          : ev.status === 'Missed'
                          ? 'coral'
                          : 'neutral'
                      }
                    >
                      {ev.status}
                    </Badge>
                  </div>
                </button>
              ))
            )}
          </div>
        )}

        {/* View 4: Agenda */}
        {view === 'agenda' && (
          <div className="max-h-96 divide-y divide-[var(--border-subtle)] overflow-y-auto">
            {filteredEvents.length === 0 ? (
              <p className="py-8 text-center text-xs text-[var(--text-muted)]">
                No matching events found.
              </p>
            ) : (
              filteredEvents.slice(0, 60).map((ev) => (
                <button
                  key={ev.id}
                  type="button"
                  onClick={() => setSelectedEvent(ev)}
                  className="flex w-full items-center justify-between gap-3 px-2 py-2.5 text-left hover:bg-[var(--bg-elevated)]/40"
                >
                  <div>
                    <p className="text-xs font-medium text-[var(--text-primary)]">
                      {ev.title}
                    </p>
                    <p className="text-[11px] text-[var(--text-muted)]">
                      {ev.date} · {ev.time} · {ev.subtitle}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge tone={CATEGORY_TONE[ev.category]}>{ev.category}</Badge>
                    <Badge
                      tone={
                        ev.status === 'Completed'
                          ? 'emerald'
                          : ev.status === 'Missed'
                          ? 'coral'
                          : 'neutral'
                      }
                    >
                      {ev.status}
                    </Badge>
                  </div>
                </button>
              ))
            )}
          </div>
        )}
      </Card>

      {/* Reminders Manager */}
      <Card className="overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] px-4 py-3.5 sm:px-5">
          <div className="flex items-center gap-2">
            <Bell className="h-4 w-4 text-[#34D399]" />
            <h2 className="text-sm font-semibold text-[var(--text-primary)]">
              Reminders ({reminders.length})
            </h2>
          </div>
          <button
            type="button"
            onClick={() => {
              setEditingReminder(null);
              setReminderModalOpen(true);
            }}
            className="text-xs font-medium text-[#34D399] hover:underline"
          >
            + New Reminder
          </button>
        </div>

        {reminders.length === 0 ? (
          <p className="p-6 text-center text-xs text-[var(--text-muted)]">
            No reminders created yet.
          </p>
        ) : (
          <div className="divide-y divide-[var(--border-subtle)]">
            {reminders.map((r) => (
              <div
                key={r.id}
                className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-5"
              >
                <div className="flex min-w-0 flex-1 items-start gap-3">
                  <button
                    type="button"
                    onClick={() => setReminderDone(r.id, !r.completed)}
                    className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded border ${
                      r.completed
                        ? 'border-[#34D399] bg-[#34D399] text-[#0B0D10]'
                        : 'border-[var(--border-strong)]'
                    }`}
                  >
                    {r.completed && <Check className="h-3 w-3" />}
                  </button>
                  <div className="min-w-0">
                    <p
                      className={`text-xs font-medium ${
                        r.completed
                          ? 'text-[var(--text-muted)] line-through'
                          : 'text-[var(--text-primary)]'
                      }`}
                    >
                      {r.title}
                    </p>
                    <p className="mt-0.5 text-[11px] text-[var(--text-muted)]">
                      {r.remind_date || 'Today'} · {r.remind_time || '09:00'} ·{' '}
                      {r.repeat_rule} · {r.category} · {r.priority}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1.5">
                  {!r.completed && (
                    <button
                      type="button"
                      onClick={async () => {
                        await snoozeReminderBy(r.id, 30);
                        toast({ title: 'Snoozed 30 minutes', variant: 'info' });
                      }}
                      className="inline-flex items-center gap-1 rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 py-1 text-[10px] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                      title="Snooze 30 minutes"
                    >
                      <Clock className="h-3 w-3" />
                      +30m
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setEditingReminder(r);
                      setReminderModalOpen(true);
                    }}
                    className="rounded p-1 text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => removeReminder(r.id)}
                    className="rounded p-1 text-[var(--text-muted)] hover:text-[#FB7185]"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>

      {/* Event Details Modal */}
      <Modal
        open={Boolean(selectedEvent)}
        onClose={() => setSelectedEvent(null)}
        title={selectedEvent?.title || 'Event Details'}
        subtitle={
          selectedEvent
            ? `${selectedEvent.date} · ${selectedEvent.time} · ${selectedEvent.category}`
            : ''
        }
        footer={
          selectedEvent && (
            <div className="flex w-full items-center justify-between gap-2">
              <div className="flex gap-2">
                {selectedEvent.sourceKind === 'calendar_event' &&
                  selectedEvent.sourceId && (
                    <>
                      <button
                        type="button"
                        onClick={async () => {
                          await setCalendarEventStatus(
                            selectedEvent.sourceId!,
                            selectedEvent.status === 'Completed'
                              ? 'Planned'
                              : 'Completed'
                          );
                          setSelectedEvent(null);
                        }}
                        className="rounded-lg bg-[#34D399] px-3 py-1.5 text-xs font-semibold text-[#0B0D10]"
                      >
                        {selectedEvent.status === 'Completed'
                          ? 'Mark Planned'
                          : 'Mark Completed'}
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          await removeCalendarEvent(selectedEvent.sourceId!);
                          setSelectedEvent(null);
                        }}
                        className="rounded-lg border border-[var(--border-subtle)] px-3 py-1.5 text-xs text-[#FB7185]"
                      >
                        Delete
                      </button>
                    </>
                  )}
              </div>

              <div className="flex gap-2">
                <Link
                  to={selectedEvent.linkTo}
                  onClick={() => setSelectedEvent(null)}
                  className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-1.5 text-xs font-medium text-[var(--text-primary)]"
                >
                  <span>Open Workspace</span>
                  <ExternalLink className="h-3 w-3" />
                </Link>
              </div>
            </div>
          )
        }
      >
        {selectedEvent && (
          <div className="space-y-3 text-xs">
            <div className="flex gap-2">
              <Badge tone={CATEGORY_TONE[selectedEvent.category]}>
                {selectedEvent.category}
              </Badge>
              <Badge
                tone={
                  selectedEvent.status === 'Completed'
                    ? 'emerald'
                    : selectedEvent.status === 'Missed'
                    ? 'coral'
                    : 'neutral'
                }
              >
                {selectedEvent.status}
              </Badge>
            </div>
            <p className="text-[var(--text-secondary)]">
              {selectedEvent.subtitle}
            </p>
            {selectedEvent.notes && (
              <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] p-3 text-[var(--text-secondary)]">
                {selectedEvent.notes}
              </div>
            )}
          </div>
        )}
      </Modal>

      {/* Add Custom Calendar Event Modal */}
      <Modal
        open={newEventOpen}
        onClose={() => setNewEventOpen(false)}
        title="Add Calendar Event"
        subtitle="Schedule a custom deadline, study block, or workout on your global calendar."
        footer={
          <>
            <button
              type="button"
              onClick={() => setNewEventOpen(false)}
              className="rounded-lg border border-[var(--border-subtle)] px-3 py-1.5 text-xs text-[var(--text-secondary)]"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={async () => {
                const { error } = await addCalendarEvent({
                  title: evTitle,
                  category: evCategory,
                  event_type: evType,
                  event_date: evDate,
                  time: evTime,
                  notes: evNotes,
                });
                if (!error) {
                  setEvTitle('');
                  setEvNotes('');
                  setNewEventOpen(false);
                  toast({ title: 'Calendar event added', variant: 'success' });
                } else {
                  toast({ title: 'Error', description: error, variant: 'warning' });
                }
              }}
              className="inline-flex items-center gap-1 rounded-lg bg-[#60A5FA] px-4 py-1.5 text-xs font-semibold text-[#0B0D10]"
            >
              <CalendarDays className="h-3.5 w-3.5" />
              Save Event
            </button>
          </>
        }
      >
        <div className="space-y-3">
          <input
            type="text"
            value={evTitle}
            onChange={(e) => setEvTitle(e.target.value)}
            placeholder="Event title"
            className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] px-3 py-2 text-xs text-[var(--text-primary)]"
          />
          <div className="grid grid-cols-2 gap-3">
            <select
              value={evCategory}
              onChange={(e) => setEvCategory(e.target.value as PillarCategory)}
              className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] px-2.5 py-2 text-xs text-[var(--text-primary)]"
            >
              <option value="DSA">DSA</option>
              <option value="Fitness">Fitness</option>
              <option value="Projects">Projects</option>
              <option value="Skills">Skills</option>
              <option value="Career">Career</option>
              <option value="General">General</option>
            </select>
            <select
              value={evType}
              onChange={(e) =>
                setEvType(
                  e.target.value as 'Reminder' | 'Deadline' | 'Workout' | 'Learning'
                )
              }
              className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] px-2.5 py-2 text-xs text-[var(--text-primary)]"
            >
              <option value="Reminder">Reminder</option>
              <option value="Deadline">Deadline</option>
              <option value="Workout">Workout</option>
              <option value="Learning">Learning</option>
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <input
              type="date"
              value={evDate}
              onChange={(e) => setEvDate(e.target.value)}
              className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] px-2.5 py-2 text-xs text-[var(--text-primary)]"
            />
            <input
              type="time"
              value={evTime}
              onChange={(e) => setEvTime(e.target.value)}
              className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] px-2.5 py-2 text-xs text-[var(--text-primary)]"
            />
          </div>
          <textarea
            rows={2}
            value={evNotes}
            onChange={(e) => setEvNotes(e.target.value)}
            placeholder="Optional notes..."
            className="w-full resize-none rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] px-3 py-2 text-xs text-[var(--text-primary)]"
          />
        </div>
      </Modal>

      <ReminderModal
        open={reminderModalOpen}
        onClose={() => {
          setReminderModalOpen(false);
          setEditingReminder(null);
        }}
        editingReminder={editingReminder}
        defaultDate={cursorDate}
      />
    </div>
  );
}
