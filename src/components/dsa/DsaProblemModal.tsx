import React, { useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { Modal } from '@/components/ui/Modal';
import {
  DSA_DIFFICULTIES,
  DSA_PLATFORMS,
  DSA_TOPICS,
  DsaDifficulty,
  DsaPlatform,
  DsaProblemInput,
  DsaProblemRecord,
  DsaTopic,
} from '@/types/levelup';
import { validateDsaProblemInput } from '@/services/dsaService';
import { useDsa } from '@/context/DsaContext';
import { useToast } from '@/context/ToastContext';

interface DsaProblemModalProps {
  open: boolean;
  onClose: () => void;
  editingProblem?: DsaProblemRecord | null;
}

export function DsaProblemModal({
  open,
  onClose,
  editingProblem = null,
}: DsaProblemModalProps) {
  const { analytics, addProblem, editProblem } = useDsa();
  const { toast } = useToast();

  const [title, setTitle] = useState('');
  const [platform, setPlatform] = useState<DsaPlatform>('LeetCode');
  const [problemUrl, setProblemUrl] = useState('');
  const [topic, setTopic] = useState<DsaTopic>('Arrays');
  const [difficulty, setDifficulty] = useState<DsaDifficulty>('Medium');
  const [solvedDate, setSolvedDate] = useState(analytics.todayStr);
  const [timeTaken, setTimeTaken] = useState('');
  const [solutionReference, setSolutionReference] = useState('');
  const [notes, setNotes] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!open) return;
    setFieldErrors({});
    if (editingProblem) {
      setTitle(editingProblem.title);
      setPlatform(editingProblem.platform);
      setProblemUrl(editingProblem.problem_url ?? '');
      setTopic(editingProblem.topic);
      setDifficulty(editingProblem.difficulty);
      setSolvedDate(editingProblem.solved_date);
      setTimeTaken(
        editingProblem.time_spent_minutes !== null &&
          editingProblem.time_spent_minutes !== undefined
          ? String(editingProblem.time_spent_minutes)
          : ''
      );
      setSolutionReference(editingProblem.solution_reference ?? '');
      setNotes(editingProblem.notes ?? '');
    } else {
      setTitle('');
      setPlatform('LeetCode');
      setProblemUrl('');
      setTopic('Arrays');
      setDifficulty('Medium');
      setSolvedDate(analytics.todayStr);
      setTimeTaken('');
      setSolutionReference('');
      setNotes('');
    }
  }, [open, editingProblem, analytics.todayStr]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const parsedMinutes =
      timeTaken.trim() === '' ? null : Number(timeTaken.trim());

    const input: DsaProblemInput = {
      title,
      platform,
      problem_url: problemUrl,
      topic,
      difficulty,
      solved_date: solvedDate,
      time_spent_minutes: Number.isNaN(parsedMinutes) ? -1 : parsedMinutes,
      notes,
      solution_reference: solutionReference,
    };

    const validation = validateDsaProblemInput(input);
    if (!validation.valid) {
      setFieldErrors(validation.errors as Record<string, string>);
      return;
    }

    setFieldErrors({});
    setSubmitting(true);

    const res = editingProblem
      ? await editProblem(editingProblem.id, input)
      : await addProblem(input);

    setSubmitting(false);

    if (res.error) {
      toast({
        title: editingProblem ? 'Update failed' : 'Could not save problem',
        description: res.error,
        variant: 'warning',
      });
      return;
    }

    toast({
      title: editingProblem ? 'Problem updated' : 'DSA problem logged',
      description: `${input.title.trim()} (${input.difficulty})`,
      variant: 'success',
    });
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={editingProblem ? 'Edit DSA Problem' : 'Log DSA Problem'}
      subtitle="Persist solved problems, patterns, timing, and solution notes to Supabase."
      maxWidthClass="max-w-2xl"
      footer={
        <>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-[var(--border-subtle)] px-3 py-1.5 text-xs font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)]"
          >
            Cancel
          </button>
          <button
            type="submit"
            form="dsa-problem-form"
            disabled={submitting}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#60A5FA] px-4 py-1.5 text-xs font-semibold text-[#0B0D10] transition-opacity hover:opacity-90 disabled:opacity-60"
          >
            {submitting && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
            <span>{editingProblem ? 'Save Changes' : 'Save Problem'}</span>
          </button>
        </>
      }
    >
      <form
        id="dsa-problem-form"
        onSubmit={handleSubmit}
        className="max-h-[70vh] space-y-4 overflow-y-auto pr-1"
      >
        {/* Problem Name & Platform */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="sm:col-span-2">
            <label className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]">
              Problem Name *
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Course Schedule II"
              className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] px-3 py-2 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--border-strong)] focus:outline-none"
            />
            {fieldErrors.title && (
              <p className="mt-1 text-[11px] text-[#FB7185]">{fieldErrors.title}</p>
            )}
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]">
              Platform *
            </label>
            <select
              value={platform}
              onChange={(e) => setPlatform(e.target.value as DsaPlatform)}
              className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] px-3 py-2 text-xs text-[var(--text-primary)] focus:border-[var(--border-strong)] focus:outline-none"
            >
              {DSA_PLATFORMS.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Topic, Difficulty, Date, Time */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-4">
          <div className="sm:col-span-2">
            <label className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]">
              Topic *
            </label>
            <select
              value={topic}
              onChange={(e) => setTopic(e.target.value as DsaTopic)}
              className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] px-3 py-2 text-xs text-[var(--text-primary)] focus:border-[var(--border-strong)] focus:outline-none"
            >
              {DSA_TOPICS.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]">
              Difficulty *
            </label>
            <select
              value={difficulty}
              onChange={(e) => setDifficulty(e.target.value as DsaDifficulty)}
              className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] px-3 py-2 text-xs text-[var(--text-primary)] focus:border-[var(--border-strong)] focus:outline-none"
            >
              {DSA_DIFFICULTIES.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]">
              Time (min)
            </label>
            <input
              type="number"
              min={0}
              max={1440}
              value={timeTaken}
              onChange={(e) => setTimeTaken(e.target.value)}
              placeholder="Optional"
              className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] px-3 py-2 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--border-strong)] focus:outline-none"
            />
            {fieldErrors.time_spent_minutes && (
              <p className="mt-1 text-[11px] text-[#FB7185]">
                {fieldErrors.time_spent_minutes}
              </p>
            )}
          </div>
        </div>

        {/* Date Solved & URL */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]">
              Date Solved *
            </label>
            <input
              type="date"
              value={solvedDate}
              onChange={(e) => setSolvedDate(e.target.value)}
              className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] px-3 py-2 text-xs text-[var(--text-primary)] focus:border-[var(--border-strong)] focus:outline-none"
            />
            {fieldErrors.solved_date && (
              <p className="mt-1 text-[11px] text-[#FB7185]">
                {fieldErrors.solved_date}
              </p>
            )}
          </div>

          <div className="sm:col-span-2">
            <label className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]">
              Problem URL
            </label>
            <input
              type="url"
              value={problemUrl}
              onChange={(e) => setProblemUrl(e.target.value)}
              placeholder="https://leetcode.com/problems/..."
              className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] px-3 py-2 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--border-strong)] focus:outline-none"
            />
            {fieldErrors.problem_url && (
              <p className="mt-1 text-[11px] text-[#FB7185]">
                {fieldErrors.problem_url}
              </p>
            )}
          </div>
        </div>

        {/* Solution Reference */}
        <div>
          <label className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]">
            Solution Reference
          </label>
          <input
            type="text"
            value={solutionReference}
            onChange={(e) => setSolutionReference(e.target.value)}
            placeholder="GitHub link, submission URL, or complexity note (e.g., Kahn's BFS O(V+E))"
            className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] px-3 py-2 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--border-strong)] focus:outline-none"
          />
        </div>

        {/* Notes */}
        <div>
          <label className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]">
            Notes & Key Insights
          </label>
          <textarea
            rows={3}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Edge cases, pattern recognition cues, mistakes to avoid..."
            className="w-full resize-none rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] px-3 py-2 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--border-strong)] focus:outline-none"
          />
        </div>
      </form>
    </Modal>
  );
}
