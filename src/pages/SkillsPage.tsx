import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  ArrowUpRight,
  BarChart3,
  BookOpen,
  Check,
  Clock,
  Flame,
  Layers,
  Loader2,
  Pencil,
  Plus,
  RefreshCw,
  Trash2,
} from 'lucide-react';
import { PageHeader } from '@/components/layout/PageHeader';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { CircularProgress } from '@/components/ui/CircularProgress';
import { EmptyState } from '@/components/ui/EmptyState';
import { Skeleton } from '@/components/ui/Skeleton';
import { SkillModal } from '@/components/skills/SkillModal';
import { LearningSessionSection } from '@/components/skills/LearningSessionSection';
import { SkillsAnalyticsSection } from '@/components/skills/SkillsAnalyticsSection';
import { useSkills } from '@/context/SkillsContext';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { SkillRecord } from '@/types/levelup';

type SkillsTab = 'roadmaps' | 'session' | 'analytics';

export function SkillsPage() {
  const { isConfigured, user } = useAuth();
  const {
    skills,
    topics,
    loading,
    error,
    analytics,
    refreshSkills,
    removeSkill,
    updateWeeklyGoal,
  } = useSkills();
  const { toast } = useToast();

  const [activeTab, setActiveTab] = useState<SkillsTab>('roadmaps');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingSkill, setEditingSkill] = useState<SkillRecord | null>(null);

  const [editingGoal, setEditingGoal] = useState(false);
  const [goalDraft, setGoalDraft] = useState(String(analytics.weeklyLearningGoal));
  const [savingGoal, setSavingGoal] = useState(false);

  const handleSaveGoal = async () => {
    const parsed = Number(goalDraft);
    if (!Number.isFinite(parsed) || parsed < 1 || parsed > 168) {
      toast({
        title: 'Invalid goal',
        description: 'Weekly learning goal must be between 1 and 168 hours.',
        variant: 'warning',
      });
      return;
    }

    setSavingGoal(true);
    const { error: err } = await updateWeeklyGoal(parsed);
    setSavingGoal(false);

    if (err) {
      toast({ title: 'Could not update goal', description: err, variant: 'warning' });
      return;
    }

    setEditingGoal(false);
    toast({ title: 'Weekly learning goal updated', variant: 'success' });
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Skills & Roadmaps"
        description="Organize technical roadmaps, track study hours, and build lasting knowledge."
        badge="Violet Pillar"
        badgeTone="violet"
        actions={
          <>
            <button
              type="button"
              onClick={refreshSkills}
              disabled={loading}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] px-2.5 py-1.5 text-xs font-medium text-[var(--text-secondary)]"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
              <span className="hidden sm:inline">Refresh</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('session')}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-1.5 text-xs font-medium text-[var(--text-primary)]"
            >
              <BookOpen className="h-3.5 w-3.5 text-[#A78BFA]" />
              Study Session
            </button>
            <button
              type="button"
              onClick={() => {
                setEditingSkill(null);
                setModalOpen(true);
              }}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#A78BFA] px-3 py-1.5 text-xs font-semibold text-[#0B0D10]"
            >
              <Plus className="h-3.5 w-3.5" />
              New Skill
            </button>
          </>
        }
      />

      {!isConfigured || !user ? (
        <Card className="flex items-start gap-2.5 border-[#FBBF24]/30 bg-[#FBBF24]/8 p-3.5 text-xs text-[#FBBF24]">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>
            Connect Supabase in <code className="font-mono">.env</code> and sign in to persist skills, interactive roadmaps, resources, and study logs.
          </span>
        </Card>
      ) : null}

      {error && (
        <Card className="p-3.5 text-xs text-[#FB7185] border-[#FB7185]/30 bg-[#FB7185]/10">
          Failed to load skills: {error}
        </Card>
      )}

      {/* Skills Dashboard Header */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <Card className="flex flex-col justify-between p-4 sm:p-5 lg:col-span-2">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-4">
              <CircularProgress
                value={analytics.weeklyGoalProgressPercent}
                size={78}
                strokeWidth={7}
                color="var(--accent-violet)"
                label="Week"
              />
              <div>
                <div className="flex items-center gap-2">
                  <p className="text-xs font-medium tracking-wider text-[var(--text-muted)] uppercase">
                    Weekly Learning Goal
                  </p>
                  {!editingGoal && (
                    <button
                      type="button"
                      onClick={() => {
                        setGoalDraft(String(analytics.weeklyLearningGoal));
                        setEditingGoal(true);
                      }}
                      className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[11px] text-[var(--text-muted)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)]"
                    >
                      <Pencil className="h-3 w-3" />
                      Edit
                    </button>
                  )}
                </div>

                {editingGoal ? (
                  <div className="mt-1.5 flex items-center gap-2">
                    <input
                      type="number"
                      min={1}
                      max={168}
                      value={goalDraft}
                      onChange={(e) => setGoalDraft(e.target.value)}
                      className="w-20 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1 text-xs text-[var(--text-primary)]"
                    />
                    <button
                      type="button"
                      disabled={savingGoal}
                      onClick={handleSaveGoal}
                      className="inline-flex items-center gap-1 rounded-lg bg-[#34D399] px-2.5 py-1 text-xs font-semibold text-[#0B0D10]"
                    >
                      {savingGoal ? (
                        <Loader2 className="h-3 w-3 animate-spin" />
                      ) : (
                        <Check className="h-3 w-3" />
                      )}
                      Save
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingGoal(false)}
                      className="rounded-lg border border-[var(--border-subtle)] px-2 py-1 text-xs text-[var(--text-muted)]"
                    >
                      Cancel
                    </button>
                  </div>
                ) : (
                  <h2 className="mt-1 text-lg font-semibold text-[var(--text-primary)]">
                    {analytics.weeklyLearningHours}h / {analytics.weeklyLearningGoal}h this week
                  </h2>
                )}
                <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
                  {analytics.totalLearningHours} total hours logged across all skills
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
                  {analytics.currentLearningStreak}d
                </p>
              </div>
              <div>
                <div className="flex items-center gap-1 text-[11px] text-[var(--text-muted)]">
                  <Layers className="h-3.5 w-3.5 text-[#A78BFA]" />
                  <span>Active</span>
                </div>
                <p className="mt-1 text-base font-semibold text-[var(--text-primary)]">
                  {analytics.activeSkillsCount}
                </p>
              </div>
              <div>
                <div className="flex items-center gap-1 text-[11px] text-[var(--text-muted)]">
                  <Clock className="h-3.5 w-3.5 text-[#34D399]" />
                  <span>Done</span>
                </div>
                <p className="mt-1 text-base font-semibold text-[var(--text-primary)]">
                  {analytics.completedSkillsCount}
                </p>
              </div>
            </div>
          </div>
        </Card>

        <Card className="grid grid-cols-2 gap-3 p-4 sm:p-5">
          <div>
            <p className="text-[11px] text-[var(--text-muted)]">In Progress</p>
            <p className="mt-1 text-2xl font-semibold text-[var(--text-primary)]">
              {analytics.inProgressSkillsCount}
            </p>
          </div>
          <div>
            <p className="text-[11px] text-[var(--text-muted)]">Total Hours</p>
            <p className="mt-1 text-2xl font-semibold text-[#A78BFA]">
              {analytics.totalLearningHours}h
            </p>
          </div>
          <div className="col-span-2 border-t border-[var(--border-subtle)] pt-3 text-xs text-[var(--text-secondary)]">
            Roadmap topics: {analytics.completedTopicsCount} / {analytics.totalTopicsCount} completed
          </div>
        </Card>
      </div>

      {/* Sub-navigation Tabs */}
      <div className="flex flex-wrap items-center gap-1.5 border-b border-[var(--border-subtle)] pb-3">
        {(
          [
            { id: 'roadmaps', label: 'Skills & Roadmaps', icon: Layers },
            { id: 'session', label: 'Learning Session', icon: BookOpen },
            { id: 'analytics', label: 'Learning Analytics', icon: BarChart3 },
          ] as const
        ).map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                isActive
                  ? 'bg-[var(--bg-elevated)] text-[var(--text-primary)] shadow-[inset_0_0_0_1px_var(--border-subtle)]'
                  : 'text-[var(--text-secondary)] hover:bg-[var(--bg-card)] hover:text-[var(--text-primary)]'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {activeTab === 'roadmaps' && (
        loading && skills.length === 0 ? (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <Skeleton className="h-40" />
            <Skeleton className="h-40" />
          </div>
        ) : skills.length === 0 ? (
          <EmptyState
            icon={Layers}
            title="No skills or roadmaps yet"
            description="Create a skill (like MERN Stack, System Design, or Generative AI) to build a connected visual roadmap and log study sessions."
            actionLabel="Create first skill"
            onAction={() => {
              setEditingSkill(null);
              setModalOpen(true);
            }}
          />
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {skills.map((skill) => {
              const skillTopicCount = topics.filter(
                (t) => t.skill_id === skill.id
              ).length;
              const skillDoneCount = topics.filter(
                (t) => t.skill_id === skill.id && t.completed
              ).length;

              return (
                <Card key={skill.id} interactive className="flex flex-col justify-between p-5">
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge tone="violet">{skill.category}</Badge>
                        <Badge tone={skill.status === 'Completed' ? 'emerald' : 'neutral'}>
                          {skill.current_level} → {skill.target_level}
                        </Badge>
                      </div>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingSkill(skill);
                            setModalOpen(true);
                          }}
                          className="rounded p-1 text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={async () => {
                            const { error: err } = await removeSkill(skill.id);
                            if (!err) toast({ title: 'Skill deleted', variant: 'info' });
                          }}
                          className="rounded p-1 text-[var(--text-muted)] hover:text-[#FB7185]"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>

                    <Link
                      to={`/skills/${skill.id}`}
                      className="mt-3 flex items-center gap-1.5 text-sm font-semibold text-[var(--text-primary)] hover:text-[#A78BFA]"
                    >
                      <span>{skill.name}</span>
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </Link>

                    <p className="mt-1 text-xs text-[var(--text-muted)]">
                      {skillTopicCount > 0
                        ? `${skillDoneCount}/${skillTopicCount} roadmap topics completed`
                        : 'Click to build roadmap modules & topics'}
                    </p>
                  </div>

                  <div className="mt-4">
                    <div className="mb-1.5 flex items-center justify-between text-[11px] text-[var(--text-muted)]">
                      <span>{skill.learning_hours}h logged</span>
                      <span>{skill.progress}%</span>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--bg-elevated)]">
                      <div
                        className="h-full rounded-full bg-[#A78BFA]"
                        style={{ width: `${skill.progress}%` }}
                      />
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        )
      )}

      {activeTab === 'session' && <LearningSessionSection />}

      {activeTab === 'analytics' && (
        <SkillsAnalyticsSection analytics={analytics} skills={skills} />
      )}

      <SkillModal
        open={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setEditingSkill(null);
        }}
        editingSkill={editingSkill}
      />
    </div>
  );
}
