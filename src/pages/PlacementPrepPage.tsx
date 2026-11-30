import { useMemo, useState } from 'react';
import {
  AlertCircle,
  Briefcase,
  Check,
  ExternalLink,
  ListChecks,
  Pencil,
  Plus,
  RefreshCw,
  Trash2,
} from 'lucide-react';
import { PageHeader } from '@/components/layout/PageHeader';
import { Card } from '@/components/ui/Card';
import { Badge, BadgeTone } from '@/components/ui/Badge';
import { EmptyState } from '@/components/ui/EmptyState';
import { CircularProgress } from '@/components/ui/CircularProgress';
import { ApplicationModal } from '@/components/placement/ApplicationModal';
import { PrepTaskModal } from '@/components/placement/PrepTaskModal';
import { useCareer } from '@/context/CareerContext';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import {
  APPLICATION_STATUSES,
  ApplicationStatus,
  JobApplicationRecord,
  PlacementPrepCategory,
  PlacementPrepTaskRecord,
} from '@/types/levelup';

const APP_STATUS_TONE: Record<ApplicationStatus, BadgeTone> = {
  Interested: 'neutral',
  Applied: 'blue',
  Assessment: 'violet',
  Interview: 'amber',
  Selected: 'emerald',
  Rejected: 'coral',
  'On Hold': 'neutral',
};

