import { useState } from 'react';
import {
  Calendar,
  Clock,
  ExternalLink,
  Loader2,
  Pencil,
  Trash2,
} from 'lucide-react';
import { Modal } from '@/components/ui/Modal';
import { Badge, BadgeTone } from '@/components/ui/Badge';
import { DsaDifficulty, DsaProblemRecord } from '@/types/levelup';
import { isValidOptionalUrl } from '@/services/dsaService';

interface DsaProblemDetailModalProps {
  problem: DsaProblemRecord | null;
  onClose: () => void;
  onEdit: (problem: DsaProblemRecord) => void;
  onDelete: (problemId: string) => Promise<void>;
}

const DIFFICULTY_TONE: Record<DsaDifficulty, BadgeTone> = {
  Easy: 'emerald',
  Medium: 'amber',
  Hard: 'coral',
};

export function DsaProblemDetailModal({
  problem,
  onClose,
  onEdit,
  onDelete,
}: DsaProblemDetailModalProps) {
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);

  if (!problem) return null;

  const isSolutionUrl =
    Boolean(problem.solution_reference.trim()) &&
    isValidOptionalUrl(problem.solution_reference);

  const handleConfirmDelete = async () => {
    setDeleting(true);
    await onDelete(problem.id);
    setDeleting(false);
    setConfirmingDelete(false);
  };

  return (
    <Modal
      open={Boolean(problem)}
      onClose={() => {
        setConfirmingDelete(false);
        onClose();
      }}
      title={problem.title}
      subtitle={`${problem.platform} · ${problem.topic}`}
      maxWidthClass="max-w-xl"
      footer={
        confirmingDelete ? (
          <div className="flex w-full items-center justify-between gap-2">
            <span className="text-xs text-[#FB7185]">
              Delete this problem permanently?
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setConfirmingDelete(false)}
                className="rounded-lg border border-[var(--border-subtle)] px-3 py-1.5 text-xs font-medium text-[var(--text-secondary)]"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={handleConfirmDelete}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#FB7185] px-3 py-1.5 text-xs font-semibold text-[#0B0D10] disabled:opacity-60"
              >
                {deleting && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                Confirm Delete
              </button>
            </div>
          </div>
        ) : (
          <div className="flex w-full items-center justify-between">
            <button
              type="button"
              onClick={() => setConfirmingDelete(true)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] px-3 py-1.5 text-xs font-medium text-[#FB7185] hover:bg-[#FB7185]/10"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Delete
            </button>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg border border-[var(--border-subtle)] px-3 py-1.5 text-xs font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)]"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onEdit(problem);
                }}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#60A5FA] px-3.5 py-1.5 text-xs font-semibold text-[#0B0D10]"
              >
                <Pencil className="h-3.5 w-3.5" />
                Edit
              </button>
            </div>
          </div>
        )
      }
    >
      <div className="space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          <Badge tone={DIFFICULTY_TONE[problem.difficulty]}>
            {problem.difficulty}
          </Badge>
          <Badge tone="blue">{problem.topic}</Badge>
          <Badge tone="neutral">{problem.platform}</Badge>
          <span className="inline-flex items-center gap-1 text-xs text-[var(--text-muted)]">
            <Calendar className="h-3.5 w-3.5" />
            {problem.solved_date}
          </span>
          {problem.time_spent_minutes !== null && (
            <span className="inline-flex items-center gap-1 text-xs text-[var(--text-muted)]">
              <Clock className="h-3.5 w-3.5" />
              {problem.time_spent_minutes} min
            </span>
          )}
        </div>

        {problem.problem_url && (
          <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] px-3 py-2.5">
            <p className="text-[11px] font-medium text-[var(--text-muted)]">
              Problem Link
            </p>
            <a
              href={problem.problem_url}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-1 inline-flex items-center gap-1.5 break-all text-xs font-medium text-[#60A5FA] hover:underline"
            >
              <span>{problem.problem_url}</span>
              <ExternalLink className="h-3 w-3 shrink-0" />
            </a>
          </div>
        )}

        <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] px-3 py-2.5">
          <p className="text-[11px] font-medium text-[var(--text-muted)]">
            Solution Reference
          </p>
          {problem.solution_reference ? (
            isSolutionUrl ? (
              <a
                href={problem.solution_reference}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-1 inline-flex items-center gap-1.5 break-all text-xs font-medium text-[#34D399] hover:underline"
              >
                <span>{problem.solution_reference}</span>
                <ExternalLink className="h-3 w-3 shrink-0" />
              </a>
            ) : (
              <p className="mt-1 whitespace-pre-wrap text-xs text-[var(--text-primary)]">
                {problem.solution_reference}
              </p>
            )
          ) : (
            <p className="mt-1 text-xs text-[var(--text-muted)]">
              No solution reference added.
            </p>
          )}
        </div>

        <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] px-3 py-2.5">
          <p className="text-[11px] font-medium text-[var(--text-muted)]">
            Notes & Key Insights
          </p>
          <p className="mt-1 whitespace-pre-wrap text-xs leading-relaxed text-[var(--text-secondary)]">
            {problem.notes || 'No notes recorded for this problem.'}
          </p>
        </div>
      </div>
    </Modal>
  );
}
