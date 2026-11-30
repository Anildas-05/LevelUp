import { useState } from 'react';
import {
  AlertCircle,
  CalendarCheck2,
  Check,
  CheckCircle2,
  Code2,
  Flame,
  Loader2,
  Pencil,
  Plus,
  RefreshCw,
  Trophy,
} from 'lucide-react';
import { PageHeader } from '@/components/layout/PageHeader';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { CircularProgress } from '@/components/ui/CircularProgress';
import { Skeleton } from '@/components/ui/Skeleton';
import { DsaHeatmap } from '@/components/dsa/DsaHeatmap';
import { DsaAnalyticsSection } from '@/components/dsa/DsaAnalyticsSection';
import { DsaProblemsTable } from '@/components/dsa/DsaProblemsTable';
import { DsaProblemModal } from '@/components/dsa/DsaProblemModal';
import { DsaProblemDetailModal } from '@/components/dsa/DsaProblemDetailModal';
import { useDsa } from '@/context/DsaContext';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { DsaProblemRecord } from '@/types/levelup';

export function DsaPage() {
  const { isConfigured, user } = useAuth();
  const {
    problems,
    loading,
    error,
    dailyTarget,
    analytics,
    refreshProblems,
    removeProblem,
    updateDailyTarget,
  } = useDsa();
  const { toast } = useToast();

  const [modalOpen, setModalOpen] = useState(false);
  const [editingProblem, setEditingProblem] = useState<DsaProblemRecord | null>(
    null
  );
  const [viewingProblem, setViewingProblem] = useState<DsaProblemRecord | null>(
    null
  );

  const [editingTarget, setEditingTarget] = useState(false);
  const [targetDraft, setTargetDraft] = useState(String(dailyTarget));
  const [savingTarget, setSavingTarget] = useState(false);

  const handleSaveTarget = async () => {
    const parsed = Number(targetDraft);
    if (!Number.isFinite(parsed) || parsed < 1 || parsed > 50) {
      toast({
        title: 'Invalid target',
        description: 'Daily target must be between 1 and 50 problems.',
        variant: 'warning',
      });
      return;
    }

    setSavingTarget(true);
    const { error: targetError } = await updateDailyTarget(parsed);
    setSavingTarget(false);

    if (targetError) {
      toast({
        title: 'Could not save target',
        description: targetError,
        variant: 'warning',
      });
      return;
    }

    setEditingTarget(false);
    toast({
      title: 'Daily DSA target updated',
      description: `Target set to ${Math.round(parsed)} problems/day.`,
      variant: 'success',
    });
  };

  const handleDeleteFromTable = async (problem: DsaProblemRecord) => {
    const { error: delError } = await removeProblem(problem.id);
    if (delError) {
      toast({
        title: 'Delete failed',
        description: delError,
        variant: 'warning',
      });
      return;
    }
    toast({
      title: 'Problem deleted',
      description: problem.title,
      variant: 'info',
    });
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="DSA Progress"
        description="Track coding streaks, daily targets, topic mastery, and your 365-day consistency heatmap."
        badge="Blue Pillar"
        badgeTone="blue"
        actions={
          <>
            <button
              type="button"
              onClick={refreshProblems}
              disabled={loading}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] px-2.5 py-1.5 text-xs font-medium text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)] disabled:opacity-50"
              title="Refresh DSA data"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
              <span className="hidden sm:inline">Refresh</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setEditingProblem(null);
                setModalOpen(true);
              }}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#60A5FA] px-3 py-1.5 text-xs font-semibold text-[#0B0D10] transition-opacity hover:opacity-90"
            >
              <Plus className="h-3.5 w-3.5" />
              Add DSA Problem
            </button>
          </>
        }
      />

      {!isConfigured || !user ? (
        <Card className="flex items-start gap-2.5 border-[#FBBF24]/30 bg-[#FBBF24]/8 p-3.5 text-xs text-[#FBBF24]">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>
            Connect Supabase in <code className="font-mono">.env</code> and sign in to persist DSA problems, streaks, and daily targets to PostgreSQL.
          </span>
        </Card>
      ) : null}

      {error && (
        <Card className="flex items-center justify-between gap-3 border-[#FB7185]/30 bg-[#FB7185]/10 p-3.5 text-xs text-[#FB7185]">
          <span>Failed to load DSA records: {error}</span>
          <button
            type="button"
            onClick={refreshProblems}
            className="rounded border border-[#FB7185]/40 px-2.5 py-1 font-medium hover:bg-[#FB7185]/10"
          >
            Retry
          </button>
        </Card>
      )}

      {/* Subtle Daily Goal Celebration */}
      {analytics.dailyGoalMetToday && (
        <Card className="animate-quote-fade flex flex-wrap items-center justify-between gap-2 border-[#34D399]/35 bg-[#34D399]/8 px-4 py-3">
          <div className="flex items-center gap-2.5">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-[#34D399]" />
            <p className="text-xs font-medium text-[var(--text-primary)]">
              Daily DSA target achieved — {analytics.solvedToday} of {dailyTarget}{' '}
              problem{dailyTarget === 1 ? '' : 's'} solved today.
            </p>
          </div>
          <Badge tone="emerald">Goal Complete</Badge>
        </Card>
      )}

      {loading && problems.length === 0 ? (
        <div className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Skeleton className="h-28" />
            <Skeleton className="h-28" />
            <Skeleton className="h-28" />
            <Skeleton className="h-28" />
          </div>
          <Skeleton className="h-52" />
        </div>
      ) : (
        <>
          {/* Daily Target & Core Header Metrics */}
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
            <Card className="flex flex-col justify-between p-4 sm:p-5 lg:col-span-2">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-4">
                  <CircularProgress
                    value={analytics.dailyGoalProgressPercent}
                    size={78}
                    strokeWidth={7}
                    color={
                      analytics.dailyGoalMetToday
                        ? 'var(--accent-emerald)'
                        : 'var(--accent-blue)'
                    }
                    label="Today"
                  />
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="text-xs font-medium tracking-wider text-[var(--text-muted)] uppercase">
                        Daily Target
                      </p>
                      {!editingTarget && (
                        <button
                          type="button"
                          onClick={() => {
                            setTargetDraft(String(dailyTarget));
                            setEditingTarget(true);
                          }}
                          className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[11px] text-[var(--text-muted)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)]"
                          title="Edit daily target"
                        >
                          <Pencil className="h-3 w-3" />
                          Edit
                        </button>
                      )}
                    </div>

                    {editingTarget ? (
                      <div className="mt-1.5 flex items-center gap-2">
                        <input
                          type="number"
                          min={1}
                          max={50}
                          value={targetDraft}
                          onChange={(e) => setTargetDraft(e.target.value)}
                          className="w-20 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1 text-xs text-[var(--text-primary)] focus:outline-none"
                        />
                        <button
                          type="button"
                          disabled={savingTarget}
                          onClick={handleSaveTarget}
                          className="inline-flex items-center gap-1 rounded-lg bg-[#34D399] px-2.5 py-1 text-xs font-semibold text-[#0B0D10] disabled:opacity-60"
                        >
                          {savingTarget ? (
                            <Loader2 className="h-3 w-3 animate-spin" />
                          ) : (
                            <Check className="h-3 w-3" />
                          )}
                          Save
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingTarget(false)}
                          className="rounded-lg border border-[var(--border-subtle)] px-2 py-1 text-xs text-[var(--text-muted)]"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <h2 className="mt-1 text-lg font-semibold text-[var(--text-primary)]">
                        {analytics.solvedToday} / {dailyTarget} problems solved today
                      </h2>
                    )}
                    <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
                      {analytics.dailyGoalMetToday
                        ? 'Target reached for today. Keep your streak moving.'
                        : `${Math.max(0, dailyTarget - analytics.solvedToday)} more to hit today’s goal.`}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-4 border-t border-[var(--border-subtle)] pt-3 sm:border-t-0 sm:border-l sm:pt-0 sm:pl-6">
                  <div>
                    <div className="flex items-center gap-1 text-[11px] text-[var(--text-muted)]">
                      <Flame className="h-3.5 w-3.5 text-[#FBBF24]" />
                      <span>Streak</span>
                    </div>
                    <p className="mt-1 text-base font-semibold text-[var(--text-primary)]">
                      {analytics.currentStreak}d
                    </p>
                  </div>
                  <div>
                    <div className="flex items-center gap-1 text-[11px] text-[var(--text-muted)]">
                      <Trophy className="h-3.5 w-3.5 text-[#34D399]" />
                      <span>Longest</span>
                    </div>
                    <p className="mt-1 text-base font-semibold text-[var(--text-primary)]">
                      {analytics.longestStreak}d
                    </p>
                  </div>
                  <div>
                    <div className="flex items-center gap-1 text-[11px] text-[var(--text-muted)]">
                      <CalendarCheck2 className="h-3.5 w-3.5 text-[#60A5FA]" />
                      <span>Active</span>
                    </div>
                    <p className="mt-1 text-base font-semibold text-[var(--text-primary)]">
                      {analytics.activeDays}d
                    </p>
                  </div>
                </div>
              </div>
            </Card>

            {/* Difficulty & Period Snapshot */}
            <Card className="grid grid-cols-2 gap-3 p-4 sm:p-5">
              <div>
                <p className="text-[11px] text-[var(--text-muted)]">Total Solved</p>
                <p className="mt-1 flex items-center gap-1.5 text-xl font-semibold text-[var(--text-primary)]">
                  <Code2 className="h-4 w-4 text-[#60A5FA]" />
                  {analytics.total}
                </p>
              </div>
              <div>
                <p className="text-[11px] text-[var(--text-muted)]">This Week / Month</p>
                <p className="mt-1 text-xl font-semibold text-[var(--text-primary)]">
                  {analytics.solvedThisWeek}
                  <span className="text-xs font-normal text-[var(--text-muted)]">
                    {' '}
                    / {analytics.solvedThisMonth}
                  </span>
                </p>
              </div>
              <div className="col-span-2 grid grid-cols-3 gap-2 border-t border-[var(--border-subtle)] pt-3">
                <div>
                  <p className="text-[11px] text-[#34D399]">Easy</p>
                  <p className="text-sm font-semibold text-[var(--text-primary)]">
                    {analytics.easy}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] text-[#FBBF24]">Medium</p>
                  <p className="text-sm font-semibold text-[var(--text-primary)]">
                    {analytics.medium}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] text-[#FB7185]">Hard</p>
                  <p className="text-sm font-semibold text-[var(--text-primary)]">
                    {analytics.hard}
                  </p>
                </div>
              </div>
            </Card>
          </div>

          {/* 365-Day Contribution Heatmap */}
          <DsaHeatmap analytics={analytics} />

          {/* Analytics Charts & Topic Mastery */}
          <DsaAnalyticsSection
            analytics={analytics}
            dailyTarget={dailyTarget}
          />

          {/* Recent Problems Table */}
          <DsaProblemsTable
            problems={problems}
            onAdd={() => {
              setEditingProblem(null);
              setModalOpen(true);
            }}
            onView={(problem) => setViewingProblem(problem)}
            onEdit={(problem) => {
              setEditingProblem(problem);
              setModalOpen(true);
            }}
            onDelete={handleDeleteFromTable}
          />
        </>
      )}

      {/* Add / Edit Modal */}
      <DsaProblemModal
        open={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setEditingProblem(null);
        }}
        editingProblem={editingProblem}
      />

      {/* View Detail Modal */}
      <DsaProblemDetailModal
        problem={viewingProblem}
        onClose={() => setViewingProblem(null)}
        onEdit={(problem) => {
          setEditingProblem(problem);
          setModalOpen(true);
        }}
        onDelete={async (id) => {
          const { error: delErr } = await removeProblem(id);
          if (delErr) {
            toast({ title: 'Delete failed', description: delErr, variant: 'warning' });
          } else {
            toast({ title: 'Problem deleted', variant: 'info' });
            setViewingProblem(null);
          }
        }}
      />
    </div>
  );
}
