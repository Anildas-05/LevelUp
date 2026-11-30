import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  ArrowUpRight,
  Calendar,
  ExternalLink,
  FolderKanban,
  GitBranch,
  Kanban,
  LayoutGrid,
  List,
  Pencil,
  Plus,
  RefreshCw,
  Trash2,
} from 'lucide-react';
import { PageHeader } from '@/components/layout/PageHeader';
import { Card } from '@/components/ui/Card';
import { Badge, BadgeTone } from '@/components/ui/Badge';
import { EmptyState } from '@/components/ui/EmptyState';
import { Skeleton } from '@/components/ui/Skeleton';
import { ProjectModal } from '@/components/projects/ProjectModal';
import { useCareer } from '@/context/CareerContext';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import {
  PROJECT_STATUSES,
  ProjectRecord,
  ProjectStatus,
} from '@/types/levelup';

type ViewMode = 'grid' | 'kanban' | 'list';

const STATUS_TONE: Record<ProjectStatus, BadgeTone> = {
  Idea: 'neutral',
  Backlog: 'neutral',
  Planned: 'blue',
  'In Progress': 'amber',
  Review: 'violet',
  Completed: 'emerald',
  'On Hold': 'coral',
};

export function ProjectsPage() {
  const { isConfigured, user } = useAuth();
  const {
    projects,
    loading,
    error,
    analytics,
    refreshCareer,
    changeProjectStatus,
    removeProject,
  } = useCareer();
  const { toast } = useToast();

  const [viewMode, setViewMode] = useState<ViewMode>('grid');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<ProjectRecord | null>(null);
  const [draggedProjectId, setDraggedProjectId] = useState<string | null>(null);

  const handleDropStatus = async (status: ProjectStatus) => {
    if (!draggedProjectId) return;
    const id = draggedProjectId;
    setDraggedProjectId(null);
    const { error: err } = await changeProjectStatus(id, status);
    if (err) {
      toast({ title: 'Could not update status', description: err, variant: 'warning' });
    } else {
      toast({ title: `Moved to ${status}`, variant: 'success' });
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Projects & Side Hustles"
        description="Plan builds, manage Kanban workflows, track milestones, and ship consistently."
        badge="Amber Pillar"
        badgeTone="amber"
        actions={
          <>
            <button
              type="button"
              onClick={refreshCareer}
              disabled={loading}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] px-2.5 py-1.5 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
              <span className="hidden sm:inline">Refresh</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setEditingProject(null);
                setModalOpen(true);
              }}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#FBBF24] px-3 py-1.5 text-xs font-semibold text-[#0B0D10] hover:opacity-90"
            >
              <Plus className="h-3.5 w-3.5" />
              New Project
            </button>
          </>
        }
      />

      {!isConfigured || !user ? (
        <Card className="flex items-start gap-2.5 border-[#FBBF24]/30 bg-[#FBBF24]/8 p-3.5 text-xs text-[#FBBF24]">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>
            Connect Supabase in <code className="font-mono">.env</code> and sign in to persist projects, tasks, milestones, and subtasks.
          </span>
        </Card>
      ) : null}

      {error && (
        <Card className="p-3.5 text-xs text-[#FB7185] border-[#FB7185]/30 bg-[#FB7185]/10">
          Failed to load projects: {error}
        </Card>
      )}

      {/* Dashboard Summary Cards */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Card className="p-4">
          <p className="text-[11px] text-[var(--text-muted)]">Active Projects</p>
          <p className="mt-1 text-2xl font-semibold text-[var(--text-primary)]">
            {analytics.activeProjectsCount}
          </p>
          <p className="mt-0.5 text-[11px] text-[var(--text-secondary)]">
            {analytics.inProgressProjectsCount} in progress
          </p>
        </Card>
        <Card className="p-4">
          <p className="text-[11px] text-[var(--text-muted)]">Completed</p>
          <p className="mt-1 text-2xl font-semibold text-[#34D399]">
            {analytics.completedProjectsCount}
          </p>
          <p className="mt-0.5 text-[11px] text-[var(--text-secondary)]">
            Avg progress: {analytics.averageActiveProgress}%
          </p>
        </Card>
        <Card className="p-4">
          <p className="text-[11px] text-[var(--text-muted)]">Tasks Completed</p>
          <p className="mt-1 text-2xl font-semibold text-[var(--text-primary)]">
            {analytics.completedTasksCount}
            <span className="text-xs font-normal text-[var(--text-muted)]">
              {' '}
              / {analytics.totalTasksCount}
            </span>
          </p>
          <p className="mt-0.5 text-[11px] text-[var(--text-secondary)]">
            {analytics.todaysPriorityTasks.length} high-priority open
          </p>
        </Card>
        <Card className="p-4">
          <p className="text-[11px] text-[var(--text-muted)]">Next Deadline</p>
          <p className="mt-1 truncate text-sm font-semibold text-[var(--text-primary)]">
            {analytics.upcomingDeadlines[0]?.name ?? 'None set'}
          </p>
          <p className="mt-0.5 text-[11px] text-[var(--text-secondary)]">
            {analytics.upcomingDeadlines[0]?.target_date ?? 'No upcoming deadline'}
          </p>
        </Card>
      </div>

      {/* View Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] p-0.5 text-xs">
          {(
            [
              { id: 'grid', label: 'Grid', icon: LayoutGrid },
              { id: 'kanban', label: 'Kanban', icon: Kanban },
              { id: 'list', label: 'List', icon: List },
            ] as const
          ).map((mode) => {
            const Icon = mode.icon;
            return (
              <button
                key={mode.id}
                type="button"
                onClick={() => setViewMode(mode.id)}
                className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 font-medium transition-colors ${
                  viewMode === mode.id
                    ? 'bg-[var(--bg-elevated)] text-[var(--text-primary)]'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-secondary)]'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{mode.label}</span>
              </button>
            );
          })}
        </div>

        {analytics.todaysPriorityTasks.length > 0 && (
          <p className="text-xs text-[var(--text-secondary)]">
            Top priority task:{' '}
            <strong className="text-[var(--text-primary)]">
              {analytics.todaysPriorityTasks[0].title}
            </strong>
          </p>
        )}
      </div>

      {loading && projects.length === 0 ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <Skeleton className="h-48" />
          <Skeleton className="h-48" />
          <Skeleton className="h-48" />
        </div>
      ) : projects.length === 0 ? (
        <EmptyState
          icon={FolderKanban}
          title="No projects or side hustles yet"
          description="Create your first project to organize milestones, Kanban tasks, subtasks, and shipping deadlines."
          actionLabel="Create project"
          onAction={() => {
            setEditingProject(null);
            setModalOpen(true);
          }}
        />
      ) : viewMode === 'grid' ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {projects.map((p) => (
            <Card key={p.id} interactive className="flex flex-col justify-between p-5">
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Badge tone={STATUS_TONE[p.status]}>{p.status}</Badge>
                    <Badge tone="neutral">{p.category}</Badge>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingProject(p);
                        setModalOpen(true);
                      }}
                      className="rounded p-1 text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                      title="Edit project"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        const { error: err } = await removeProject(p.id);
                        if (!err) toast({ title: 'Project deleted', variant: 'info' });
                      }}
                      className="rounded p-1 text-[var(--text-muted)] hover:text-[#FB7185]"
                      title="Delete project"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                <Link
                  to={`/projects/${p.id}`}
                  className="mt-3 flex items-center gap-1.5 text-sm font-semibold text-[var(--text-primary)] hover:text-[#FBBF24]"
                >
                  <span>{p.name}</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>

                {p.description && (
                  <p className="mt-1 line-clamp-2 text-xs text-[var(--text-secondary)]">
                    {p.description}
                  </p>
                )}

                {p.tech_stack?.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-1">
                    {p.tech_stack.slice(0, 4).map((tech) => (
                      <span
                        key={tech}
                        className="rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-1.5 py-0.5 text-[10px] text-[var(--text-muted)]"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div className="mt-5 space-y-3">
                <div>
                  <div className="mb-1 flex justify-between text-[11px] text-[var(--text-muted)]">
                    <span>Progress</span>
                    <span>{p.progress}%</span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--bg-elevated)]">
                    <div
                      className="h-full rounded-full bg-[#FBBF24]"
                      style={{ width: `${p.progress}%` }}
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between border-t border-[var(--border-subtle)] pt-3 text-[11px] text-[var(--text-muted)]">
                  <span className="inline-flex items-center gap-1">
                    <Calendar className="h-3.5 w-3.5" />
                    {p.target_date || 'No deadline'}
                  </span>
                  <div className="flex items-center gap-2.5">
                    {p.github_url && (
                      <a
                        href={p.github_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="hover:text-[var(--text-primary)]"
                        title="GitHub"
                      >
                        <GitBranch className="h-3.5 w-3.5" />
                      </a>
                    )}
                    {p.deployment_url && (
                      <a
                        href={p.deployment_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="hover:text-[var(--text-primary)]"
                        title="Live Deployment"
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                    )}
                  </div>
                </div>
              </div>
            </Card>
          ))}
        </div>
      ) : viewMode === 'kanban' ? (
        <div className="flex gap-3 overflow-x-auto pb-3">
          {PROJECT_STATUSES.map((statusCol) => {
            const colProjects = projects.filter((p) => p.status === statusCol);
            return (
              <div
                key={statusCol}
                onDragOver={(e) => e.preventDefault()}
                onDrop={() => handleDropStatus(statusCol)}
                className="flex w-72 shrink-0 flex-col rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3"
              >
                <div className="mb-3 flex items-center justify-between">
                  <Badge tone={STATUS_TONE[statusCol]}>{statusCol}</Badge>
                  <span className="text-xs text-[var(--text-muted)]">
                    {colProjects.length}
                  </span>
                </div>

                <div className="space-y-2.5">
                  {colProjects.map((p) => (
                    <Card
                      key={p.id}
                      draggable
                      onDragStart={() => setDraggedProjectId(p.id)}
                      className="cursor-grab p-3 active:cursor-grabbing"
                    >
                      <Link
                        to={`/projects/${p.id}`}
                        className="text-xs font-semibold text-[var(--text-primary)] hover:text-[#FBBF24]"
                      >
                        {p.name}
                      </Link>
                      <p className="mt-1 text-[11px] text-[var(--text-muted)]">
                        {p.category} · {p.priority} · {p.progress}%
                      </p>
                      <div className="mt-2.5 flex items-center justify-between gap-2">
                        <span className="text-[10px] text-[var(--text-muted)]">
                          {p.target_date || 'No deadline'}
                        </span>
                        <select
                          aria-label={`Move ${p.name} status`}
                          value={p.status}
                          onChange={(e) =>
                            changeProjectStatus(p.id, e.target.value as ProjectStatus)
                          }
                          className="rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-1.5 py-0.5 text-[10px] text-[var(--text-secondary)]"
                        >
                          {PROJECT_STATUSES.map((s) => (
                            <option key={s} value={s}>
                              {s}
                            </option>
                          ))}
                        </select>
                      </div>
                    </Card>
                  ))}
                  {colProjects.length === 0 && (
                    <div className="rounded-lg border border-dashed border-[var(--border-subtle)] py-6 text-center text-[11px] text-[var(--text-muted)]">
                      Drop project here
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[11px] font-medium text-[var(--text-muted)]">
                  <th className="px-4 py-3">Project</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Priority</th>
                  <th className="px-4 py-3">Progress</th>
                  <th className="px-4 py-3">Deadline</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)]">
                {projects.map((p) => (
                  <tr key={p.id} className="hover:bg-[var(--bg-elevated)]/40">
                    <td className="px-4 py-3 font-medium">
                      <Link
                        to={`/projects/${p.id}`}
                        className="text-[var(--text-primary)] hover:text-[#FBBF24]"
                      >
                        {p.name}
                      </Link>
                    </td>
                    <td className="px-4 py-3 text-[var(--text-secondary)]">
                      {p.category}
                    </td>
                    <td className="px-4 py-3">
                      <select
                        value={p.status}
                        onChange={(e) =>
                          changeProjectStatus(p.id, e.target.value as ProjectStatus)
                        }
                        className="rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 py-1 text-[11px] text-[var(--text-primary)]"
                      >
                        {PROJECT_STATUSES.map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="px-4 py-3 text-[var(--text-secondary)]">
                      {p.priority}
                    </td>
                    <td className="px-4 py-3 text-[var(--text-secondary)]">
                      {p.progress}%
                    </td>
                    <td className="px-4 py-3 text-[var(--text-muted)]">
                      {p.target_date || '—'}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingProject(p);
                          setModalOpen(true);
                        }}
                        className="rounded p-1 text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      <ProjectModal
        open={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setEditingProject(null);
        }}
        editingProject={editingProject}
      />
    </div>
  );
}
