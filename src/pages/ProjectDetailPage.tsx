import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Calendar,
  Check,
  ExternalLink,
  Flag,
  GitBranch,
  Loader2,
  Pencil,
  Plus,
  Save,
  Trash2,
} from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { ProjectModal } from '@/components/projects/ProjectModal';
import { useCareer } from '@/context/CareerContext';
import { useToast } from '@/context/ToastContext';
import {
  PriorityLevel,
  PROJECT_STATUSES,
  PROJECT_TASK_STATUSES,
  ProjectStatus,
  ProjectTaskStatus,
} from '@/types/levelup';

export function ProjectDetailPage() {
  const { projectId } = useParams<{ projectId: string }>();
  const navigate = useNavigate();
  const { toast } = useToast();
  const {
    projects,
    milestones,
    projectTasks,
    subtasks,
    changeProjectStatus,
    saveProjectNotes,
    removeProject,
    addMilestone,
    setMilestoneCompleted,
    removeMilestone,
    addProjectTask,
    moveTaskStatus,
    removeProjectTask,
    addSubtask,
    setSubtaskCompleted,
    removeSubtask,
  } = useCareer();

  const project = projects.find((p) => p.id === projectId) ?? null;
  const projMilestones = milestones.filter((m) => m.project_id === projectId);
  const projTasks = projectTasks.filter((t) => t.project_id === projectId);

  const [editModalOpen, setEditModalOpen] = useState(false);
  const [notesDraft, setNotesDraft] = useState('');
  const [savingNotes, setSavingNotes] = useState(false);

  const [newMilestoneTitle, setNewMilestoneTitle] = useState('');
  const [newMilestoneDate, setNewMilestoneDate] = useState('');

  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskPriority, setNewTaskPriority] = useState<PriorityLevel>('Medium');
  const [newTaskStatus, setNewTaskStatus] = useState<ProjectTaskStatus>('Todo');
  const [newTaskDue, setNewTaskDue] = useState('');

  const [draggedTaskId, setDraggedTaskId] = useState<string | null>(null);
  const [subtaskInputs, setSubtaskInputs] = useState<Record<string, string>>({});

  useEffect(() => {
    if (project) setNotesDraft(project.notes || '');
  }, [project]);

  if (!project) {
    return (
      <div className="space-y-4 py-8">
        <Link
          to="/projects"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Projects
        </Link>
        <Card className="p-8 text-center">
          <p className="text-sm font-medium text-[var(--text-primary)]">
            Project not found
          </p>
          <p className="mt-1 text-xs text-[var(--text-muted)]">
            It may have been deleted or you are still loading workspace data.
          </p>
        </Card>
      </div>
    );
  }

  const handleAddMilestone = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMilestoneTitle.trim()) return;
    const { error } = await addMilestone(
      project.id,
      newMilestoneTitle,
      newMilestoneDate || null
    );
    if (!error) {
      setNewMilestoneTitle('');
      setNewMilestoneDate('');
      toast({ title: 'Milestone added', variant: 'success' });
    }
  };

  const handleAddTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;
    const { error } = await addProjectTask({
      project_id: project.id,
      milestone_id: null,
      title: newTaskTitle,
      status: newTaskStatus,
      priority: newTaskPriority,
      due_date: newTaskDue || null,
      notes: '',
    });
    if (!error) {
      setNewTaskTitle('');
      setNewTaskDue('');
      toast({ title: 'Task added', variant: 'success' });
    }
  };

  const handleTaskDrop = async (targetStatus: ProjectTaskStatus) => {
    if (!draggedTaskId) return;
    const id = draggedTaskId;
    setDraggedTaskId(null);
    await moveTaskStatus(id, targetStatus);
  };

  const handleSaveNotes = async () => {
    setSavingNotes(true);
    const { error } = await saveProjectNotes(project.id, notesDraft);
    setSavingNotes(false);
    if (!error) toast({ title: 'Project notes saved', variant: 'success' });
  };

  return (
    <div className="space-y-6">
      {/* Breadcrumb & Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          to="/projects"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Projects
        </Link>

        <div className="flex items-center gap-2">
          <select
            aria-label="Project status"
            value={project.status}
            onChange={(e) =>
              changeProjectStatus(project.id, e.target.value as ProjectStatus)
            }
            className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] px-2.5 py-1.5 text-xs text-[var(--text-primary)]"
          >
            {PROJECT_STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={() => setEditModalOpen(true)}
            className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-1.5 text-xs font-medium text-[var(--text-primary)]"
          >
            <Pencil className="h-3.5 w-3.5" />
            Edit
          </button>
          <button
            type="button"
            onClick={async () => {
              const { error } = await removeProject(project.id);
              if (!error) {
                toast({ title: 'Project deleted', variant: 'info' });
                navigate('/projects');
              }
            }}
            className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-subtle)] px-2.5 py-1.5 text-xs text-[#FB7185] hover:bg-[#FB7185]/10"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Overview Card */}
      <Card className="p-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone="amber">{project.category}</Badge>
              <Badge tone="blue">{project.priority} Priority</Badge>
              {project.target_date && (
                <span className="inline-flex items-center gap-1 text-xs text-[var(--text-muted)]">
                  <Calendar className="h-3.5 w-3.5" />
                  Due {project.target_date}
                </span>
              )}
            </div>
            <h1 className="mt-2 text-xl font-semibold text-[var(--text-primary)]">
              {project.name}
            </h1>
            {project.description && (
              <p className="mt-1 text-xs text-[var(--text-secondary)]">
                {project.description}
              </p>
            )}
            {project.tech_stack?.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-1.5">
                {project.tech_stack.map((tech) => (
                  <span
                    key={tech}
                    className="rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 py-0.5 text-[11px] text-[var(--text-secondary)]"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {project.github_url && (
              <a
                href={project.github_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs text-[var(--text-primary)] hover:border-[var(--border-strong)]"
              >
                <GitBranch className="h-3.5 w-3.5" />
                Repository
              </a>
            )}
            {project.deployment_url && (
              <a
                href={project.deployment_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs text-[#34D399] hover:border-[var(--border-strong)]"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                Live App
              </a>
            )}
            <div className="min-w-[140px]">
              <div className="mb-1 flex justify-between text-xs">
                <span className="text-[var(--text-muted)]">Progress</span>
                <span className="font-semibold text-[var(--text-primary)]">
                  {project.progress}%
                </span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-[var(--bg-elevated)]">
                <div
                  className="h-full rounded-full bg-[#FBBF24]"
                  style={{ width: `${project.progress}%` }}
                />
              </div>
            </div>
          </div>
        </div>
      </Card>

      {/* Milestones & Notes */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {/* Milestones */}
        <Card className="p-4 sm:p-5">
          <div className="flex items-center gap-2 border-b border-[var(--border-subtle)] pb-3">
            <Flag className="h-4 w-4 text-[#FBBF24]" />
            <h2 className="text-sm font-semibold text-[var(--text-primary)]">
              Milestones ({projMilestones.filter((m) => m.completed).length}/
              {projMilestones.length})
            </h2>
          </div>

          <form onSubmit={handleAddMilestone} className="mt-3 flex flex-wrap gap-2">
            <input
              type="text"
              value={newMilestoneTitle}
              onChange={(e) => setNewMilestoneTitle(e.target.value)}
              placeholder="New milestone..."
              className="min-w-[160px] flex-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs text-[var(--text-primary)]"
            />
            <input
              type="date"
              value={newMilestoneDate}
              onChange={(e) => setNewMilestoneDate(e.target.value)}
              className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1.5 text-xs text-[var(--text-primary)]"
            />
            <button
              type="submit"
              className="inline-flex items-center gap-1 rounded-lg bg-[#FBBF24] px-3 py-1.5 text-xs font-semibold text-[#0B0D10]"
            >
              <Plus className="h-3.5 w-3.5" />
              Add
            </button>
          </form>

          <div className="mt-3 space-y-2">
            {projMilestones.length === 0 ? (
              <p className="py-4 text-center text-xs text-[var(--text-muted)]">
                No milestones yet.
              </p>
            ) : (
              projMilestones.map((m) => (
                <div
                  key={m.id}
                  className="flex items-center justify-between gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-xs"
                >
                  <button
                    type="button"
                    onClick={() => setMilestoneCompleted(m.id, !m.completed)}
                    className="flex min-w-0 items-center gap-2.5 text-left"
                  >
                    <span
                      className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border ${
                        m.completed
                          ? 'border-[#34D399] bg-[#34D399] text-[#0B0D10]'
                          : 'border-[var(--border-strong)]'
                      }`}
                    >
                      {m.completed && <Check className="h-3 w-3" />}
                    </span>
                    <span
                      className={`truncate ${
                        m.completed
                          ? 'text-[var(--text-muted)] line-through'
                          : 'text-[var(--text-primary)]'
                      }`}
                    >
                      {m.title}
                    </span>
                  </button>
                  <div className="flex shrink-0 items-center gap-2">
                    {m.due_date && (
                      <span className="text-[11px] text-[var(--text-muted)]">
                        {m.due_date}
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={() => removeMilestone(m.id)}
                      className="text-[var(--text-muted)] hover:text-[#FB7185]"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </Card>

        {/* Project Notes */}
        <Card className="flex flex-col justify-between p-4 sm:p-5">
          <div>
            <h2 className="text-sm font-semibold text-[var(--text-primary)]">
              Project Notes
            </h2>
            <textarea
              rows={6}
              value={notesDraft}
              onChange={(e) => setNotesDraft(e.target.value)}
              placeholder="Write specs, decisions, links, or launch notes..."
              className="mt-3 w-full resize-none rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-xs text-[var(--text-primary)] focus:outline-none"
            />
          </div>
          <div className="mt-3 flex justify-end">
            <button
              type="button"
              disabled={savingNotes}
              onClick={handleSaveNotes}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-1.5 text-xs font-medium text-[var(--text-primary)]"
            >
              {savingNotes ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Save className="h-3.5 w-3.5" />
              )}
              Save Notes
            </button>
          </div>
        </Card>
      </div>

      {/* Tasks Kanban Board (with Subtasks) */}
      <Card className="p-4 sm:p-5">
        <div className="flex flex-col gap-3 border-b border-[var(--border-subtle)] pb-4">
          <div>
            <h2 className="text-sm font-semibold text-[var(--text-primary)]">
              Task Board (Drag between columns)
            </h2>
            <p className="mt-0.5 text-xs text-[var(--text-muted)]">
              {projTasks.filter((t) => t.status === 'Done').length} of{' '}
              {projTasks.length} tasks completed
            </p>
          </div>

          <form onSubmit={handleAddTask} className="grid grid-cols-1 gap-2 sm:grid-cols-6">
            <input
              type="text"
              value={newTaskTitle}
              onChange={(e) => setNewTaskTitle(e.target.value)}
              placeholder="Add project task..."
              className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs text-[var(--text-primary)] sm:col-span-2"
            />
            <select
              value={newTaskStatus}
              onChange={(e) => setNewTaskStatus(e.target.value as ProjectTaskStatus)}
              className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1.5 text-xs text-[var(--text-primary)]"
            >
              {PROJECT_TASK_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
            <select
              value={newTaskPriority}
              onChange={(e) => setNewTaskPriority(e.target.value as PriorityLevel)}
              className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1.5 text-xs text-[var(--text-primary)]"
            >
              <option value="High">High</option>
              <option value="Medium">Medium</option>
              <option value="Low">Low</option>
            </select>
            <input
              type="date"
              value={newTaskDue}
              onChange={(e) => setNewTaskDue(e.target.value)}
              className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1.5 text-xs text-[var(--text-primary)]"
            />
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-1 rounded-lg bg-[#FBBF24] px-3 py-1.5 text-xs font-semibold text-[#0B0D10]"
            >
              <Plus className="h-3.5 w-3.5" />
              Add Task
            </button>
          </form>
        </div>

        <div className="mt-4 flex gap-3 overflow-x-auto pb-2">
          {PROJECT_TASK_STATUSES.map((col) => {
            const colTasks = projTasks.filter((t) => t.status === col);
            return (
              <div
                key={col}
                onDragOver={(e) => e.preventDefault()}
                onDrop={() => handleTaskDrop(col)}
                className="flex w-72 shrink-0 flex-col rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3"
              >
                <div className="mb-2.5 flex items-center justify-between">
                  <span className="text-xs font-semibold text-[var(--text-primary)]">
                    {col}
                  </span>
                  <span className="text-[11px] text-[var(--text-muted)]">
                    {colTasks.length}
                  </span>
                </div>

                <div className="space-y-2.5">
                  {colTasks.map((task) => {
                    const taskSubs = subtasks.filter((s) => s.task_id === task.id);
                    const subText = subtaskInputs[task.id] ?? '';

                    return (
                      <Card
                        key={task.id}
                        draggable
                        onDragStart={() => setDraggedTaskId(task.id)}
                        className="cursor-grab p-3 active:cursor-grabbing"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <p className="text-xs font-medium text-[var(--text-primary)]">
                            {task.title}
                          </p>
                          <button
                            type="button"
                            onClick={() => removeProjectTask(task.id)}
                            className="text-[var(--text-muted)] hover:text-[#FB7185]"
                          >
                            <Trash2 className="h-3 w-3" />
                          </button>
                        </div>

                        <div className="mt-1.5 flex items-center justify-between text-[10px] text-[var(--text-muted)]">
                          <span>{task.priority}</span>
                          <span>{task.due_date || 'No due date'}</span>
                        </div>

                        {/* Subtasks */}
                        <div className="mt-2.5 space-y-1 border-t border-[var(--border-subtle)] pt-2">
                          {taskSubs.map((sub) => (
                            <div
                              key={sub.id}
                              className="flex items-center justify-between gap-1.5 text-[11px]"
                            >
                              <button
                                type="button"
                                onClick={() =>
                                  setSubtaskCompleted(sub.id, !sub.completed)
                                }
                                className="flex min-w-0 items-center gap-1.5 text-left"
                              >
                                <span
                                  className={`flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded border ${
                                    sub.completed
                                      ? 'border-[#34D399] bg-[#34D399] text-[#0B0D10]'
                                      : 'border-[var(--border-strong)]'
                                  }`}
                                >
                                  {sub.completed && <Check className="h-2.5 w-2.5" />}
                                </span>
                                <span
                                  className={`truncate ${
                                    sub.completed
                                      ? 'text-[var(--text-muted)] line-through'
                                      : 'text-[var(--text-secondary)]'
                                  }`}
                                >
                                  {sub.title}
                                </span>
                              </button>
                              <button
                                type="button"
                                onClick={() => removeSubtask(sub.id)}
                                className="text-[var(--text-muted)] hover:text-[#FB7185]"
                              >
                                ×
                              </button>
                            </div>
                          ))}

                          <form
                            onSubmit={async (e) => {
                              e.preventDefault();
                              if (!subText.trim()) return;
                              await addSubtask(task.id, subText);
                              setSubtaskInputs((prev) => ({
                                ...prev,
                                [task.id]: '',
                              }));
                            }}
                            className="flex gap-1 pt-1"
                          >
                            <input
                              type="text"
                              value={subText}
                              onChange={(e) =>
                                setSubtaskInputs((prev) => ({
                                  ...prev,
                                  [task.id]: e.target.value,
                                }))
                              }
                              placeholder="+ Subtask"
                              className="w-full rounded border border-[var(--border-subtle)] bg-[var(--bg-card)] px-2 py-0.5 text-[10px] text-[var(--text-primary)] focus:outline-none"
                            />
                          </form>
                        </div>

                        {/* Fallback quick column move */}
                        <div className="mt-2 flex justify-end">
                          <select
                            aria-label={`Move ${task.title}`}
                            value={task.status}
                            onChange={(e) =>
                              moveTaskStatus(
                                task.id,
                                e.target.value as ProjectTaskStatus
                              )
                            }
                            className="rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-1.5 py-0.5 text-[10px] text-[var(--text-secondary)]"
                          >
                            {PROJECT_TASK_STATUSES.map((s) => (
                              <option key={s} value={s}>
                                {s}
                              </option>
                            ))}
                          </select>
                        </div>
                      </Card>
                    );
                  })}
                  {colTasks.length === 0 && (
                    <div className="rounded-lg border border-dashed border-[var(--border-subtle)] py-6 text-center text-[11px] text-[var(--text-muted)]">
                      Drop task here
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </Card>

      <ProjectModal
        open={editModalOpen}
        onClose={() => setEditModalOpen(false)}
        editingProject={project}
      />
    </div>
  );
}
