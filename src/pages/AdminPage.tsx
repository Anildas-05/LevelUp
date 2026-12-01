import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Award,
  BarChart3,
  Layers,
  Loader2,
  MessageSquare,
  Pencil,
  Plus,
  RefreshCw,
  Save,
  Search,
  Settings,
  ShieldCheck,
  Sparkles,
  Trash2,
  Users,
} from 'lucide-react';
import { PageHeader } from '@/components/layout/PageHeader';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Modal } from '@/components/ui/Modal';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import {
  AchievementDefRow,
  AdminBundle,
  adminCreateAchievementDef,
  adminCreateQuote,
  adminCreateTemplate,
  adminDeleteAchievementDef,
  adminDeleteQuote,
  adminDeleteTemplate,
  AdminQuoteRow,
  adminSaveAppSettings,
  adminSetUserRole,
  adminToggleAchievementDef,
  adminToggleTemplateActive,
  adminUpdateFeedback,
  adminUpdateQuote,
  fetchAdminBundle,
  FeedbackRow,
} from '@/services/adminService';
import { AppRole, QuoteCategory } from '@/types/levelup';

type AdminTab =
  | 'overview'
  | 'users'
  | 'quotes'
  | 'templates'
  | 'achievements'
  | 'feedback'
  | 'settings';

const QUOTE_CATEGORIES: QuoteCategory[] = [
  'Discipline',
  'Coding',
  'Fitness',
  'Career',
  'Learning',
  'Growth',
  'Resilience',
  'General',
];

