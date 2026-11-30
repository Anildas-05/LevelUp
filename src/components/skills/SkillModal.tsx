import React, { useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { Modal } from '@/components/ui/Modal';
import {
  SKILL_CATEGORIES,
  SKILL_LEVELS,
  SkillInput,
  SkillLevel,
  SkillRecord,
  SkillStatus,
} from '@/types/levelup';
import { useSkills } from '@/context/SkillsContext';
import { useToast } from '@/context/ToastContext';

interface SkillModalProps {
  open: boolean;
  onClose: () => void;
  editingSkill?: SkillRecord | null;
}

export function SkillModal({
  open,
  onClose,
  editingSkill = null,
}: SkillModalProps) {
  const { addSkill, editSkill } = useSkills();
  const { toast } = useToast();

  const [name, setName] = useState('');
  const [categorySelect, setCategorySelect] = useState<string>('MERN Stack');
  const [customCategory, setCustomCategory] = useState('');
  const [currentLevel, setCurrentLevel] = useState<SkillLevel>('Beginner');
  const [targetLevel, setTargetLevel] = useState<SkillLevel>('Advanced');
  const [progress, setProgress] = useState(0);
  const [learningHours, setLearningHours] = useState(0);
  const [weeklyTargetHours, setWeeklyTargetHours] = useState(5);
  const [status, setStatus] = useState<SkillStatus>('In Progress');
  const [startDate, setStartDate] = useState('');
  const [targetDate, setTargetDate] = useState('');
  const [notes, setNotes] = useState('');
  const [seedMernRoadmap, setSeedMernRoadmap] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!open) return;
    if (editingSkill) {
      setName(editingSkill.name);
      const isKnown = SKILL_CATEGORIES.includes(
        editingSkill.category as (typeof SKILL_CATEGORIES)[number]
      );
      setCategorySelect(isKnown ? editingSkill.category : 'Custom');
      setCustomCategory(isKnown ? '' : editingSkill.category);
      setCurrentLevel(editingSkill.current_level);
      setTargetLevel(editingSkill.target_level);
      setProgress(editingSkill.progress);
      setLearningHours(Number(editingSkill.learning_hours));
      setWeeklyTargetHours(Number(editingSkill.weekly_target_hours));
      setStatus(editingSkill.status);
      setStartDate(editingSkill.start_date || '');
      setTargetDate(editingSkill.target_date || '');
      setNotes(editingSkill.notes || '');
      setSeedMernRoadmap(false);
    } else {
      setName('');
      setCategorySelect('MERN Stack');
      setCustomCategory('');
      setCurrentLevel('Beginner');
      setTargetLevel('Advanced');
      setProgress(0);
      setLearningHours(0);
      setWeeklyTargetHours(6);
      setStatus('In Progress');
      setStartDate('');
      setTargetDate('');
      setNotes('');
      setSeedMernRoadmap(true);
    }
  }, [open, editingSkill]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      toast({ title: 'Skill name is required', variant: 'warning' });
      return;
    }

    const finalCategory =
      categorySelect === 'Custom'
        ? customCategory.trim() || 'Custom'
        : categorySelect;

    const input: SkillInput = {
      name: name.trim(),
      category: finalCategory,
      current_level: currentLevel,
      target_level: targetLevel,
      progress: status === 'Completed' ? 100 : progress,
      learning_hours: learningHours,
      weekly_target_hours: weeklyTargetHours,
      status,
      start_date: startDate || null,
      target_date: targetDate || null,
      notes: notes.trim(),
      seedMernRoadmap: !editingSkill && categorySelect === 'MERN Stack' && seedMernRoadmap,
    };

    setSubmitting(true);
    const res = editingSkill
      ? await editSkill(editingSkill.id, input)
      : await addSkill(input);
    setSubmitting(false);

    if (res.error) {
      toast({ title: 'Could not save skill', description: res.error, variant: 'warning' });
      return;
    }

    toast({
      title: editingSkill ? 'Skill updated' : 'Skill created',
      description: input.name,
      variant: 'success',
    });
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={editingSkill ? 'Edit Skill' : 'Create Skill & Roadmap'}
      subtitle="Define skill levels, weekly targets, deadlines, and build your learning roadmap."
      maxWidthClass="max-w-2xl"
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
            form="skill-modal-form"
            disabled={submitting}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#A78BFA] px-4 py-1.5 text-xs font-semibold text-[#0B0D10] disabled:opacity-60"
          >
            {submitting && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
            <span>{editingSkill ? 'Save Changes' : 'Create Skill'}</span>
          </button>
        </>
      }
    >
      <form
        id="skill-modal-form"
        onSubmit={handleSubmit}
        className="max-h-[70vh] space-y-3.5 overflow-y-auto pr-1"
      >
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-medium text-[var(--text-secondary)]">
              Skill Name *
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., Full-Stack MERN Mastery"
              className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] px-3 py-2 text-xs text-[var(--text-primary)] focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-[var(--text-secondary)]">
              Category
            </label>
            <select
              value={categorySelect}
              onChange={(e) => setCategorySelect(e.target.value)}
              className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] px-3 py-2 text-xs text-[var(--text-primary)] focus:outline-none"
            >
              {SKILL_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
        </div>

        {categorySelect === 'Custom' && (
          <div>
            <label className="mb-1 block text-xs font-medium text-[var(--text-secondary)]">
              Custom Category Name
            </label>
            <input
              type="text"
              value={customCategory}
              onChange={(e) => setCustomCategory(e.target.value)}
              placeholder="e.g., Rust Systems Programming"
              className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] px-3 py-2 text-xs text-[var(--text-primary)] focus:outline-none"
            />
          </div>
        )}

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div>
            <label className="mb-1 block text-xs font-medium text-[var(--text-secondary)]">
              Current Level
            </label>
            <select
              value={currentLevel}
              onChange={(e) => setCurrentLevel(e.target.value as SkillLevel)}
              className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] px-2.5 py-2 text-xs text-[var(--text-primary)]"
            >
              {SKILL_LEVELS.map((lvl) => (
                <option key={lvl} value={lvl}>
                  {lvl}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-[var(--text-secondary)]">
              Target Level
            </label>
            <select
              value={targetLevel}
              onChange={(e) => setTargetLevel(e.target.value as SkillLevel)}
              className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] px-2.5 py-2 text-xs text-[var(--text-primary)]"
            >
              {SKILL_LEVELS.map((lvl) => (
                <option key={lvl} value={lvl}>
                  {lvl}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-[var(--text-secondary)]">
              Status
            </label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as SkillStatus)}
              className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] px-2.5 py-2 text-xs text-[var(--text-primary)]"
            >
              <option value="Queued">Queued</option>
              <option value="Active">Active</option>
              <option value="In Progress">In Progress</option>
              <option value="On Track">On Track</option>
              <option value="Completed">Completed</option>
            </select>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-[var(--text-secondary)]">
              Logged Hours
            </label>
            <input
              type="number"
              min={0}
              step="0.5"
              value={learningHours}
              onChange={(e) => setLearningHours(Number(e.target.value))}
              className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] px-2.5 py-2 text-xs text-[var(--text-primary)]"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div>
            <label className="mb-1 block text-xs font-medium text-[var(--text-secondary)]">
              Progress ({progress}%)
            </label>
            <input
              type="range"
              min={0}
              max={100}
              value={progress}
              onChange={(e) => setProgress(Number(e.target.value))}
              className="mt-2 w-full accent-[#A78BFA]"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-[var(--text-secondary)]">
              Start Date
            </label>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] px-2.5 py-2 text-xs text-[var(--text-primary)]"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-[var(--text-secondary)]">
              Target Date
            </label>
            <input
              type="date"
              value={targetDate}
              onChange={(e) => setTargetDate(e.target.value)}
              className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] px-2.5 py-2 text-xs text-[var(--text-primary)]"
            />
          </div>
        </div>

        {!editingSkill && categorySelect === 'MERN Stack' && (
          <label className="flex items-center gap-2 rounded-lg border border-[#A78BFA]/30 bg-[#A78BFA]/10 px-3 py-2 text-xs text-[var(--text-primary)]">
            <input
              type="checkbox"
              checked={seedMernRoadmap}
              onChange={(e) => setSeedMernRoadmap(e.target.checked)}
              className="accent-[#A78BFA]"
            />
            <span>
              Include starter MERN roadmap (HTML, CSS, JS, Git, React, Node.js, Express, MongoDB, Auth, Deployment)
            </span>
          </label>
        )}

        <div>
          <label className="mb-1 block text-xs font-medium text-[var(--text-secondary)]">
            Notes
          </label>
          <textarea
            rows={3}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Books, courses, capstone ideas, key outcomes..."
            className="w-full resize-none rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] px-3 py-2 text-xs text-[var(--text-primary)]"
          />
        </div>
      </form>
    </Modal>
  );
}
