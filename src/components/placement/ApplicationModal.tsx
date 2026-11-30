import React, { useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { Modal } from '@/components/ui/Modal';
import {
  APPLICATION_STATUSES,
  ApplicationStatus,
  JobApplicationInput,
  JobApplicationRecord,
} from '@/types/levelup';
import { useCareer } from '@/context/CareerContext';
import { useToast } from '@/context/ToastContext';

interface ApplicationModalProps {
  open: boolean;
  onClose: () => void;
  editingApp?: JobApplicationRecord | null;
}

export function ApplicationModal({
  open,
  onClose,
  editingApp = null,
}: ApplicationModalProps) {
  const { addApplication, editApplication } = useCareer();
  const { toast } = useToast();

  const [companyName, setCompanyName] = useState('');
  const [jobRole, setJobRole] = useState('');
  const [applicationUrl, setApplicationUrl] = useState('');
  const [status, setStatus] = useState<ApplicationStatus>('Interested');
  const [appliedDate, setAppliedDate] = useState('');
  const [assessmentDate, setAssessmentDate] = useState('');
  const [interviewDate, setInterviewDate] = useState('');
  const [deadline, setDeadline] = useState('');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!open) return;
    if (editingApp) {
      setCompanyName(editingApp.company_name);
      setJobRole(editingApp.job_role);
      setApplicationUrl(editingApp.application_url || '');
      setStatus(editingApp.status);
      setAppliedDate(editingApp.applied_date || '');
      setAssessmentDate(editingApp.assessment_date || '');
      setInterviewDate(editingApp.interview_date || '');
      setDeadline(editingApp.deadline || '');
      setNotes(editingApp.notes || '');
    } else {
      setCompanyName('');
      setJobRole('');
      setApplicationUrl('');
      setStatus('Interested');
      setAppliedDate('');
      setAssessmentDate('');
      setInterviewDate('');
      setDeadline('');
      setNotes('');
    }
  }, [open, editingApp]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!companyName.trim() || !jobRole.trim()) {
      toast({
        title: 'Company name and job role are required',
        variant: 'warning',
      });
      return;
    }

    const input: JobApplicationInput = {
      company_name: companyName.trim(),
      job_role: jobRole.trim(),
      application_url: applicationUrl.trim(),
      status,
      applied_date: appliedDate || null,
      assessment_date: assessmentDate || null,
      interview_date: interviewDate || null,
      deadline: deadline || null,
      notes: notes.trim(),
    };

    setSubmitting(true);
    const res = editingApp
      ? await editApplication(editingApp.id, input)
      : await addApplication(input);
    setSubmitting(false);

    if (res.error) {
      toast({
        title: 'Could not save application',
        description: res.error,
        variant: 'warning',
      });
      return;
    }

    toast({
      title: editingApp ? 'Application updated' : 'Application added',
      description: `${input.company_name} — ${input.job_role}`,
      variant: 'success',
    });
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={editingApp ? 'Edit Job Application' : 'Add Job Application'}
      subtitle="Track company stage, assessment/interview dates, and preparation notes."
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
            form="application-modal-form"
            disabled={submitting}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#34D399] px-4 py-1.5 text-xs font-semibold text-[#0B0D10] disabled:opacity-60"
          >
            {submitting && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
            <span>{editingApp ? 'Save Changes' : 'Add Application'}</span>
          </button>
        </>
      }
    >
      <form id="application-modal-form" onSubmit={handleSubmit} className="space-y-3.5">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-medium text-[var(--text-secondary)]">
              Company Name *
            </label>
            <input
              type="text"
              value={companyName}
              onChange={(e) => setCompanyName(e.target.value)}
              placeholder="e.g., Stripe"
              className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] px-3 py-2 text-xs text-[var(--text-primary)] focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-[var(--text-secondary)]">
              Job Role *
            </label>
            <input
              type="text"
              value={jobRole}
              onChange={(e) => setJobRole(e.target.value)}
              placeholder="e.g., Backend Software Engineer"
              className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] px-3 py-2 text-xs text-[var(--text-primary)] focus:outline-none"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs font-medium text-[var(--text-secondary)]">
              Application Link
            </label>
            <input
              type="url"
              value={applicationUrl}
              onChange={(e) => setApplicationUrl(e.target.value)}
              placeholder="https://careers..."
              className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] px-3 py-2 text-xs text-[var(--text-primary)] focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-[var(--text-secondary)]">
              Status
            </label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as ApplicationStatus)}
              className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] px-3 py-2 text-xs text-[var(--text-primary)] focus:outline-none"
            >
              {APPLICATION_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div>
            <label className="mb-1 block text-[11px] font-medium text-[var(--text-secondary)]">
              Applied Date
            </label>
            <input
              type="date"
              value={appliedDate}
              onChange={(e) => setAppliedDate(e.target.value)}
              className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] px-2.5 py-2 text-xs text-[var(--text-primary)] focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-[11px] font-medium text-[var(--text-secondary)]">
              Assessment
            </label>
            <input
              type="date"
              value={assessmentDate}
              onChange={(e) => setAssessmentDate(e.target.value)}
              className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] px-2.5 py-2 text-xs text-[var(--text-primary)] focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-[11px] font-medium text-[var(--text-secondary)]">
              Interview
            </label>
            <input
              type="date"
              value={interviewDate}
              onChange={(e) => setInterviewDate(e.target.value)}
              className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] px-2.5 py-2 text-xs text-[var(--text-primary)] focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-[11px] font-medium text-[var(--text-secondary)]">
              Deadline
            </label>
            <input
              type="date"
              value={deadline}
              onChange={(e) => setDeadline(e.target.value)}
              className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] px-2.5 py-2 text-xs text-[var(--text-primary)] focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-[var(--text-secondary)]">
            Notes
          </label>
          <textarea
            rows={3}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Referral contact, interview rounds, salary range, follow-up notes..."
            className="w-full resize-none rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] px-3 py-2 text-xs text-[var(--text-primary)] focus:outline-none"
          />
        </div>
      </form>
    </Modal>
  );
}
