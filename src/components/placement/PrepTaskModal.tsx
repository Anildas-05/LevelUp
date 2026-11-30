import React, { useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { Modal } from '@/components/ui/Modal';
import {
  JobApplicationRecord,
  PLACEMENT_PREP_CATEGORIES,
  PlacementPrepCategory,
  PlacementPrepTaskInput,
  PlacementPrepTaskRecord,
  PriorityLevel,
} from '@/types/levelup';
import { useCareer } from '@/context/CareerContext';
import { useToast } from '@/context/ToastContext';

interface PrepTaskModalProps {
  open: boolean;
  onClose: () => void;
  applications: JobApplicationRecord[];
  defaultCategory?: PlacementPrepCategory;
  defaultApplicationId?: string | null;
  editingTask?: PlacementPrepTaskRecord | null;
}

export function PrepTaskModal({
  open,
  onClose,
  applications,
  defaultCategory = 'Technical Interviews',
  defaultApplicationId = null,
  editingTask = null,
}: PrepTaskModalProps) {
  const { addPrepTask, editPrepTask } = useCareer();
  const { toast } = useToast();

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<PlacementPrepCategory>(defaultCategory);
  const [applicationId, setApplicationId] = useState<string>(defaultApplicationId || '');
  const [priority, setPriority] = useState<PriorityLevel>('Medium');
  const [dueDate, setDueDate] = useState('');
  const [resourceUrl, setResourceUrl] = useState('');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!open) return;
    if (editingTask) {
      setTitle(editingTask.title);
      setCategory(editingTask.category);
      setApplicationId(editingTask.application_id || '');
      setPriority(editingTask.priority);
      setDueDate(editingTask.due_date || '');
      setResourceUrl(editingTask.resource_url || '');
      setNotes(editingTask.notes || '');
    } else {
      setTitle('');
      setCategory(defaultCategory);
      setApplicationId(defaultApplicationId || '');
      setPriority('Medium');
      setDueDate('');
      setResourceUrl('');
      setNotes('');
    }
  }, [open, editingTask, defaultCategory, defaultApplicationId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      toast({ title: 'Task title is required', variant: 'warning' });
      return;
    }

    const input: PlacementPrepTaskInput = {
      application_id: applicationId || null,
      category,
      title: title.trim(),
      priority,
      due_date: dueDate || null,
      resource_url: resourceUrl.trim(),
      notes: notes.trim(),
    };

    setSubmitting(true);
    const res = editingTask
      ? await editPrepTask(editingTask.id, input)
      : await addPrepTask(input);
    setSubmitting(false);

    if (res.error) {
      toast({ title: 'Could not save prep task', description: res.error, variant: 'warning' });
      return;
    }

    toast({
      title: editingTask ? 'Prep task updated' : 'Prep task added',
      description: input.title,
      variant: 'success',
    });
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={editingTask ? 'Edit Preparation Task' : 'Add Preparation Task'}
      subtitle="Attach to a placement prep track or a specific company preparation plan."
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
            form="prep-task-modal-form"
            disabled={submitting}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#34D399] px-4 py-1.5 text-xs font-semibold text-[#0B0D10] disabled:opacity-60"
          >
            {submitting && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
            <span>{editingTask ? 'Save Changes' : 'Add Task'}</span>
          </button>
        </>
      }
    >
      <form id="prep-task-modal-form" onSubmit={handleSubmit} className="space-y-3.5">
        <div>
          <label className="mb-1 block text-xs font-medium text-[var(--text-secondary)]">
            Task Title *
          </label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g., Practice rate limiter & consistent hashing system design"
            className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] px-3 py-2 text-xs text-[var(--text-primary)] focus:outline-none"
          />
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-medium text-[var(--text-secondary)]">
              Preparation Track
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as PlacementPrepCategory)}
              className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] px-3 py-2 text-xs text-[var(--text-primary)] focus:outline-none"
            >
              {PLACEMENT_PREP_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-[var(--text-secondary)]">
              Company Prep Plan (Optional)
            </label>
            <select
              value={applicationId}
              onChange={(e) => setApplicationId(e.target.value)}
              className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] px-3 py-2 text-xs text-[var(--text-primary)] focus:outline-none"
            >
              <option value="">General Preparation</option>
              {applications.map((app) => (
                <option key={app.id} value={app.id}>
                  {app.company_name} — {app.job_role}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="mb-1 block text-xs font-medium text-[var(--text-secondary)]">
              Priority
            </label>
            <select
              value={priority}
              onChange={(e) => setPriority(e.target.value as PriorityLevel)}
              className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] px-3 py-2 text-xs text-[var(--text-primary)] focus:outline-none"
            >
              <option value="High">High</option>
              <option value="Medium">Medium</option>
              <option value="Low">Low</option>
            </select>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-[var(--text-secondary)]">
              Deadline
            </label>
            <input
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] px-3 py-2 text-xs text-[var(--text-primary)] focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-[var(--text-secondary)]">
            Resource Link
          </label>
          <input
            type="url"
            value={resourceUrl}
            onChange={(e) => setResourceUrl(e.target.value)}
            placeholder="https://..."
            className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] px-3 py-2 text-xs text-[var(--text-primary)] focus:outline-none"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-[var(--text-secondary)]">
            Notes
          </label>
          <textarea
            rows={2}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Key topics, STAR story bullets, or follow-up items..."
            className="w-full resize-none rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] px-3 py-2 text-xs text-[var(--text-primary)] focus:outline-none"
          />
        </div>
      </form>
    </Modal>
  );
}
