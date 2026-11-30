import { useEffect, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Check,
  Dumbbell,
  Loader2,
  Pencil,
  Play,
  Plus,
  Trash2,
} from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { EmptyState } from '@/components/ui/EmptyState';
import { Modal } from '@/components/ui/Modal';
import { DAY_NAMES } from '@/services/fitnessService';
import { useFitness } from '@/context/FitnessContext';
import { useToast } from '@/context/ToastContext';
import { WorkoutDayRecord, WorkoutExerciseRecord } from '@/types/levelup';

interface WeeklySplitSectionProps {
  onStartWorkout: (day: WorkoutDayRecord, dayExercises: WorkoutExerciseRecord[]) => void;
  onAddExercise: (dayId: string) => void;
  onEditExercise: (exercise: WorkoutExerciseRecord) => void;
}

export function WeeklySplitSection({
  onStartWorkout,
  onAddExercise,
  onEditExercise,
}: WeeklySplitSectionProps) {
  const {
    splits,
    exercises,
    analytics,
    addSplit,
    switchSplit,
    editDay,
    removeExercise,
    moveExerciseOrder,
  } = useFitness();
  const { toast } = useToast();

  const [selectedDow, setSelectedDow] = useState<number>(analytics.todayIsoDow);
  const [editingDayInfo, setEditingDayInfo] = useState(false);
  const [dayTitle, setDayTitle] = useState('');
  const [dayMuscles, setDayMuscles] = useState('');
  const [dayIsRest, setDayIsRest] = useState(false);
  const [savingDay, setSavingDay] = useState(false);

  const [newSplitOpen, setNewSplitOpen] = useState(false);
  const [newSplitName, setNewSplitName] = useState('');
  const [newSplitTemplate, setNewSplitTemplate] = useState<'default' | 'blank'>('default');
  const [creatingSplit, setCreatingSplit] = useState(false);

  const activeDays = analytics.activeDays;
  const selectedDay =
    activeDays.find((d) => d.day_of_week === selectedDow) ?? activeDays[0] ?? null;

  useEffect(() => {
    if (!selectedDay) return;
    setDayTitle(selectedDay.title);
    setDayMuscles(selectedDay.focus_muscles);
    setDayIsRest(selectedDay.is_rest_day);
    setEditingDayInfo(false);
  }, [selectedDay]);

  const dayExercises = selectedDay
    ? exercises
        .filter((e) => e.workout_day_id === selectedDay.id)
        .sort((a, b) => a.sort_order - b.sort_order)
    : [];

  const handleSaveDay = async () => {
    if (!selectedDay) return;
    setSavingDay(true);
    const { error } = await editDay(selectedDay.id, {
      title: dayTitle,
      focus_muscles: dayMuscles,
      is_rest_day: dayIsRest,
    });
    setSavingDay(false);
    if (error) {
      toast({ title: 'Could not update day', description: error, variant: 'warning' });
      return;
    }
    setEditingDayInfo(false);
    toast({ title: `${DAY_NAMES[selectedDay.day_of_week]} updated`, variant: 'success' });
  };

  const handleCreateSplit = async () => {
    if (!newSplitName.trim()) {
      toast({ title: 'Enter a split name', variant: 'warning' });
      return;
    }
    setCreatingSplit(true);
    const { error } = await addSplit(newSplitName.trim(), newSplitTemplate);
    setCreatingSplit(false);
    if (error) {
      toast({ title: 'Could not create split', description: error, variant: 'warning' });
      return;
    }
    setNewSplitName('');
    setNewSplitOpen(false);
    toast({ title: 'Custom workout split created', variant: 'success' });
  };

  return (
    <div className="space-y-4">
      {/* Split Selector & Create Custom Split */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-medium text-[var(--text-muted)]">
            Active Split:
          </span>
          <select
            aria-label="Select workout split"
            value={analytics.activeSplit?.id ?? ''}
            onChange={(e) => switchSplit(e.target.value)}
            className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] px-3 py-1.5 text-xs font-medium text-[var(--text-primary)] focus:outline-none"
          >
            {splits.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
        </div>

        <button
          type="button"
          onClick={() => setNewSplitOpen(true)}
          className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-1.5 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--border-strong)]"
        >
          <Plus className="h-3.5 w-3.5 text-[#FB7185]" />
          Create Custom Split
        </button>
      </div>

      {/* 7-Day Selector Tabs */}
      <div className="grid grid-cols-7 gap-1.5">
        {activeDays.map((day) => {
          const isSelected = selectedDay?.id === day.id;
          const isToday = day.day_of_week === analytics.todayIsoDow;
          const exCount = exercises.filter((e) => e.workout_day_id === day.id).length;

          return (
            <button
              key={day.id}
              type="button"
              onClick={() => setSelectedDow(day.day_of_week)}
              className={`flex flex-col items-start rounded-lg border p-2.5 text-left transition-colors ${
                isSelected
                  ? 'border-[#FB7185]/60 bg-[var(--bg-elevated)]'
                  : 'border-[var(--border-subtle)] bg-[var(--bg-card)] hover:border-[var(--border-strong)]'
              }`}
            >
              <div className="flex w-full items-center justify-between gap-1">
                <span className="text-[11px] font-semibold text-[var(--text-primary)]">
                  {DAY_NAMES[day.day_of_week].slice(0, 3)}
                </span>
                {isToday && (
                  <span className="h-1.5 w-1.5 rounded-full bg-[#34D399]" title="Today" />
                )}
              </div>
              <span className="mt-1 hidden w-full truncate text-[11px] text-[var(--text-secondary)] sm:block">
                {day.title}
              </span>
              <span className="mt-0.5 hidden text-[10px] text-[var(--text-muted)] md:block">
                {day.is_rest_day ? 'Rest day' : `${exCount} ex`}
              </span>
            </button>
          );
        })}
      </div>

      {/* Selected Day Detail & Exercises */}
      {selectedDay && (
        <Card className="overflow-hidden">
          <div className="flex flex-col gap-3 border-b border-[var(--border-subtle)] p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
            {editingDayInfo ? (
              <div className="grid w-full grid-cols-1 gap-2.5 sm:grid-cols-4">
                <input
                  type="text"
                  value={dayTitle}
                  onChange={(e) => setDayTitle(e.target.value)}
                  placeholder="Day title"
                  className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs text-[var(--text-primary)] focus:outline-none"
                />
                <input
                  type="text"
                  value={dayMuscles}
                  onChange={(e) => setDayMuscles(e.target.value)}
                  placeholder="Focus muscles"
                  className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs text-[var(--text-primary)] focus:outline-none sm:col-span-2"
                />
                <div className="flex items-center justify-between gap-2">
                  <label className="flex items-center gap-1.5 text-xs text-[var(--text-secondary)]">
                    <input
                      type="checkbox"
                      checked={dayIsRest}
                      onChange={(e) => setDayIsRest(e.target.checked)}
                      className="accent-[#FB7185]"
                    />
                    Rest
                  </label>
                  <button
                    type="button"
                    disabled={savingDay}
                    onClick={handleSaveDay}
                    className="inline-flex items-center gap-1 rounded-lg bg-[#34D399] px-3 py-1.5 text-xs font-semibold text-[#0B0D10]"
                  >
                    {savingDay ? (
                      <Loader2 className="h-3 w-3 animate-spin" />
                    ) : (
                      <Check className="h-3 w-3" />
                    )}
                    Save
                  </button>
                </div>
              </div>
            ) : (
              <>
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-sm font-semibold text-[var(--text-primary)]">
                      {DAY_NAMES[selectedDay.day_of_week]}: {selectedDay.title}
                    </h2>
                    {selectedDay.is_rest_day && <Badge tone="neutral">Rest Day</Badge>}
                    {selectedDay.day_of_week === analytics.todayIsoDow && (
                      <Badge tone="emerald">Today</Badge>
                    )}
                  </div>
                  <p className="mt-0.5 text-xs text-[var(--text-muted)]">
                    {selectedDay.focus_muscles || 'No muscle focus specified'}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setEditingDayInfo(true)}
                    className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1.5 text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                  >
                    <Pencil className="h-3 w-3" />
                    Edit Day
                  </button>
                  {!selectedDay.is_rest_day && (
                    <>
                      <button
                        type="button"
                        onClick={() => onAddExercise(selectedDay.id)}
                        className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2.5 py-1.5 text-xs font-medium text-[var(--text-primary)]"
                      >
                        <Plus className="h-3.5 w-3.5" />
                        Add Exercise
                      </button>
                      <button
                        type="button"
                        onClick={() => onStartWorkout(selectedDay, dayExercises)}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-[#FB7185] px-3 py-1.5 text-xs font-semibold text-[#0B0D10] hover:opacity-90"
                      >
                        <Play className="h-3.5 w-3.5" />
                        Start Workout
                      </button>
                    </>
                  )}
                </div>
              </>
            )}
          </div>

          {selectedDay.is_rest_day ? (
            <div className="p-6">
              <EmptyState
                compact
                icon={Dumbbell}
                title="Recovery & Rest Day"
                description="Planned rest days protect recovery and are never counted as missed workouts on your calendar."
                actionLabel="Convert to training day"
                onAction={() => setEditingDayInfo(true)}
              />
            </div>
          ) : dayExercises.length === 0 ? (
            <div className="p-6">
              <EmptyState
                compact
                icon={Dumbbell}
                title={`No exercises in ${selectedDay.title}`}
                description="Add exercises with sets, reps, weight, and rest time to build this workout day."
                actionLabel="Add Exercise"
                onAction={() => onAddExercise(selectedDay.id)}
              />
            </div>
          ) : (
            <div className="divide-y divide-[var(--border-subtle)]">
              {dayExercises.map((ex, idx) => (
                <div
                  key={ex.id}
                  className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-5"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-semibold text-[var(--text-primary)]">
                        {ex.name}
                      </span>
                      <Badge tone="coral">{ex.muscle_group}</Badge>
                    </div>
                    <p className="mt-1 text-[11px] text-[var(--text-muted)]">
                      {ex.sets} sets × {ex.reps}
                      {Number(ex.weight) > 0
                        ? ` · ${ex.weight} ${ex.weight_unit}`
                        : ''}
                      {ex.rest_seconds > 0 ? ` · ${ex.rest_seconds}s rest` : ''}
                      {ex.duration_minutes ? ` · ${ex.duration_minutes}m` : ''}
                      {ex.notes ? ` · ${ex.notes}` : ''}
                    </p>
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => moveExerciseOrder(selectedDay.id, ex.id, 'up')}
                      className="rounded p-1.5 text-[var(--text-muted)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)] disabled:opacity-30"
                      title="Move up"
                    >
                      <ArrowUp className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === dayExercises.length - 1}
                      onClick={() => moveExerciseOrder(selectedDay.id, ex.id, 'down')}
                      className="rounded p-1.5 text-[var(--text-muted)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)] disabled:opacity-30"
                      title="Move down"
                    >
                      <ArrowDown className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onEditExercise(ex)}
                      className="rounded p-1.5 text-[var(--text-muted)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)]"
                      title="Edit exercise"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        const { error } = await removeExercise(ex.id);
                        if (error) {
                          toast({ title: 'Delete failed', description: error, variant: 'warning' });
                        } else {
                          toast({ title: 'Exercise removed', description: ex.name, variant: 'info' });
                        }
                      }}
                      className="rounded p-1.5 text-[var(--text-muted)] hover:bg-[#FB7185]/10 hover:text-[#FB7185]"
                      title="Delete exercise"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>
      )}

      {/* Create Custom Split Modal */}
      <Modal
        open={newSplitOpen}
        onClose={() => setNewSplitOpen(false)}
        title="Create Custom Workout Split"
        subtitle="Start from a blank 7-day schedule or copy the default performance template."
        footer={
          <>
            <button
              type="button"
              onClick={() => setNewSplitOpen(false)}
              className="rounded-lg border border-[var(--border-subtle)] px-3 py-1.5 text-xs font-medium text-[var(--text-secondary)]"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={creatingSplit}
              onClick={handleCreateSplit}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#FB7185] px-4 py-1.5 text-xs font-semibold text-[#0B0D10] disabled:opacity-60"
            >
              {creatingSplit && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              Create Split
            </button>
          </>
        }
      >
        <div className="space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]">
              Split Name
            </label>
            <input
              type="text"
              value={newSplitName}
              onChange={(e) => setNewSplitName(e.target.value)}
              placeholder="e.g., 5-Day Hypertrophy Block"
              className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] px-3 py-2 text-xs text-[var(--text-primary)] focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => setNewSplitTemplate('default')}
              className={`rounded-lg border p-3 text-left text-xs ${
                newSplitTemplate === 'default'
                  ? 'border-[#FB7185] bg-[var(--bg-elevated)]'
                  : 'border-[var(--border-subtle)] bg-[var(--bg-surface)]'
              }`}
            >
              <p className="font-semibold text-[var(--text-primary)]">Default Split</p>
              <p className="mt-0.5 text-[11px] text-[var(--text-muted)]">
                Push / Pull / Legs / Upper / Lower / Cardio & Rest
              </p>
            </button>
            <button
              type="button"
              onClick={() => setNewSplitTemplate('blank')}
              className={`rounded-lg border p-3 text-left text-xs ${
                newSplitTemplate === 'blank'
                  ? 'border-[#FB7185] bg-[var(--bg-elevated)]'
                  : 'border-[var(--border-subtle)] bg-[var(--bg-surface)]'
              }`}
            >
              <p className="font-semibold text-[var(--text-primary)]">Blank 7-Day</p>
              <p className="mt-0.5 text-[11px] text-[var(--text-muted)]">
                Clean Monday–Sunday slate to customize from scratch
              </p>
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
