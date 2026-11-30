import { useEffect, useState } from 'react';
import {
  ArrowRight,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Dumbbell,
  History,
  Loader2,
  X,
} from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { RestTimer } from '@/components/fitness/RestTimer';
import { useFitness } from '@/context/FitnessContext';
import { useToast } from '@/context/ToastContext';
import { WorkoutDayRecord, WorkoutExerciseRecord } from '@/types/levelup';

interface WorkoutModeOverlayProps {
  open: boolean;
  onClose: () => void;
  workoutDay: WorkoutDayRecord;
  exercises: WorkoutExerciseRecord[];
}

interface SessionEntryState {
  exercise_id: string | null;
  exercise_name: string;
  muscle_group: string;
  sets_completed: number;
  reps: string;
  weight: number;
  weight_unit: 'kg' | 'lbs';
  rest_seconds: number;
  duration_minutes: number | null;
  completed: boolean;
  notes: string;
}

function formatStopwatch(totalSec: number): string {
  const m = Math.floor(totalSec / 60);
  const s = totalSec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function WorkoutModeOverlay({
  open,
  onClose,
  workoutDay,
  exercises,
}: WorkoutModeOverlayProps) {
  const { analytics, logSession } = useFitness();
  const { toast } = useToast();

  const [entries, setEntries] = useState<SessionEntryState[]>([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [sessionNotes, setSessionNotes] = useState('');
  const [saving, setSaving] = useState(false);
  const [timerResetSignal, setTimerResetSignal] = useState(0);

  useEffect(() => {
    if (!open) return;
    setEntries(
      exercises.map((ex) => ({
        exercise_id: ex.id,
        exercise_name: ex.name,
        muscle_group: ex.muscle_group,
        sets_completed: ex.sets,
        reps: ex.reps,
        weight: Number(ex.weight),
        weight_unit: ex.weight_unit,
        rest_seconds: ex.rest_seconds,
        duration_minutes: ex.duration_minutes,
        completed: false,
        notes: ex.notes,
      }))
    );
    setCurrentIdx(0);
    setElapsedSeconds(0);
    setSessionNotes('');
    setTimerResetSignal((n) => n + 1);
  }, [open, exercises]);

  useEffect(() => {
    if (!open) return;
    const id = window.setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(id);
  }, [open]);

  if (!open) return null;

  const current = entries[currentIdx];
  const next = entries[currentIdx + 1] ?? null;
  const completedCount = entries.filter((e) => e.completed).length;
  const progressPct =
    entries.length > 0 ? Math.round((completedCount / entries.length) * 100) : 0;

  const prevLog = current
    ? analytics.previousPerformanceByName[current.exercise_name]
    : undefined;

  const updateCurrent = (patch: Partial<SessionEntryState>) => {
    setEntries((prev) =>
      prev.map((item, idx) => (idx === currentIdx ? { ...item, ...patch } : item))
    );
  };

  const handleToggleComplete = () => {
    if (!current) return;
    const nextCompleted = !current.completed;
    updateCurrent({ completed: nextCompleted });
    if (nextCompleted && currentIdx < entries.length - 1) {
      setTimerResetSignal((n) => n + 1);
    }
  };

  const handleFinishSession = async () => {
    setSaving(true);
    const durationMins = Math.max(1, Math.round(elapsedSeconds / 60));
    const { error } = await logSession({
      workout_day_id: workoutDay.id,
      session_date: analytics.todayStr,
      workout_name: workoutDay.title,
      duration_minutes: durationMins,
      notes: sessionNotes,
      exerciseEntries: entries.map((e) => ({
        exercise_id: e.exercise_id,
        exercise_name: e.exercise_name,
        muscle_group: e.muscle_group,
        sets_completed: e.sets_completed,
        reps: e.reps,
        weight: e.weight,
        weight_unit: e.weight_unit,
        duration_minutes: e.duration_minutes,
        completed: e.completed,
        notes: e.notes,
      })),
    });
    setSaving(false);

    if (error) {
      toast({
        title: 'Could not save workout',
        description: error,
        variant: 'warning',
      });
      return;
    }

    toast({
      title: `${workoutDay.title} completed`,
      description: `${completedCount}/${entries.length} exercises logged (${durationMins}m).`,
      variant: 'success',
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col bg-[var(--bg-app)] text-[var(--text-primary)]"
      role="dialog"
      aria-modal="true"
      aria-label="Focused Workout Mode"
    >
      {/* Top Bar */}
      <header className="flex items-center justify-between border-b border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-3 sm:px-6">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] p-1.5 text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            aria-label="Exit workout mode"
          >
            <X className="h-4 w-4" />
          </button>
          <div>
            <div className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-[#FB7185]" />
              <h1 className="text-sm font-semibold text-[var(--text-primary)]">
                {workoutDay.title}
              </h1>
            </div>
            <p className="text-[11px] text-[var(--text-muted)]">
              {completedCount} of {entries.length} exercises completed ({progressPct}%)
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="hidden items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] px-2.5 py-1.5 font-mono text-xs text-[var(--text-primary)] sm:flex">
            <Clock className="h-3.5 w-3.5 text-[#FB7185]" />
            <span>{formatStopwatch(elapsedSeconds)}</span>
          </div>

          <button
            type="button"
            disabled={saving}
            onClick={handleFinishSession}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#34D399] px-3.5 py-2 text-xs font-semibold text-[#0B0D10] transition-opacity hover:opacity-90 disabled:opacity-60"
          >
            {saving ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <CheckCircle2 className="h-3.5 w-3.5" />
            )}
            <span>Finish Workout</span>
          </button>
        </div>
      </header>

      {/* Progress Bar */}
      <div className="h-1 w-full bg-[var(--bg-elevated)]">
        <div
          className="h-full bg-[#34D399] transition-all duration-300"
          style={{ width: `${progressPct}%` }}
        />
      </div>

      {/* Main Content */}
      <div className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-5 overflow-y-auto px-4 py-5 sm:px-6 lg:grid lg:grid-cols-3">
        {/* Left/Center: Current Exercise + Queue */}
        <div className="space-y-4 lg:col-span-2">
          {!current ? (
            <Card className="p-6 text-center">
              <Dumbbell className="mx-auto h-6 w-6 text-[var(--text-muted)]" />
              <p className="mt-2 text-sm font-medium text-[var(--text-primary)]">
                No exercises scheduled for {workoutDay.title}
              </p>
              <p className="mt-1 text-xs text-[var(--text-secondary)]">
                Add exercises to this day in the Weekly Split editor before starting Workout Mode.
              </p>
            </Card>
          ) : (
            <Card className="p-5 sm:p-6">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2">
                    <Badge tone="coral">{current.muscle_group}</Badge>
                    <span className="text-xs text-[var(--text-muted)]">
                      Exercise {currentIdx + 1} of {entries.length}
                    </span>
                  </div>
                  <h2 className="mt-2 text-xl font-semibold tracking-tight text-[var(--text-primary)]">
                    {current.exercise_name}
                  </h2>
                </div>

                <button
                  type="button"
                  onClick={handleToggleComplete}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors ${
                    current.completed
                      ? 'bg-[#34D399] text-[#0B0D10]'
                      : 'border border-[var(--border-strong)] bg-[var(--bg-elevated)] text-[var(--text-primary)] hover:border-[#34D399]'
                  }`}
                >
                  <Check className="h-3.5 w-3.5" />
                  <span>{current.completed ? 'Completed' : 'Mark Complete'}</span>
                </button>
              </div>

              {/* Previous Performance */}
              <div className="mt-4 flex items-center gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-xs">
                <History className="h-3.5 w-3.5 shrink-0 text-[#60A5FA]" />
                {prevLog ? (
                  <span className="text-[var(--text-secondary)]">
                    Previous performance:{' '}
                    <strong className="text-[var(--text-primary)]">
                      {prevLog.sets_completed} × {prevLog.reps} @ {prevLog.weight}{' '}
                      {prevLog.weight_unit}
                    </strong>{' '}
                    ({prevLog.logged_date})
                  </span>
                ) : (
                  <span className="text-[var(--text-muted)]">
                    No previous logged performance for this exercise yet.
                  </span>
                )}
              </div>

              {/* Editable Session Performance */}
              <div className="mt-5 grid grid-cols-3 gap-3">
                <div>
                  <label className="mb-1.5 block text-[11px] font-medium text-[var(--text-muted)]">
                    Sets
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={30}
                    value={current.sets_completed}
                    onChange={(e) =>
                      updateCurrent({
                        sets_completed: Math.max(1, Number(e.target.value) || 1),
                      })
                    }
                    className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-sm font-semibold text-[var(--text-primary)] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-[11px] font-medium text-[var(--text-muted)]">
                    Reps
                  </label>
                  <input
                    type="text"
                    value={current.reps}
                    onChange={(e) => updateCurrent({ reps: e.target.value })}
                    className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-sm font-semibold text-[var(--text-primary)] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-[11px] font-medium text-[var(--text-muted)]">
                    Weight ({current.weight_unit})
                  </label>
                  <input
                    type="number"
                    min={0}
                    step="0.5"
                    value={current.weight}
                    onChange={(e) =>
                      updateCurrent({
                        weight: Math.max(0, Number(e.target.value) || 0),
                      })
                    }
                    className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-sm font-semibold text-[var(--text-primary)] focus:outline-none"
                  />
                </div>
              </div>

              <div className="mt-4">
                <label className="mb-1.5 block text-[11px] font-medium text-[var(--text-muted)]">
                  Exercise Notes
                </label>
                <input
                  type="text"
                  value={current.notes}
                  onChange={(e) => updateCurrent({ notes: e.target.value })}
                  placeholder="RPE, cue, or adjustment..."
                  className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none"
                />
              </div>

              {/* Prev / Next Navigation */}
              <div className="mt-6 flex items-center justify-between border-t border-[var(--border-subtle)] pt-4">
                <button
                  type="button"
                  disabled={currentIdx === 0}
                  onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
                  className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-subtle)] px-3 py-1.5 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] disabled:opacity-40"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                  <span>Previous</span>
                </button>

                <button
                  type="button"
                  disabled={currentIdx >= entries.length - 1}
                  onClick={() =>
                    setCurrentIdx((i) => Math.min(entries.length - 1, i + 1))
                  }
                  className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-1.5 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--border-strong)] disabled:opacity-40"
                >
                  <span>Next Exercise</span>
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </Card>
          )}

          {/* Next Exercise Preview + Exercise Queue */}
          {next && (
            <Card className="flex items-center justify-between p-4">
              <div>
                <p className="text-[11px] font-medium text-[var(--text-muted)] uppercase">
                  Up Next
                </p>
                <p className="mt-0.5 text-xs font-semibold text-[var(--text-primary)]">
                  {next.exercise_name} · {next.sets_completed} × {next.reps} (
                  {next.weight} {next.weight_unit})
                </p>
              </div>
              <button
                type="button"
                onClick={() => setCurrentIdx((i) => i + 1)}
                className="inline-flex items-center gap-1 text-xs font-medium text-[#FB7185] hover:underline"
              >
                <span>Jump</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </Card>
          )}

          {/* Exercise Queue List */}
          {entries.length > 0 && (
            <Card className="p-4">
              <p className="mb-2.5 text-xs font-semibold text-[var(--text-primary)]">
                Session Queue
              </p>
              <div className="space-y-1.5">
                {entries.map((item, idx) => (
                  <button
                    key={`${item.exercise_name}-${idx}`}
                    type="button"
                    onClick={() => setCurrentIdx(idx)}
                    className={`flex w-full items-center justify-between rounded-lg border px-3 py-2 text-left text-xs transition-colors ${
                      idx === currentIdx
                        ? 'border-[#FB7185]/50 bg-[var(--bg-elevated)]'
                        : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:bg-[var(--bg-elevated)]/50'
                    }`}
                  >
                    <span className="flex items-center gap-2 font-medium text-[var(--text-primary)]">
                      <span
                        className={`flex h-4 w-4 items-center justify-center rounded-full border ${
                          item.completed
                            ? 'border-[#34D399] bg-[#34D399] text-[#0B0D10]'
                            : 'border-[var(--border-strong)]'
                        }`}
                      >
                        {item.completed && <Check className="h-2.5 w-2.5" />}
                      </span>
                      <span className={item.completed ? 'line-through opacity-70' : ''}>
                        {item.exercise_name}
                      </span>
                    </span>
                    <span className="text-[11px] text-[var(--text-muted)]">
                      {item.sets_completed}×{item.reps} · {item.weight}
                      {item.weight_unit}
                    </span>
                  </button>
                ))}
              </div>
            </Card>
          )}
        </div>

        {/* Right Column: Rest Timer + Session Notes */}
        <div className="space-y-4">
          <RestTimer
            initialSeconds={current?.rest_seconds || 90}
            resetSignal={timerResetSignal}
          />

          <Card className="p-4">
            <label className="mb-1.5 block text-xs font-semibold text-[var(--text-primary)]">
              Session Summary Notes
            </label>
            <textarea
              rows={3}
              value={sessionNotes}
              onChange={(e) => setSessionNotes(e.target.value)}
              placeholder="Energy level, PR highlights, or adjustments for next week..."
              className="w-full resize-none rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none"
            />
          </Card>
        </div>
      </div>
    </div>
  );
}