export function PlacementPrepPage() {
  const { isConfigured, user } = useAuth();
  const {
    applications,
    prepTasks,
    loading,
    analytics,
    refreshCareer,
    changeApplicationStatus,
    removeApplication,
    setPrepTaskCompleted,
    removePrepTask,
  } = useCareer();
  const { toast } = useToast();

  const [appModalOpen, setAppModalOpen] = useState(false);
  const [editingApp, setEditingApp] = useState<JobApplicationRecord | null>(null);
  const [draggedAppId, setDraggedAppId] = useState<string | null>(null);

  const [prepModalOpen, setPrepModalOpen] = useState(false);
  const [editingPrepTask, setEditingPrepTask] =
    useState<PlacementPrepTaskRecord | null>(null);
  const [defaultPrepCategory, setDefaultPrepCategory] =
    useState<PlacementPrepCategory>('Technical Interviews');
  const [defaultAppId, setDefaultAppId] = useState<string | null>(null);

  const [selectedTrackFilter, setSelectedTrackFilter] = useState<string>('ALL');
  const [selectedCompanyFilter, setSelectedCompanyFilter] = useState<string>('ALL');

  const appById = useMemo(() => {
    const map = new Map<string, JobApplicationRecord>();
    for (const a of applications) map.set(a.id, a);
    return map;
  }, [applications]);

  const filteredPrepTasks = useMemo(() => {
    return prepTasks.filter((t) => {
      if (selectedTrackFilter !== 'ALL' && t.category !== selectedTrackFilter) {
        return false;
      }
      if (selectedCompanyFilter !== 'ALL') {
        if (selectedCompanyFilter === 'GENERAL' && t.application_id !== null) {
          return false;
        }
        if (
          selectedCompanyFilter !== 'GENERAL' &&
          t.application_id !== selectedCompanyFilter
        ) {
          return false;
        }
      }
      return true;
    });
  }, [prepTasks, selectedTrackFilter, selectedCompanyFilter]);

  const handleDropApplication = async (status: ApplicationStatus) => {
    if (!draggedAppId) return;
    const id = draggedAppId;
    setDraggedAppId(null);
    const { error } = await changeApplicationStatus(id, status);
    if (!error) {
      toast({ title: `Application moved to ${status}`, variant: 'success' });
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Placement Preparation"
        description="Track job applications across interview stages and manage structured preparation plans."
        badge="Career Pillar"
        badgeTone="emerald"
        actions={
          <>
            <button
              type="button"
              onClick={refreshCareer}
              disabled={loading}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] px-2.5 py-1.5 text-xs font-medium text-[var(--text-secondary)]"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
              <span className="hidden sm:inline">Refresh</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setEditingPrepTask(null);
                setDefaultAppId(null);
                setPrepModalOpen(true);
              }}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-1.5 text-xs font-medium text-[var(--text-primary)]"
            >
              <Plus className="h-3.5 w-3.5 text-[#34D399]" />
              Add Prep Task
            </button>
            <button
              type="button"
              onClick={() => {
                setEditingApp(null);
                setAppModalOpen(true);
              }}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#34D399] px-3 py-1.5 text-xs font-semibold text-[#0B0D10]"
            >
              <Plus className="h-3.5 w-3.5" />
              Add Application
            </button>
          </>
        }
      />

      {!isConfigured || !user ? (
        <Card className="flex items-start gap-2.5 border-[#FBBF24]/30 bg-[#FBBF24]/8 p-3.5 text-xs text-[#FBBF24]">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>
            Connect Supabase in <code className="font-mono">.env</code> and sign in to persist job applications, interview pipelines, and preparation tasks.
          </span>
        </Card>
      ) : null}

      {/* Placement Analytics Header */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <Card className="flex items-center gap-4 p-4 sm:p-5">
          <CircularProgress
            value={analytics.prepCompletionPercent}
            size={76}
            strokeWidth={7}
            color="var(--accent-emerald)"
            label="Prep"
          />
          <div>
            <p className="text-xs font-medium tracking-wider text-[var(--text-muted)] uppercase">
              Preparation Completion
            </p>
            <h2 className="mt-1 text-lg font-semibold text-[var(--text-primary)]">
              {analytics.prepCompletedCount} / {analytics.prepTotalCount} tasks done
            </h2>
            <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
              Across 10 core placement tracks
            </p>
          </div>
        </Card>

        <Card className="grid grid-cols-3 gap-3 p-4 sm:p-5 lg:col-span-2">
          <div>
            <p className="text-[11px] text-[var(--text-muted)]">Applications</p>
            <p className="mt-1 text-2xl font-semibold text-[var(--text-primary)]">
              {analytics.totalApplications}
            </p>
            <p className="text-[11px] text-[var(--text-secondary)]">
              {analytics.pipelineCounts.Applied + analytics.pipelineCounts.Assessment} active
            </p>
          </div>
          <div>
            <p className="text-[11px] text-[var(--text-muted)]">In Interviews</p>
            <p className="mt-1 text-2xl font-semibold text-[#FBBF24]">
              {analytics.pipelineCounts.Interview}
            </p>
            <p className="text-[11px] text-[var(--text-secondary)]">
              {analytics.pipelineCounts.Assessment} in assessment
            </p>
          </div>
          <div>
            <p className="text-[11px] text-[var(--text-muted)]">Offers / Selected</p>
            <p className="mt-1 text-2xl font-semibold text-[#34D399]">
              {analytics.pipelineCounts.Selected}
            </p>
            <p className="text-[11px] text-[var(--text-secondary)]">
              {analytics.pipelineCounts.Interested} saved
            </p>
          </div>
        </Card>
      </div>

      {/* 10 Preparation Tracks */}
      <Card className="p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-3">
          <div>
            <h2 className="text-sm font-semibold text-[var(--text-primary)]">
              Preparation Tracks
            </h2>
            <p className="mt-0.5 text-xs text-[var(--text-muted)]">
              Click any track to filter tasks or add targeted preparation items
            </p>
          </div>
          {selectedTrackFilter !== 'ALL' && (
            <button
              type="button"
              onClick={() => setSelectedTrackFilter('ALL')}
              className="text-xs font-medium text-[#34D399] hover:underline"
            >
              Show all tracks
            </button>
          )}
        </div>

        <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-5">
          {analytics.prepCategoryStats.map((track) => {
            const isSelected = selectedTrackFilter === track.category;
            return (
              <button
                key={track.category}
                type="button"
                onClick={() =>
                  setSelectedTrackFilter((prev) =>
                    prev === track.category ? 'ALL' : track.category
                  )
                }
                className={`rounded-lg border p-3 text-left transition-colors ${
                  isSelected
                    ? 'border-[#34D399]/60 bg-[var(--bg-elevated)]'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-[var(--border-strong)]'
                }`}
              >
                <p className="truncate text-xs font-semibold text-[var(--text-primary)]">
                  {track.category}
                </p>
                <p className="mt-1 text-[11px] text-[var(--text-muted)]">
                  {track.completed}/{track.total} tasks
                </p>
                <div className="mt-2 h-1 w-full overflow-hidden rounded-full bg-[var(--bg-elevated)]">
                  <div
                    className="h-full rounded-full bg-[#34D399]"
                    style={{ width: `${track.percent}%` }}
                  />
                </div>
              </button>
            );
          })}
        </div>
      </Card>

      {/* Visual Company Application Pipeline */}
      <Card className="p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-3.5">
          <div className="flex items-center gap-2">
            <Briefcase className="h-4 w-4 text-[#34D399]" />
            <div>
              <h2 className="text-sm font-semibold text-[var(--text-primary)]">
                Company Application Pipeline
              </h2>
              <p className="text-xs text-[var(--text-muted)]">
                Drag applications across stages or attach a company-specific prep plan
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              setEditingApp(null);
              setAppModalOpen(true);
            }}
            className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2.5 py-1.5 text-xs font-medium text-[var(--text-primary)]"
          >
            <Plus className="h-3.5 w-3.5" />
            Add Company
          </button>
        </div>

        {applications.length === 0 ? (
          <div className="pt-4">
            <EmptyState
              compact
              icon={Briefcase}
              title="No job applications tracked yet"
              description="Add target companies to track applications, assessments, interviews, and company-specific prep tasks."
              actionLabel="Add first application"
              onAction={() => {
                setEditingApp(null);
                setAppModalOpen(true);
              }}
            />
          </div>
        ) : (
          <div className="mt-4 flex gap-3 overflow-x-auto pb-2">
            {APPLICATION_STATUSES.map((statusCol) => {
              const colApps = applications.filter((a) => a.status === statusCol);
              return (
                <div
                  key={statusCol}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={() => handleDropApplication(statusCol)}
                  className="flex w-64 shrink-0 flex-col rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3"
                >
                  <div className="mb-2.5 flex items-center justify-between">
                    <Badge tone={APP_STATUS_TONE[statusCol]}>{statusCol}</Badge>
                    <span className="text-[11px] text-[var(--text-muted)]">
                      {colApps.length}
                    </span>
                  </div>

                  <div className="space-y-2.5">
                    {colApps.map((app) => (
                      <Card
                        key={app.id}
                        draggable
                        onDragStart={() => setDraggedAppId(app.id)}
                        className="cursor-grab p-3 active:cursor-grabbing"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <p className="truncate text-xs font-semibold text-[var(--text-primary)]">
                              {app.company_name}
                            </p>
                            <p className="truncate text-[11px] text-[var(--text-secondary)]">
                              {app.job_role}
                            </p>
                          </div>
                          <div className="flex shrink-0 items-center gap-1">
                            <button
                              type="button"
                              onClick={() => {
                                setEditingApp(app);
                                setAppModalOpen(true);
                              }}
                              className="p-0.5 text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                            >
                              <Pencil className="h-3 w-3" />
                            </button>
                            <button
                              type="button"
                              onClick={async () => {
                                const { error } = await removeApplication(app.id);
                                if (!error) toast({ title: 'Application removed', variant: 'info' });
                              }}
                              className="p-0.5 text-[var(--text-muted)] hover:text-[#FB7185]"
                            >
                              <Trash2 className="h-3 w-3" />
                            </button>
                          </div>
                        </div>

                        {(app.interview_date || app.assessment_date || app.deadline) && (
                          <p className="mt-2 text-[10px] text-[var(--text-muted)]">
                            {app.interview_date
                              ? `Interview: ${app.interview_date}`
                              : app.assessment_date
                              ? `Assessment: ${app.assessment_date}`
                              : `Deadline: ${app.deadline}`}
                          </p>
                        )}

                        <div className="mt-2.5 flex items-center justify-between gap-1.5 border-t border-[var(--border-subtle)] pt-2">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingPrepTask(null);
                              setDefaultPrepCategory('Company Research');
                              setDefaultAppId(app.id);
                              setPrepModalOpen(true);
                            }}
                            className="text-[10px] font-medium text-[#34D399] hover:underline"
                          >
                            + Prep Plan
                          </button>
                          <div className="flex items-center gap-1.5">
                            {app.application_url && (
                              <a
                                href={app.application_url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-[#60A5FA]"
                                title="Application link"
                              >
                                <ExternalLink className="h-3 w-3" />
                              </a>
                            )}
                            <select
                              aria-label={`Change ${app.company_name} status`}
                              value={app.status}
                              onChange={(e) =>
                                changeApplicationStatus(
                                  app.id,
                                  e.target.value as ApplicationStatus
                                )
                              }
                              className="rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-1 py-0.5 text-[10px] text-[var(--text-secondary)]"
                            >
                              {APPLICATION_STATUSES.map((s) => (
                                <option key={s} value={s}>
                                  {s}
                                </option>
                              ))}
                            </select>
                          </div>
                        </div>
                      </Card>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </Card>

      {/* Preparation Tasks Section */}
      <Card className="overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-subtle)] p-4 sm:p-5">
          <div>
            <h2 className="text-sm font-semibold text-[var(--text-primary)]">
              Preparation Tasks ({filteredPrepTasks.length})
            </h2>
            <p className="mt-0.5 text-xs text-[var(--text-muted)]">
              Filter by track or company-specific preparation plan
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label="Filter by company plan"
              value={selectedCompanyFilter}
              onChange={(e) => setSelectedCompanyFilter(e.target.value)}
              className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1.5 text-xs text-[var(--text-primary)]"
            >
              <option value="ALL">All Plans</option>
              <option value="GENERAL">General Prep</option>
              {applications.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.company_name}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={() => {
                setEditingPrepTask(null);
                setDefaultPrepCategory(
                  selectedTrackFilter !== 'ALL'
                    ? (selectedTrackFilter as PlacementPrepCategory)
                    : 'Technical Interviews'
                );
                setDefaultAppId(
                  selectedCompanyFilter !== 'ALL' && selectedCompanyFilter !== 'GENERAL'
                    ? selectedCompanyFilter
                    : null
                );
                setPrepModalOpen(true);
              }}
              className="inline-flex items-center gap-1 rounded-lg bg-[#34D399] px-3 py-1.5 text-xs font-semibold text-[#0B0D10]"
            >
              <Plus className="h-3.5 w-3.5" />
              Add Task
            </button>
          </div>
        </div>

        {filteredPrepTasks.length === 0 ? (
          <div className="p-5">
            <EmptyState
              compact
              icon={ListChecks}
              title="No preparation tasks in this view"
              description="Add tasks for Aptitude, System Design, Mock Interviews, or specific companies."
              actionLabel="Add preparation task"
              onAction={() => {
                setEditingPrepTask(null);
                setPrepModalOpen(true);
              }}
            />
          </div>
        ) : (
          <div className="divide-y divide-[var(--border-subtle)]">
            {filteredPrepTasks.map((task) => {
              const linkedApp = task.application_id
                ? appById.get(task.application_id)
                : undefined;

              return (
                <div
                  key={task.id}
                  className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-5"
                >
                  <div className="flex min-w-0 flex-1 items-start gap-3">
                    <button
                      type="button"
                      onClick={() => setPrepTaskCompleted(task.id, !task.completed)}
                      className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded border ${
                        task.completed
                          ? 'border-[#34D399] bg-[#34D399] text-[#0B0D10]'
                          : 'border-[var(--border-strong)]'
                      }`}
                    >
                      {task.completed && <Check className="h-3 w-3" />}
                    </button>
                    <div className="min-w-0">
                      <p
                        className={`text-xs font-medium ${
                          task.completed
                            ? 'text-[var(--text-muted)] line-through'
                            : 'text-[var(--text-primary)]'
                        }`}
                      >
                        {task.title}
                      </p>
                      <div className="mt-1 flex flex-wrap items-center gap-2 text-[11px] text-[var(--text-muted)]">
                        <Badge tone="emerald">{task.category}</Badge>
                        {linkedApp && (
                          <Badge tone="blue">{linkedApp.company_name}</Badge>
                        )}
                        <span>{task.priority}</span>
                        {task.due_date && <span>· Due {task.due_date}</span>}
                      </div>
                      {task.notes && (
                        <p className="mt-1 text-[11px] text-[var(--text-secondary)]">
                          {task.notes}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5">
                    {task.resource_url && (
                      <a
                        href={task.resource_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="rounded p-1.5 text-[#60A5FA] hover:bg-[var(--bg-elevated)]"
                        title="Open resource"
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        setEditingPrepTask(task);
                        setPrepModalOpen(true);
                      }}
                      className="rounded p-1.5 text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => removePrepTask(task.id)}
                      className="rounded p-1.5 text-[var(--text-muted)] hover:text-[#FB7185]"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </Card>

      <ApplicationModal
        open={appModalOpen}
        onClose={() => {
          setAppModalOpen(false);
          setEditingApp(null);
        }}
        editingApp={editingApp}
      />

      <PrepTaskModal
        open={prepModalOpen}
        onClose={() => {
          setPrepModalOpen(false);
          setEditingPrepTask(null);
        }}
        applications={applications}
        defaultCategory={defaultPrepCategory}
        defaultApplicationId={defaultAppId}
        editingTask={editingPrepTask}
      />
    </div>
  );
}
