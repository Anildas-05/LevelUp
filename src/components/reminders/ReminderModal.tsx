import React, { useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { Modal } from '@/components/ui/Modal';
import {
  PillarCategory,
  PriorityLevel,
  ReminderInput,
  ReminderRecord,
  RepeatRule,
  TimeBlock,
} from '@/types/levelup';
import { useCalendarReminders } from '@/context/CalendarRemindersContext';
import { useToast } from '@/context/ToastContext';

interface ReminderModalProps {
  open: boolean;
  onClose: () => void;
  editingReminder?: ReminderRecord | null;
  defaultDate?: string;
}

const CATEGORIES: PillarCategory[] = [
  'DSA',
  'Fitness',
  'Projects',
  'Skills',
  'Career',
  'General',
];

const REPEAT_OPTIONS: RepeatRule[] = [
  'None',
  'Daily',
  'Weekdays',
  'Weekly',
  'Monthly',
];

export function ReminderModal({
  open,
  onClose,
  editingReminder = null,
  defaultDate,
}: ReminderModalProps) {
  const { streakCalendar, addReminder, editReminder } = useCalendarReminders();
  const { toast } = useToast();

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<PillarCategory>('General');
  const [priority, setPriority] = useState<PriorityLevel>('Medium');
  const [timeBlock, setTimeBlock] = useState<TimeBlock>('Morning');
  const [estimatedMinutes, setEstimatedMinutes] = useState(30);
  const [remindDate, setRemindDate] = useState(
    defaultDate || streakCalendar.todayStr
  );
  const [remindTime, setRemindTime] = useState('09:00');
  const [repeatRule, setRepeatRule] = useState<RepeatRule>('None');
  const [linkedModule, setLinkedModule] = useState('General');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!open) return;
    if (editingReminder) {
      setTitle(editingReminder.title);
      setCategory(editingReminder.category);
      setPriority(editingReminder.priority);
      setTimeBlock(editingReminder.time_block);
      setEstimatedMinutes(editingReminder.estimated_minutes);
      setRemindDate(
        editingReminder.remind_date ||
          editingReminder.remind_at?.slice(0, 10) ||
          streakCalendar.todayStr
      );
      setRemindTime(editingReminder.remind_time || '09:00');
      setRepeatRule(editingReminder.repeat_rule || 'None');
      setLinkedModule(editingReminder.linked_module || 'General');
      setNotes(editingReminder.notes || '');
    } else {
      setTitle('');
      setCategory('General');
      setPriority('Medium');
      setTimeBlock('Morning');
      setEstimatedMinutes(30);
      setRemindDate(defaultDate || streakCalendar.todayStr);
      setRemindTime('09:00');
      setRepeatRule('None');
      setLinkedModule('General');
      setNotes('');
    }
  }, [open, editingReminder, defaultDate, streakCalendar.todayStr]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      toast({ title: 'Reminder title is required', variant: 'warning' });
      return;
    }

    const input: ReminderInput = {
      title: title.trim(),
      category,
      priority,
      time_block: timeBlock,
      estimated_minutes: estimatedMinutes,
      remind_date: remindDate || null,
      remind_time: remindTime || '09:00',
      repeat_rule: repeatRule,
      linked_module: linkedModule,
      notes: notes.trim(),
    };

    setSubmitting(true);
    const res = editingReminder
      ? await editReminder(editingReminder.id, input)
      : await addReminder(input);
    setSubmitting(false);

    if (res.error) {
      toast({
        title: 'Could not save reminder',
        description: res.error,
        variant: 'warning',
      });
      return;
    }

    toast({
      title: editingReminder ? 'Reminder updated' : 'Reminder created',
      description: `${input.title} · ${input.remind_date || 'Unscheduled'}`,
      variant: 'success',
    });
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={editingReminder ? 'Edit Reminder' : 'Create Reminder'}
      subtitle="Schedule tasks across Morning, Afternoon, or Evening blocks with repeat options."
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
            form="reminder-modal-form"
            disabled={submitting}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#34D399] px-4 py-1.5 text-xs font-semibold text-[#0B0D10] disabled:opacity-60"
          >
            {submitting && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
            <span>{editingReminder ? 'Save Changes' : 'Save Reminder'}</span>
          </button>
        </>
      }
    >
      <form id="reminder-modal-form" onSubmit={handleSubmit} className="space-y-3.5">
        <div>
          <label className="mb-1 block text-xs font-medium text-[var(--text-secondary)]">
            Reminder / Task Title *
          </label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g., Complete 2 Graph problems before 10 AM"
            className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] px-3 py-2 text-xs text-[var(--text-primary)] focus:outline-none"
          />
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          <div>
            <label className="mb-1 block text-xs font-medium text-[var(--text-secondary)]">
              Date
            </label>
            <input
              type="date"
              value={remindDate}
              onChange={(e) => setRemindDate(e.target.value)}
              className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] px-2.5 py-2 text-xs text-[var(--text-primary)]"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-[var(--text-secondary)]">
              Time
            </label>
            <input
              type="time"
              value={remindTime}
              onChange={(e) => setRemindTime(e.target.value)}
              className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] px-2.5 py-2 text-xs text-[var(--text-primary)]"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-[var(--text-secondary)]">
              Repeat
            </label>
            <select
              value={repeatRule}
              onChange={(e) => setRepeatRule(e.target.value as RepeatRule)}
              className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] px-2.5 py-2 text-xs text-[var(--text-primary)]"
            >
              {REPEAT_OPTIONS.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div>
            <label className="mb-1 block text-xs font-medium text-[var(--text-secondary)]">
              Category
            </label>
            <select
              value={category}
              onChange={(e) => {
                const c = e.target.value as PillarCategory;
                setCategory(c);
                setLinkedModule(c);
              }}
              className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] px-2.5 py-2 text-xs text-[var(--text-primary)]"
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-[var(--text-secondary)]">
              Priority
            </label>
            <select
              value={priority}
              onChange={(e) => setPriority(e.target.value as PriorityLevel)}
              className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] px-2.5 py-2 text-xs text-[var(--text-primary)]"
            >
              <option value="High">High</option>
              <option value="Medium">Medium</option>
              <option value="Low">Low</option>
            </select>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-[var(--text-secondary)]">
              Time Block
            </label>
            <select
              value={timeBlock}
              onChange={(e) => setTimeBlock(e.target.value as TimeBlock)}
              className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] px-2.5 py-2 text-xs text-[var(--text-primary)]"
            >
              <option value="Morning">Morning</option>
              <option value="Afternoon">Afternoon</option>
              <option value="Evening">Evening</option>
            </select>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-[var(--text-secondary)]">
              Duration (m)
            </label>
            <input
              type="number"
              min={5}
              max={480}
              value={estimatedMinutes}
              onChange={(e) => setEstimatedMinutes(Number(e.target.value) || 30)}
              className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] px-2.5 py-2 text-xs text-[var(--text-primary)]"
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
            placeholder="Optional context or checklist notes..."
            className="w-full resize-none rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] px-3 py-2 text-xs text-[var(--text-primary)]"
          />
        </div>
      </form>
    </Modal>
  );
}
