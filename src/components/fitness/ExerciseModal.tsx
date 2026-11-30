import React, { useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { Modal } from '@/components/ui/Modal';
import {
  MUSCLE_GROUPS,
  WorkoutDayRecord,
  WorkoutExerciseInput,
  WorkoutExerciseRecord,
} from '@/types/levelup';
import { DAY_NAMES } from '@/services/fitnessService';
import { useFitness } from '@/context/FitnessContext';
import { useToast } from '@/context/ToastContext';

interface ExerciseModalProps {
  open: boolean;
  onClose: () => void;
  days: WorkoutDayRecord[];
  defaultDayId: string;
  editingExercise?: WorkoutExerciseRecord | null;
}

export function ExerciseModal({
  open,
  onClose,
  days,
  defaultDayId,
  editingExercise = null,
}: ExerciseModalProps) {
  const { addExercise, editExercise } = useFitness();
  const { toast } = useToast();

  const [dayId, setDayId] = useState(defaultDayId);
  const [name, setName] = useState('');
  const [muscleGroup, setMuscleGroup] = useState<string>('Chest');
  const [sets, setSets] = useState(3);
  const [reps, setReps] = useState('10');
  const [weight, setWeight] = useState(0);
  const [weightUnit, setWeightUnit] = useState<'kg' | 'lbs'>('kg');
  const [restSeconds, setRestSeconds] = useState(90);
  const [durationMinutes, setDurationMinutes] = useState('');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!open) return;
    if (editingExercise) {
      setDayId(editingExercise.workout_day_id);
      setName(editingExercise.name);
      setMuscleGroup(editingExercise.muscle_group);
      setSets(editingExercise.sets);
      setReps(editingExercise.reps);
      setWeight(Number(editingExercise.weight));
      setWeightUnit(editingExercise.weight_unit);
      setRestSeconds(editingExercise.rest_seconds);
      setDurationMinutes(
        editingExercise.duration_minutes !== null &&
          editingExercise.duration_minutes !== undefined
          ? String(editingExercise.duration_minutes)
          : ''
      );
      setNotes(editingExercise.notes);
    } else {
      setDayId(defaultDayId);
      setName('');
      setMuscleGroup('Chest');
      setSets(3);
      setReps('8-10');
      setWeight(0);
      setWeightUnit('kg');
      setRestSeconds(90);
      setDurationMinutes('');
      setNotes('');
    }
  }, [open, editingExercise, defaultDayId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      toast({ title: 'Exercise name is required', variant: 'warning' });
      return;
    }

    const input: WorkoutExerciseInput = {
      workout_day_id: dayId,
      name: name.trim(),
      muscle_group: muscleGroup,
      sets: Math.max(1, Math.min(30, Number(sets) || 3)),
      reps: reps.trim() || '10',
      weight: Math.max(0, Number(weight) || 0),
      weight_unit: weightUnit,
      rest_seconds: Math.max(0, Math.min(600, Number(restSeconds) || 0)),
      duration_minutes:
        durationMinutes.trim() === ''
          ? null
          : Math.max(0, Number(durationMinutes) || 0),
      notes: notes.trim(),
    };

    setSubmitting(true);
    const res = editingExercise
      ? await editExercise(editingExercise.id, input)
      : await addExercise(input);
    setSubmitting(false);

    if (res.error) {
      toast({ title: 'Could not save exercise', description: res.error, variant: 'warning' });
      return;
    }

    toast({
      title: editingExercise ? 'Exercise updated' : 'Exercise added',
      description: input.name,
      variant: 'success',
    });
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={editingExercise ? 'Edit Exercise' : 'Add Exercise'}
      subtitle="Assign exercise targets, rest duration, and workout day."
      maxWidthClass="max-w-xl"
      footer={
        <>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-[var(--border-subtle)] px-3 py-1.5 text-xs font-medium text-[var(--text-secondary)]"
          >
            Cancel
          </button>
          <button
            type="submit"
            form="exercise-modal-form"
            disabled={submitting}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#FB7185] px-4 py-1.5 text-xs font-semibold text-[#0B0D10] disabled:opacity-60"
          >
            {submitting && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
            <span>{editingExercise ? 'Save Changes' : 'Add Exercise'}</span>
          </button>
        </>
      }
    >
      <form id="exercise-modal-form" onSubmit={handleSubmit} className="space-y-3.5">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-medium text-[var(--text-secondary)]">
              Exercise Name *
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., Incline Dumbbell Press"
              className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] px-3 py-2 text-xs text-[var(--text-primary)] focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-[var(--text-secondary)]">
              Muscle Group
            </label>
            <select
              value={muscleGroup}
              onChange={(e) => setMuscleGroup(e.target.value)}
              className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] px-3 py-2 text-xs text-[var(--text-primary)] focus:outline-none"
            >
              {MUSCLE_GROUPS.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-[var(--text-secondary)]">
            Workout Day
          </label>
          <select
            value={dayId}
            onChange={(e) => setDayId(e.target.value)}
            className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] px-3 py-2 text-xs text-[var(--text-primary)] focus:outline-none"
          >
            {days.map((d) => (
              <option key={d.id} value={d.id}>
                {DAY_NAMES[d.day_of_week]} — {d.title}
              </option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div>
            <label className="mb-1 block text-xs font-medium text-[var(--text-secondary)]">
              Sets
            </label>
            <input
              type="number"
              min={1}
              max={30}
              value={sets}
              onChange={(e) => setSets(Number(e.target.value))}
              className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] px-3 py-2 text-xs text-[var(--text-primary)] focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-[var(--text-secondary)]">
              Reps
            </label>
            <input
              type="text"
              value={reps}
              onChange={(e) => setReps(e.target.value)}
              placeholder="8-10"
              className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] px-3 py-2 text-xs text-[var(--text-primary)] focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-[var(--text-secondary)]">
              Weight
            </label>
            <input
              type="number"
              min={0}
              step="0.5"
              value={weight}
              onChange={(e) => setWeight(Number(e.target.value))}
              className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] px-3 py-2 text-xs text-[var(--text-primary)] focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-[var(--text-secondary)]">
              Unit
            </label>
            <select
              value={weightUnit}
              onChange={(e) => setWeightUnit(e.target.value as 'kg' | 'lbs')}
              className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] px-3 py-2 text-xs text-[var(--text-primary)] focus:outline-none"
            >
              <option value="kg">kg</option>
              <option value="lbs">lbs</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="mb-1 block text-xs font-medium text-[var(--text-secondary)]">
              Rest Time (seconds)
            </label>
            <input
              type="number"
              min={0}
              max={600}
              value={restSeconds}
              onChange={(e) => setRestSeconds(Number(e.target.value))}
              className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] px-3 py-2 text-xs text-[var(--text-primary)] focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-[var(--text-secondary)]">
              Duration (min, optional)
            </label>
            <input
              type="number"
              min={0}
              value={durationMinutes}
              onChange={(e) => setDurationMinutes(e.target.value)}
              placeholder="Optional"
              className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] px-3 py-2 text-xs text-[var(--text-primary)] focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-[var(--text-secondary)]">
            Notes
          </label>
          <textarea
            rows={2}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Tempo, cues, grip width..."
            className="w-full resize-none rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] px-3 py-2 text-xs text-[var(--text-primary)] focus:outline-none"
          />
        </div>
      </form>
    </Modal>
  );
}
