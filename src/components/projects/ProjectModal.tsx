import React, { useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { Modal } from '@/components/ui/Modal';
import {
  PriorityLevel,
  PROJECT_CATEGORIES,
  PROJECT_STATUSES,
  ProjectInput,
  ProjectRecord,
  ProjectStatus,
} from '@/types/levelup';
import { useCareer } from '@/context/CareerContext';
import { useToast } from '@/context/ToastContext';

interface ProjectModalProps {
  open: boolean;
  onClose: () => void;
  editingProject?: ProjectRecord | null;
}

export function ProjectModal({
  open,
  onClose,
  editingProject = null,
}: ProjectModalProps) {
  const { addProject, editProject } = useCareer();
  const { toast } = useToast();

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<string>('Side Hustle');
  const [startDate, setStartDate] = useState('');
  const [deadline, setDeadline] = useState('');
  const [priority, setPriority] = useState<PriorityLevel>('High');
  const [status, setStatus] = useState<ProjectStatus>('Planned');
  const [progress, setProgress] = useState(0);
  const [techStackText, setTechStackText] = useState('');
  const [githubUrl, setGithubUrl] = useState('');
  const [deploymentUrl, setDeploymentUrl] = useState('');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!open) return;
    if (editingProject) {
      setName(editingProject.name);
      setDescription(editingProject.description || '');
      setCategory(editingProject.category || 'Side Hustle');
      setStartDate(editingProject.start_date || '');
      setDeadline(editingProject.target_date || '');
      setPriority(editingProject.priority);
      setStatus(editingProject.status);
      setProgress(editingProject.progress);
      setTechStackText((editingProject.tech_stack || []).join(', '));
      setGithubUrl(editingProject.github_url || '');
      setDeploymentUrl(editingProject.deployment_url || '');
      setNotes(editingProject.notes || '');
    } else {
      setName('');
      setDescription('');
      setCategory('Side Hustle');
      setStartDate('');
      setDeadline('');
      setPriority('Medium');
      setStatus('Planned');
      setProgress(0);
      setTechStackText('');
      setGithubUrl('');
      setDeploymentUrl('');
      setNotes('');
    }
  }, [open, editingProject]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      toast({ title: 'Project name is required', variant: 'warning' });
      return;
    }

    const techStack = techStackText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const input: ProjectInput = {
      name: name.trim(),
      description: description.trim(),
      category,
      start_date: startDate || null,
      target_date: deadline || null,
      priority,
      status,
      progress: status === 'Completed' ? 100 : progress,
      tech_stack: techStack,
      github_url: githubUrl.trim(),
      deployment_url: deploymentUrl.trim(),
      notes: notes.trim(),
    };

    setSubmitting(true);
    const res = editingProject
      ? await editProject(editingProject.id, input)
      : await addProject(input);
    setSubmitting(false);

    if (res.error) {
      toast({ title: 'Could not save project', description: res.error, variant: 'warning' });
      return;
    }

    toast({
      title: editingProject ? 'Project updated' : 'Project created',
      description: input.name,
      variant: 'success',
    });
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={editingProject ? 'Edit Project' : 'Create Project / Hustle'}
      subtitle="Track milestones, tasks, tech stack, links, and shipping progress."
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
            form="project-modal-form"
            disabled={submitting}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#FBBF24] px-4 py-1.5 text-xs font-semibold text-[#0B0D10] disabled:opacity-60"
          >
            {submitting && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
            <span>{editingProject ? 'Save Changes' : 'Create Project'}</span>
          </button>
        </>
      }
    >
      <form
        id="project-modal-form"
        onSubmit={handleSubmit}
        className="max-h-[70vh] space-y-3.5 overflow-y-auto pr-1"
      >
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs font-medium text-[var(--text-secondary)]">
              Project Name *
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., PulseDB Query Studio"
              className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] px-3 py-2 text-xs text-[var(--text-primary)] focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-[var(--text-secondary)]">
              Category
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] px-3 py-2 text-xs text-[var(--text-primary)] focus:outline-none"
            >
              {PROJECT_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-[var(--text-secondary)]">
            Description
          </label>
          <input
            type="text"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Concise summary of the goal and value proposition"
            className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] px-3 py-2 text-xs text-[var(--text-primary)] focus:outline-none"
          />
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div>
            <label className="mb-1 block text-xs font-medium text-[var(--text-secondary)]">
              Status
            </label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as ProjectStatus)}
              className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] px-3 py-2 text-xs text-[var(--text-primary)] focus:outline-none"
            >
              {PROJECT_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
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
              className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] px-3 py-2 text-xs text-[var(--text-primary)] focus:outline-none"
            >
              <option value="High">High</option>
              <option value="Medium">Medium</option>
              <option value="Low">Low</option>
            </select>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-[var(--text-secondary)]">
              Start Date
            </label>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] px-3 py-2 text-xs text-[var(--text-primary)] focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-[var(--text-secondary)]">
              Deadline
            </label>
            <input
              type="date"
              value={deadline}
              onChange={(e) => setDeadline(e.target.value)}
              className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] px-3 py-2 text-xs text-[var(--text-primary)] focus:outline-none"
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
              className="mt-2 w-full accent-[#FBBF24]"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs font-medium text-[var(--text-secondary)]">
              Technology Stack (comma-separated)
            </label>
            <input
              type="text"
              value={techStackText}
              onChange={(e) => setTechStackText(e.target.value)}
              placeholder="React, TypeScript, Supabase, Tailwind"
              className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] px-3 py-2 text-xs text-[var(--text-primary)] focus:outline-none"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-medium text-[var(--text-secondary)]">
              GitHub URL
            </label>
            <input
              type="url"
              value={githubUrl}
              onChange={(e) => setGithubUrl(e.target.value)}
              placeholder="https://github.com/..."
              className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] px-3 py-2 text-xs text-[var(--text-primary)] focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-[var(--text-secondary)]">
              Deployment URL
            </label>
            <input
              type="url"
              value={deploymentUrl}
              onChange={(e) => setDeploymentUrl(e.target.value)}
              placeholder="https://app.example.com"
              className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] px-3 py-2 text-xs text-[var(--text-primary)] focus:outline-none"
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
            placeholder="Architecture notes, monetization ideas, launch checklist..."
            className="w-full resize-none rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] px-3 py-2 text-xs text-[var(--text-primary)] focus:outline-none"
          />
        </div>
      </form>
    </Modal>
  );
}
