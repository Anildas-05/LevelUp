import { useMemo, useState } from 'react';
import {
  ArrowUpDown,
  Code2,
  ExternalLink,
  Eye,
  Pencil,
  Search,
  Trash2,
} from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Badge, BadgeTone } from '@/components/ui/Badge';
import { EmptyState } from '@/components/ui/EmptyState';
import {
  DSA_DIFFICULTIES,
  DSA_PLATFORMS,
  DSA_TOPICS,
  DsaDifficulty,
  DsaProblemRecord,
} from '@/types/levelup';

interface DsaProblemsTableProps {
  problems: DsaProblemRecord[];
  onAdd: () => void;
  onView: (problem: DsaProblemRecord) => void;
  onEdit: (problem: DsaProblemRecord) => void;
  onDelete: (problem: DsaProblemRecord) => void;
}

type SortKey = 'solved_date' | 'title' | 'difficulty' | 'platform';

const DIFFICULTY_ORDER: Record<DsaDifficulty, number> = {
  Easy: 1,
  Medium: 2,
  Hard: 3,
};

const DIFFICULTY_TONE: Record<DsaDifficulty, BadgeTone> = {
  Easy: 'emerald',
  Medium: 'amber',
  Hard: 'coral',
};

export function DsaProblemsTable({
  problems,
  onAdd,
  onView,
  onEdit,
  onDelete,
}: DsaProblemsTableProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [difficultyFilter, setDifficultyFilter] = useState<string>('ALL');
  const [topicFilter, setTopicFilter] = useState<string>('ALL');
  const [platformFilter, setPlatformFilter] = useState<string>('ALL');
  const [sortKey, setSortKey] = useState<SortKey>('solved_date');
  const [sortAsc, setSortAsc] = useState(false);

  const toggleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortAsc((prev) => !prev);
    } else {
      setSortKey(key);
      setSortAsc(key === 'title');
    }
  };

  const filteredAndSorted = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    const filtered = problems.filter((p) => {
      if (difficultyFilter !== 'ALL' && p.difficulty !== difficultyFilter) {
        return false;
      }
      if (topicFilter !== 'ALL' && p.topic !== topicFilter) {
        return false;
      }
      if (platformFilter !== 'ALL' && p.platform !== platformFilter) {
        return false;
      }
      if (!q) return true;
      return (
        p.title.toLowerCase().includes(q) ||
        p.topic.toLowerCase().includes(q) ||
        p.platform.toLowerCase().includes(q) ||
        p.notes.toLowerCase().includes(q)
      );
    });

    return filtered.sort((a, b) => {
      let cmp = 0;
      if (sortKey === 'solved_date') {
        cmp = a.solved_date.localeCompare(b.solved_date);
      } else if (sortKey === 'title') {
        cmp = a.title.localeCompare(b.title);
      } else if (sortKey === 'difficulty') {
        cmp = DIFFICULTY_ORDER[a.difficulty] - DIFFICULTY_ORDER[b.difficulty];
      } else if (sortKey === 'platform') {
        cmp = a.platform.localeCompare(b.platform);
      }
      return sortAsc ? cmp : -cmp;
    });
  }, [
    problems,
    searchQuery,
    difficultyFilter,
    topicFilter,
    platformFilter,
    sortKey,
    sortAsc,
  ]);

  return (
    <Card className="overflow-hidden">
      {/* Header + Filters */}
      <div className="space-y-3 border-b border-[var(--border-subtle)] p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-semibold text-[var(--text-primary)]">
              Solved Problems
            </h2>
            <p className="mt-0.5 text-xs text-[var(--text-muted)]">
              Showing {filteredAndSorted.length} of {problems.length} logged problem
              {problems.length === 1 ? '' : 's'}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-5">
          <div className="flex items-center gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1.5 lg:col-span-2">
            <Search className="h-3.5 w-3.5 shrink-0 text-[var(--text-muted)]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search problem, topic, or notes..."
              className="w-full bg-transparent text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none"
            />
          </div>

          <select
            aria-label="Filter by topic"
            value={topicFilter}
            onChange={(e) => setTopicFilter(e.target.value)}
            className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1.5 text-xs text-[var(--text-primary)] focus:outline-none"
          >
            <option value="ALL">All Topics</option>
            {DSA_TOPICS.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by difficulty"
            value={difficultyFilter}
            onChange={(e) => setDifficultyFilter(e.target.value)}
            className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1.5 text-xs text-[var(--text-primary)] focus:outline-none"
          >
            <option value="ALL">All Difficulties</option>
            {DSA_DIFFICULTIES.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by platform"
            value={platformFilter}
            onChange={(e) => setPlatformFilter(e.target.value)}
            className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1.5 text-xs text-[var(--text-primary)] focus:outline-none"
          >
            <option value="ALL">All Platforms</option>
            {DSA_PLATFORMS.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>
        </div>
      </div>

      {problems.length === 0 ? (
        <div className="p-5">
          <EmptyState
            icon={Code2}
            title="No DSA problems logged yet"
            description="Log your first solved problem to unlock streak tracking, the 365-day heatmap, and topic mastery analytics."
            actionLabel="Add DSA problem"
            onAction={onAdd}
          />
        </div>
      ) : filteredAndSorted.length === 0 ? (
        <div className="p-8 text-center text-xs text-[var(--text-muted)]">
          No problems match the current search or filter criteria.
        </div>
      ) : (
        <>
          {/* Desktop Table */}
          <div className="hidden overflow-x-auto md:block">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[11px] font-medium text-[var(--text-muted)]">
                  <th className="px-5 py-3">
                    <button
                      type="button"
                      onClick={() => toggleSort('title')}
                      className="inline-flex items-center gap-1 hover:text-[var(--text-primary)]"
                    >
                      <span>Problem</span>
                      <ArrowUpDown className="h-3 w-3" />
                    </button>
                  </th>
                  <th className="px-4 py-3">Topic</th>
                  <th className="px-4 py-3">
                    <button
                      type="button"
                      onClick={() => toggleSort('difficulty')}
                      className="inline-flex items-center gap-1 hover:text-[var(--text-primary)]"
                    >
                      <span>Difficulty</span>
                      <ArrowUpDown className="h-3 w-3" />
                    </button>
                  </th>
                  <th className="px-4 py-3">
                    <button
                      type="button"
                      onClick={() => toggleSort('platform')}
                      className="inline-flex items-center gap-1 hover:text-[var(--text-primary)]"
                    >
                      <span>Platform</span>
                      <ArrowUpDown className="h-3 w-3" />
                    </button>
                  </th>
                  <th className="px-4 py-3">
                    <button
                      type="button"
                      onClick={() => toggleSort('solved_date')}
                      className="inline-flex items-center gap-1 hover:text-[var(--text-primary)]"
                    >
                      <span>Date</span>
                      <ArrowUpDown className="h-3 w-3" />
                    </button>
                  </th>
                  <th className="px-4 py-3">Link</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)]">
                {filteredAndSorted.map((p) => (
                  <tr
                    key={p.id}
                    className="transition-colors hover:bg-[var(--bg-elevated)]/40"
                  >
                    <td className="px-5 py-3">
                      <button
                        type="button"
                        onClick={() => onView(p)}
                        className="text-left font-medium text-[var(--text-primary)] hover:text-[#60A5FA]"
                      >
                        {p.title}
                      </button>
                      {p.time_spent_minutes !== null && (
                        <span className="ml-2 text-[10px] text-[var(--text-muted)]">
                          {p.time_spent_minutes}m
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <Badge tone="blue">{p.topic}</Badge>
                    </td>
                    <td className="px-4 py-3">
                      <Badge tone={DIFFICULTY_TONE[p.difficulty]}>
                        {p.difficulty}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 text-[var(--text-secondary)]">
                      {p.platform}
                    </td>
                    <td className="px-4 py-3 text-[var(--text-muted)]">
                      {p.solved_date}
                    </td>
                    <td className="px-4 py-3">
                      {p.problem_url ? (
                        <a
                          href={p.problem_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-[#60A5FA] hover:underline"
                        >
                          <span>Open</span>
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      ) : (
                        <span className="text-[var(--text-muted)]">—</span>
                      )}
                    </td>
                    <td className="px-5 py-3">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          type="button"
                          onClick={() => onView(p)}
                          className="rounded p-1.5 text-[var(--text-muted)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)]"
                          title="View details"
                        >
                          <Eye className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onEdit(p)}
                          className="rounded p-1.5 text-[var(--text-muted)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)]"
                          title="Edit problem"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDelete(p)}
                          className="rounded p-1.5 text-[var(--text-muted)] hover:bg-[#FB7185]/10 hover:text-[#FB7185]"
                          title="Delete problem"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile Card Layout */}
          <div className="divide-y divide-[var(--border-subtle)] md:hidden">
            {filteredAndSorted.map((p) => (
              <div key={p.id} className="space-y-2.5 p-4">
                <div className="flex items-start justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => onView(p)}
                    className="text-left text-xs font-semibold text-[var(--text-primary)]"
                  >
                    {p.title}
                  </button>
                  <Badge tone={DIFFICULTY_TONE[p.difficulty]}>
                    {p.difficulty}
                  </Badge>
                </div>

                <div className="flex flex-wrap items-center gap-2 text-[11px] text-[var(--text-muted)]">
                  <Badge tone="blue">{p.topic}</Badge>
                  <span>{p.platform}</span>
                  <span>·</span>
                  <span>{p.solved_date}</span>
                  {p.time_spent_minutes !== null && (
                    <>
                      <span>·</span>
                      <span>{p.time_spent_minutes}m</span>
                    </>
                  )}
                </div>

                <div className="flex items-center justify-between pt-1">
                  <div>
                    {p.problem_url && (
                      <a
                        href={p.problem_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-[11px] font-medium text-[#60A5FA]"
                      >
                        <span>Problem Link</span>
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onView(p)}
                      className="rounded border border-[var(--border-subtle)] px-2 py-1 text-[11px] text-[var(--text-secondary)]"
                    >
                      View
                    </button>
                    <button
                      type="button"
                      onClick={() => onEdit(p)}
                      className="rounded border border-[var(--border-subtle)] px-2 py-1 text-[11px] text-[var(--text-secondary)]"
                    >
                      Edit
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </Card>
  );
}
