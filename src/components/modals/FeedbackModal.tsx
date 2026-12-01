import React, { useState } from 'react';
import { Loader2, MessageSquarePlus } from 'lucide-react';
import { Modal } from '@/components/ui/Modal';
import { submitUserFeedback } from '@/services/adminService';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';

interface FeedbackModalProps {
  open: boolean;
  onClose: () => void;
}

export function FeedbackModal({ open, onClose }: FeedbackModalProps) {
  const { user, isConfigured } = useAuth();
  const { toast } = useToast();

  const [category, setCategory] = useState<'Bug' | 'Feature' | 'General'>('Feature');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isConfigured || !user) {
      toast({
        title: 'Sign in required',
        description: 'Sign in with Supabase configured to submit feedback.',
        variant: 'warning',
      });
      return;
    }

    setSubmitting(true);
    const { error } = await submitUserFeedback(user.id, {
      category,
      subject,
      message,
    });
    setSubmitting(false);

    if (error) {
      toast({ title: 'Could not send feedback', description: error, variant: 'warning' });
      return;
    }

    setSubject('');
    setMessage('');
    toast({
      title: 'Feedback submitted',
      description: 'Thank you for helping improve LevelUp Bro.',
      variant: 'success',
    });
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Send Feedback"
      subtitle="Report bugs, suggest features, or share feedback directly with the LevelUp Bro owner."
      footer={
        <>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-[var(--border-subtle)] px-3 py-1.5 text-xs text-[var(--text-secondary)]"
          >
            Cancel
          </button>
          <button
            type="submit"
            form="user-feedback-form"
            disabled={submitting}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#34D399] px-4 py-1.5 text-xs font-semibold text-[#0B0D10] disabled:opacity-60"
          >
            {submitting ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <MessageSquarePlus className="h-3.5 w-3.5" />
            )}
            <span>Submit Feedback</span>
          </button>
        </>
      }
    >
      <form id="user-feedback-form" onSubmit={handleSubmit} className="space-y-3.5">
        <div>
          <label className="mb-1 block text-xs font-medium text-[var(--text-secondary)]">
            Category
          </label>
          <select
            value={category}
            onChange={(e) =>
              setCategory(e.target.value as 'Bug' | 'Feature' | 'General')
            }
            className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] px-3 py-2 text-xs text-[var(--text-primary)]"
          >
            <option value="Feature">Feature Request</option>
            <option value="Bug">Bug Report</option>
            <option value="General">General Feedback</option>
          </select>
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-[var(--text-secondary)]">
            Subject *
          </label>
          <input
            type="text"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            placeholder="Brief summary..."
            className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] px-3 py-2 text-xs text-[var(--text-primary)]"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-[var(--text-secondary)]">
            Details *
          </label>
          <textarea
            rows={4}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Describe your idea or issue..."
            className="w-full resize-none rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] px-3 py-2 text-xs text-[var(--text-primary)]"
          />
        </div>
      </form>
    </Modal>
  );
}