export function AdminPage() {
  const { user, refreshAccountData } = useAuth();
  const { toast } = useToast();

  const [tab, setTab] = useState<AdminTab>('overview');
  const [bundle, setBundle] = useState<AdminBundle | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Quotes state
  const [quoteSearch, setQuoteSearch] = useState('');
  const [quoteCatFilter, setQuoteCatFilter] = useState<string>('ALL');
  const [quoteModalOpen, setQuoteModalOpen] = useState(false);
  const [editingQuote, setEditingQuote] = useState<AdminQuoteRow | null>(null);
  const [qText, setQText] = useState('');
  const [qAuthor, setQAuthor] = useState('LevelUp Bro reminder');
  const [qCategory, setQCategory] = useState<QuoteCategory>('Discipline');
  const [qActive, setQActive] = useState(true);

  // Template form state
  const [tplType, setTplType] = useState<'default' | 'workout' | 'skill_roadmap'>('workout');
  const [tplName, setTplName] = useState('');
  const [tplDesc, setTplDesc] = useState('');

  // Achievement form state
  const [achCode, setAchCode] = useState('');
  const [achTitle, setAchTitle] = useState('');
  const [achDesc, setAchDesc] = useState('');
  const [achCat, setAchCat] =
    useState<AchievementDefRow['category']>('Consistency');
  const [achMetric, setAchMetric] = useState('dsa_total');
  const [achThreshold, setAchThreshold] = useState(10);

  // Global app settings state
  const [maintMode, setMaintMode] = useState(false);
  const [allowSignups, setAllowSignups] = useState(true);
  const [defDsaTarget, setDefDsaTarget] = useState(4);
  const [defStudyHours, setDefStudyHours] = useState(12);
  const [bannerText, setBannerText] = useState('');
  const [savingAppCfg, setSavingAppCfg] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    const res = await fetchAdminBundle();
    if (res.error) {
      setError(res.error);
    } else {
      setBundle(res.data);
      if (res.data.appSettings) {
        setMaintMode(res.data.appSettings.maintenance_mode);
        setAllowSignups(res.data.appSettings.allow_public_signups);
        setDefDsaTarget(res.data.appSettings.default_daily_dsa_target);
        setDefStudyHours(Number(res.data.appSettings.default_weekly_learning_hours));
        setBannerText(res.data.appSettings.announcement_banner || '');
      }
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const filteredQuotes = useMemo(() => {
    const list = bundle?.quotes ?? [];
    const q = quoteSearch.trim().toLowerCase();
    return list.filter((item) => {
      if (quoteCatFilter !== 'ALL' && item.category !== quoteCatFilter) return false;
      if (!q) return true;
      return (
        item.quote_text.toLowerCase().includes(q) ||
        item.author.toLowerCase().includes(q)
      );
    });
  }, [bundle?.quotes, quoteSearch, quoteCatFilter]);

  const openQuoteModal = (quote?: AdminQuoteRow) => {
    if (quote) {
      setEditingQuote(quote);
      setQText(quote.quote_text);
      setQAuthor(quote.author);
      setQCategory(quote.category);
      setQActive(quote.is_active);
    } else {
      setEditingQuote(null);
      setQText('');
      setQAuthor('LevelUp Bro reminder');
      setQCategory('Discipline');
      setQActive(true);
    }
    setQuoteModalOpen(true);
  };

  const handleSaveQuote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    const res = editingQuote
      ? await adminUpdateQuote(editingQuote.id, {
          quote_text: qText,
          author: qAuthor,
          category: qCategory,
          is_active: qActive,
        })
      : await adminCreateQuote({
          quote_text: qText,
          author: qAuthor,
          category: qCategory,
          is_active: qActive,
          created_by: user.id,
        });

    if (res.error) {
      toast({ title: 'Quote error', description: res.error, variant: 'warning' });
      return;
    }

    setQuoteModalOpen(false);
    toast({
      title: editingQuote ? 'Quote updated' : 'Quote added',
      variant: 'success',
    });
    await loadData();
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Owner & Admin Console"
        description="Server-verified administration for users, roles, motivational quotes, templates, feedback, and platform settings."
        badge="Admin Verified"
        badgeTone="emerald"
        actions={
          <button
            type="button"
            onClick={loadData}
            disabled={loading}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] px-3 py-1.5 text-xs font-medium text-[var(--text-primary)]"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        }
      />

      {error && (
        <Card className="border-[#FB7185]/30 bg-[#FB7185]/10 p-4 text-xs text-[#FB7185]">
          Admin RPC error: {error}
        </Card>
      )}

      {/* Admin Sub-Navigation */}
      <div className="flex flex-wrap gap-1.5 border-b border-[var(--border-subtle)] pb-3">
        {(
          [
            { id: 'overview', label: 'Overview', icon: BarChart3 },
            { id: 'quotes', label: 'Quotes', icon: Sparkles },
            { id: 'users', label: 'Users & Roles', icon: Users },
            { id: 'templates', label: 'Templates', icon: Layers },
            { id: 'achievements', label: 'Achievements', icon: Award },
            { id: 'feedback', label: 'Feedback', icon: MessageSquare },
            { id: 'settings', label: 'App Settings', icon: Settings },
          ] as const
        ).map((item) => {
          const Icon = item.icon;
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                active
                  ? 'bg-[var(--bg-elevated)] text-[var(--text-primary)] shadow-[inset_0_0_0_1px_var(--border-subtle)]'
                  : 'text-[var(--text-secondary)] hover:bg-[var(--bg-card)] hover:text-[var(--text-primary)]'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: OVERVIEW & PLATFORM ANALYTICS */}
      {tab === 'overview' && bundle && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            <Card className="p-4">
              <p className="text-[11px] text-[var(--text-muted)]">Total Users</p>
              <p className="mt-1 text-2xl font-semibold">{bundle.overview.total_users}</p>
              <p className="text-[11px] text-[#34D399]">
                {bundle.overview.total_admins} admin(s)
              </p>
            </Card>
            <Card className="p-4">
              <p className="text-[11px] text-[var(--text-muted)]">DSA Solved</p>
              <p className="mt-1 text-2xl font-semibold text-[#60A5FA]">
                {bundle.overview.total_dsa_problems}
              </p>
            </Card>
            <Card className="p-4">
              <p className="text-[11px] text-[var(--text-muted)]">Workouts Logged</p>
              <p className="mt-1 text-2xl font-semibold text-[#FB7185]">
                {bundle.overview.total_workouts}
              </p>
            </Card>
            <Card className="p-4">
              <p className="text-[11px] text-[var(--text-muted)]">Projects & Skills</p>
              <p className="mt-1 text-2xl font-semibold text-[#FBBF24]">
                {bundle.overview.total_projects} / {bundle.overview.total_skills}
              </p>
            </Card>
            <Card className="p-4">
              <p className="text-[11px] text-[var(--text-muted)]">Active Quotes</p>
              <p className="mt-1 text-2xl font-semibold text-[#A78BFA]">
                {bundle.overview.active_quotes}
                <span className="text-xs font-normal text-[var(--text-muted)]">
                  {' '}
                  / {bundle.overview.total_quotes}
                </span>
              </p>
            </Card>
          </div>

          <Card className="p-5">
            <div className="flex items-center gap-2 text-sm font-semibold">
              <ShieldCheck className="h-4 w-4 text-[#34D399]" />
              <span>Platform Activity & Security Posture</span>
            </div>
            <p className="mt-1.5 text-xs text-[var(--text-secondary)]">
              Total study time logged platform-wide:{' '}
              <strong>
                {(bundle.overview.total_learning_minutes / 60).toFixed(1)} hours
              </strong>{' '}
              · Open user feedback items:{' '}
              <strong>{bundle.overview.open_feedback}</strong>. All admin RPCs enforce{' '}
              <code className="font-mono">public.is_admin(auth.uid())</code> inside PostgreSQL.
            </p>
          </Card>
        </div>
      )}

      {/* TAB 2: MOTIVATIONAL QUOTES MANAGEMENT */}
      {tab === 'quotes' && bundle && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-1 flex-wrap items-center gap-2">
              <div className="flex min-w-[220px] items-center gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] px-3 py-1.5">
                <Search className="h-3.5 w-3.5 text-[var(--text-muted)]" />
                <input
                  type="text"
                  value={quoteSearch}
                  onChange={(e) => setQuoteSearch(e.target.value)}
                  placeholder="Search quote or author..."
                  className="w-full bg-transparent text-xs text-[var(--text-primary)] focus:outline-none"
                />
              </div>
              <select
                value={quoteCatFilter}
                onChange={(e) => setQuoteCatFilter(e.target.value)}
                className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] px-2.5 py-1.5 text-xs text-[var(--text-primary)]"
              >
                <option value="ALL">All Categories</option>
                {QUOTE_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              onClick={() => openQuoteModal()}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#34D399] px-3 py-1.5 text-xs font-semibold text-[#0B0D10]"
            >
              <Plus className="h-3.5 w-3.5" />
              Add Quote
            </button>
          </div>

          <Card className="divide-y divide-[var(--border-subtle)] overflow-hidden">
            {filteredQuotes.map((q) => (
              <div
                key={q.id}
                className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-5"
              >
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-medium text-[var(--text-primary)]">
                    “{q.quote_text}”
                  </p>
                  <div className="mt-1 flex flex-wrap items-center gap-2 text-[11px] text-[var(--text-muted)]">
                    <span>— {q.author}</span>
                    <Badge tone="blue">{q.category}</Badge>
                    <Badge tone={q.is_active ? 'emerald' : 'neutral'}>
                      {q.is_active ? 'Active' : 'Disabled'}
                    </Badge>
                  </div>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={async () => {
                      await adminUpdateQuote(q.id, {
                        quote_text: q.quote_text,
                        author: q.author,
                        category: q.category,
                        is_active: !q.is_active,
                      });
                      await loadData();
                    }}
                    className="rounded border border-[var(--border-subtle)] px-2 py-1 text-[11px] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                  >
                    {q.is_active ? 'Disable' : 'Activate'}
                  </button>
                  <button
                    type="button"
                    onClick={() => openQuoteModal(q)}
                    className="rounded p-1.5 text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      await adminDeleteQuote(q.id);
                      toast({ title: 'Quote deleted', variant: 'info' });
                      await loadData();
                    }}
                    className="rounded p-1.5 text-[var(--text-muted)] hover:text-[#FB7185]"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </Card>
        </div>
      )}

      {/* TAB 3: USERS & ROLES */}
      {tab === 'users' && bundle && (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[11px] text-[var(--text-muted)]">
                  <th className="px-4 py-3">User</th>
                  <th className="px-4 py-3">Activity</th>
                  <th className="px-4 py-3">Joined</th>
                  <th className="px-4 py-3 text-right">Role</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)]">
                {bundle.users.map((u) => (
                  <tr key={u.user_id}>
                    <td className="px-4 py-3">
                      <p className="font-medium text-[var(--text-primary)]">
                        {u.full_name || u.username || 'Member'}
                      </p>
                      <p className="text-[11px] text-[var(--text-muted)]">{u.email}</p>
                    </td>
                    <td className="px-4 py-3 text-[11px] text-[var(--text-secondary)]">
                      DSA: {u.dsa_count} · Workouts: {u.workouts_count} · Projects:{' '}
                      {u.projects_count} · Skills: {u.skills_count}
                    </td>
                    <td className="px-4 py-3 text-[var(--text-muted)]">
                      {u.created_at.slice(0, 10)}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <select
                        value={u.role}
                        onChange={async (e) => {
                          const nextRole = e.target.value as AppRole;
                          const { error: err } = await adminSetUserRole(
                            u.user_id,
                            nextRole
                          );
                          if (err) {
                            toast({
                              title: 'Role update blocked',
                              description: err,
                              variant: 'warning',
                            });
                          } else {
                            toast({ title: 'User role updated', variant: 'success' });
                            await Promise.all([loadData(), refreshAccountData()]);
                          }
                        }}
                        className="rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 py-1 text-xs text-[var(--text-primary)]"
                      >
                        <option value="user">user</option>
                        <option value="admin">admin</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* TAB 4: TEMPLATES */}
      {tab === 'templates' && bundle && (
        <div className="space-y-4">
          <Card className="p-4">
            <h2 className="text-sm font-semibold">Add Template</h2>
            <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-4">
              <select
                value={tplType}
                onChange={(e) =>
                  setTplType(
                    e.target.value as 'default' | 'workout' | 'skill_roadmap'
                  )
                }
                className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1.5 text-xs"
              >
                <option value="default">Default Template</option>
                <option value="workout">Workout Template</option>
                <option value="skill_roadmap">Skill Roadmap Template</option>
              </select>
              <input
                type="text"
                value={tplName}
                onChange={(e) => setTplName(e.target.value)}
                placeholder="Template name"
                className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs"
              />
              <input
                type="text"
                value={tplDesc}
                onChange={(e) => setTplDesc(e.target.value)}
                placeholder="Description"
                className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs"
              />
              <button
                type="button"
                onClick={async () => {
                  if (!user) return;
                  const { error: err } = await adminCreateTemplate({
                    template_type: tplType,
                    name: tplName,
                    description: tplDesc,
                    created_by: user.id,
                  });
                  if (!err) {
                    setTplName('');
                    setTplDesc('');
                    toast({ title: 'Template created', variant: 'success' });
                    await loadData();
                  }
                }}
                className="rounded-lg bg-[#34D399] px-3 py-1.5 text-xs font-semibold text-[#0B0D10]"
              >
                Add Template
              </button>
            </div>
          </Card>

          <Card className="divide-y divide-[var(--border-subtle)] overflow-hidden">
            {bundle.templates.map((t) => (
              <div key={t.id} className="flex items-center justify-between gap-3 px-4 py-3">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold">{t.name}</span>
                    <Badge tone="violet">{t.template_type}</Badge>
                    <Badge tone={t.is_active ? 'emerald' : 'neutral'}>
                      {t.is_active ? 'Active' : 'Inactive'}
                    </Badge>
                  </div>
                  <p className="mt-0.5 text-[11px] text-[var(--text-muted)]">
                    {t.description}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={async () => {
                      await adminToggleTemplateActive(t.id, !t.is_active);
                      await loadData();
                    }}
                    className="rounded border border-[var(--border-subtle)] px-2 py-1 text-[11px]"
                  >
                    {t.is_active ? 'Disable' : 'Enable'}
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      await adminDeleteTemplate(t.id);
                      await loadData();
                    }}
                    className="text-[var(--text-muted)] hover:text-[#FB7185]"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </Card>
        </div>
      )}

      {/* TAB 5: ACHIEVEMENTS MANAGEMENT */}
      {tab === 'achievements' && bundle && (
        <div className="space-y-4">
          <Card className="p-4">
            <h2 className="text-sm font-semibold">Add Achievement Definition</h2>
            <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-6">
              <input
                type="text"
                value={achCode}
                onChange={(e) => setAchCode(e.target.value)}
                placeholder="code (e.g. dsa_100)"
                className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1.5 text-xs"
              />
              <input
                type="text"
                value={achTitle}
                onChange={(e) => setAchTitle(e.target.value)}
                placeholder="Title"
                className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1.5 text-xs"
              />
              <input
                type="text"
                value={achDesc}
                onChange={(e) => setAchDesc(e.target.value)}
                placeholder="Description"
                className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1.5 text-xs"
              />
              <select
                value={achCat}
                onChange={(e) =>
                  setAchCat(e.target.value as AchievementDefRow['category'])
                }
                className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 py-1.5 text-xs"
              >
                <option value="DSA">DSA</option>
                <option value="Fitness">Fitness</option>
                <option value="Projects">Projects</option>
                <option value="Skills">Skills</option>
                <option value="Consistency">Consistency</option>
                <option value="General">General</option>
              </select>
              <select
                value={achMetric}
                onChange={(e) => setAchMetric(e.target.value)}
                className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 py-1.5 text-xs"
              >
                <option value="dsa_total">dsa_total</option>
                <option value="dsa_longest_streak">dsa_longest_streak</option>
                <option value="workouts_total">workouts_total</option>
                <option value="projects_completed">projects_completed</option>
                <option value="learning_hours_total">learning_hours_total</option>
                <option value="global_longest_streak">global_longest_streak</option>
              </select>
              <div className="flex gap-2">
                <input
                  type="number"
                  min={1}
                  value={achThreshold}
                  onChange={(e) => setAchThreshold(Number(e.target.value))}
                  className="w-16 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 py-1.5 text-xs"
                />
                <button
                  type="button"
                  onClick={async () => {
                    const { error: err } = await adminCreateAchievementDef({
                      code: achCode,
                      title: achTitle,
                      description: achDesc,
                      category: achCat,
                      metric_key: achMetric,
                      threshold_value: achThreshold,
                    });
                    if (!err) {
                      setAchCode('');
                      setAchTitle('');
                      setAchDesc('');
                      toast({ title: 'Achievement added', variant: 'success' });
                      await loadData();
                    }
                  }}
                  className="flex-1 rounded-lg bg-[#34D399] px-2.5 py-1.5 text-xs font-semibold text-[#0B0D10]"
                >
                  Add
                </button>
              </div>
            </div>
          </Card>

          <Card className="divide-y divide-[var(--border-subtle)] overflow-hidden">
            {bundle.achievements.map((a) => (
              <div key={a.id} className="flex items-center justify-between gap-3 px-4 py-3">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold">{a.title}</span>
                    <Badge tone="blue">{a.category}</Badge>
                    <span className="text-[11px] text-[var(--text-muted)]">
                      {a.metric_key} ≥ {a.threshold_value}
                    </span>
                  </div>
                  <p className="mt-0.5 text-[11px] text-[var(--text-muted)]">
                    {a.description}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={async () => {
                      await adminToggleAchievementDef(a.id, !a.is_active);
                      await loadData();
                    }}
                    className="rounded border border-[var(--border-subtle)] px-2 py-1 text-[11px]"
                  >
                    {a.is_active ? 'Disable' : 'Enable'}
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      await adminDeleteAchievementDef(a.id);
                      await loadData();
                    }}
                    className="text-[var(--text-muted)] hover:text-[#FB7185]"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </Card>
        </div>
      )}

      {/* TAB 6: USER FEEDBACK */}
      {tab === 'feedback' && bundle && (
        <Card className="divide-y divide-[var(--border-subtle)] overflow-hidden">
          {bundle.feedback.length === 0 ? (
            <p className="p-6 text-center text-xs text-[var(--text-muted)]">
              No feedback submissions yet.
            </p>
          ) : (
            bundle.feedback.map((fb) => (
              <div key={fb.id} className="space-y-2 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Badge tone="amber">{fb.category}</Badge>
                    <span className="text-xs font-semibold">{fb.subject}</span>
                  </div>
                  <select
                    value={fb.status}
                    onChange={async (e) => {
                      await adminUpdateFeedback(fb.id, {
                        status: e.target.value as FeedbackRow['status'],
                        admin_notes: fb.admin_notes,
                      });
                      await loadData();
                    }}
                    className="rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 py-1 text-xs"
                  >
                    <option value="Open">Open</option>
                    <option value="Reviewed">Reviewed</option>
                    <option value="Resolved">Resolved</option>
                  </select>
                </div>
                <p className="text-xs text-[var(--text-secondary)]">{fb.message}</p>
              </div>
            ))
          )}
        </Card>
      )}

      {/* TAB 7: GLOBAL APP SETTINGS */}
      {tab === 'settings' && (
        <Card className="space-y-4 p-5">
          <h2 className="text-sm font-semibold">Global Application Settings</h2>
          <div className="space-y-2.5 text-xs">
            <label className="flex items-center justify-between">
              <span>Maintenance mode</span>
              <input
                type="checkbox"
                checked={maintMode}
                onChange={(e) => setMaintMode(e.target.checked)}
                className="accent-[#34D399]"
              />
            </label>
            <label className="flex items-center justify-between">
              <span>Allow public signups</span>
              <input
                type="checkbox"
                checked={allowSignups}
                onChange={(e) => setAllowSignups(e.target.checked)}
                className="accent-[#34D399]"
              />
            </label>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs text-[var(--text-secondary)]">
                Default Daily DSA Target
              </label>
              <input
                type="number"
                value={defDsaTarget}
                onChange={(e) => setDefDsaTarget(Number(e.target.value))}
                className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-[var(--text-secondary)]">
                Default Weekly Learning Hours
              </label>
              <input
                type="number"
                value={defStudyHours}
                onChange={(e) => setDefStudyHours(Number(e.target.value))}
                className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs text-[var(--text-secondary)]">
              Announcement Banner
            </label>
            <input
              type="text"
              value={bannerText}
              onChange={(e) => setBannerText(e.target.value)}
              placeholder="Optional platform-wide announcement"
              className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs"
            />
          </div>

          <button
            type="button"
            disabled={savingAppCfg}
            onClick={async () => {
              if (!user) return;
              setSavingAppCfg(true);
              const { error: err } = await adminSaveAppSettings(user.id, {
                maintenance_mode: maintMode,
                allow_public_signups: allowSignups,
                default_daily_dsa_target: defDsaTarget,
                default_weekly_learning_hours: defStudyHours,
                announcement_banner: bannerText,
              });
              setSavingAppCfg(false);
              if (!err) toast({ title: 'App settings updated', variant: 'success' });
            }}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#34D399] px-4 py-2 text-xs font-semibold text-[#0B0D10]"
          >
            {savingAppCfg ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Save className="h-3.5 w-3.5" />
            )}
            Save Application Settings
          </button>
        </Card>
      )}

      {/* Quote Add/Edit Modal with Live Quote Card Preview */}
      <Modal
        open={quoteModalOpen}
        onClose={() => setQuoteModalOpen(false)}
        title={editingQuote ? 'Edit Motivational Quote' : 'Add Motivational Quote'}
        subtitle="Manage curated quotes displayed on users' Daily Signal card."
        maxWidthClass="max-w-xl"
        footer={
          <>
            <button
              type="button"
              onClick={() => setQuoteModalOpen(false)}
              className="rounded-lg border border-[var(--border-subtle)] px-3 py-1.5 text-xs text-[var(--text-secondary)]"
            >
              Cancel
            </button>
            <button
              type="submit"
              form="admin-quote-form"
              className="rounded-lg bg-[#34D399] px-4 py-1.5 text-xs font-semibold text-[#0B0D10]"
            >
              {editingQuote ? 'Save Quote' : 'Add Quote'}
            </button>
          </>
        }
      >
        <form id="admin-quote-form" onSubmit={handleSaveQuote} className="space-y-4">
          <div>
            <label className="mb-1 block text-xs font-medium text-[var(--text-secondary)]">
              Quote Text *
            </label>
            <textarea
              rows={3}
              value={qText}
              onChange={(e) => setQText(e.target.value)}
              placeholder="Enter motivational quote..."
              className="w-full resize-none rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] px-3 py-2 text-xs text-[var(--text-primary)]"
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-[var(--text-secondary)]">
                Author Attribution
              </label>
              <input
                type="text"
                value={qAuthor}
                onChange={(e) => setQAuthor(e.target.value)}
                placeholder="Author or 'LevelUp Bro reminder'"
                className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] px-3 py-2 text-xs text-[var(--text-primary)]"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-[var(--text-secondary)]">
                Category
              </label>
              <select
                value={qCategory}
                onChange={(e) => setQCategory(e.target.value as QuoteCategory)}
                className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] px-3 py-2 text-xs text-[var(--text-primary)]"
              >
                {QUOTE_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <label className="flex items-center gap-2 text-xs text-[var(--text-secondary)]">
            <input
              type="checkbox"
              checked={qActive}
              onChange={(e) => setQActive(e.target.checked)}
              className="accent-[#34D399]"
            />
            <span>Active (visible in dashboard quote rotation)</span>
          </label>

          {/* Live Quote Card Preview */}
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
            <div className="flex items-center gap-1.5 text-[11px] font-medium tracking-wider text-[var(--text-muted)] uppercase">
              <Sparkles className="h-3.5 w-3.5 text-[var(--accent-emerald)]" />
              <span>Card Preview · {qCategory}</span>
            </div>
            <p className="mt-2 text-[13px] font-medium text-[var(--text-primary)]">
              “{qText || 'Your quote preview appears here.'}”
            </p>
            <p className="mt-1.5 text-xs text-[var(--text-muted)]">
              — {qAuthor || 'LevelUp Bro reminder'}
            </p>
          </div>
        </form>
      </Modal>
    </div>
  );
}
