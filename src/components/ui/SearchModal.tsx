import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Search, User } from 'lucide-react';
import { SIDEBAR_NAV_GROUPS } from '@/config/navigation';
import { Modal } from '@/components/ui/Modal';

interface SearchModalProps {
  open: boolean;
  onClose: () => void;
  onSelectQuickAction: (action: string) => void;
}

const QUICK_ACTION_ITEMS = [
  { id: 'dsa', label: 'Add DSA problem', group: 'Quick Actions' },
  { id: 'workout', label: 'Log workout', group: 'Quick Actions' },
  { id: 'project', label: 'Create project', group: 'Quick Actions' },
  { id: 'learning', label: 'Start learning session', group: 'Quick Actions' },
  { id: 'reminder', label: 'Create reminder', group: 'Quick Actions' },
];

export function SearchModal({
  open,
  onClose,
  onSelectQuickAction,
}: SearchModalProps) {
  const [query, setQuery] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    if (open) setQuery('');
  }, [open]);

  const pages = useMemo(() => {
    const all = SIDEBAR_NAV_GROUPS.flatMap((g) =>
      g.items.map((item) => ({ ...item, group: g.title }))
    );
    all.push({
      label: 'Profile',
      to: '/profile',
      icon: User,
      group: 'Account',
    });
    return all;
  }, []);

  const filteredPages = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return pages;
    return pages.filter(
      (p) =>
        p.label.toLowerCase().includes(q) || p.group.toLowerCase().includes(q)
    );
  }, [pages, query]);

  const filteredActions = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return QUICK_ACTION_ITEMS;
    return QUICK_ACTION_ITEMS.filter((a) => a.label.toLowerCase().includes(q));
  }, [query]);

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Command Search"
      subtitle="Jump to any LevelUp Bro workspace or quick action"
      maxWidthClass="max-w-xl"
    >
      <div className="space-y-4">
        <div className="flex items-center gap-2.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] px-3 py-2 focus-within:border-[var(--border-strong)]">
          <Search className="h-4 w-4 text-[var(--text-muted)]" />
          <input
            type="text"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search pages, pillars, or actions..."
            className="w-full bg-transparent text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none"
          />
          <kbd className="rounded border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-1.5 py-0.5 text-[10px] text-[var(--text-muted)]">
            ESC
          </kbd>
        </div>

        <div className="max-h-72 space-y-4 overflow-y-auto pr-1">
          {filteredPages.length > 0 && (
            <div>
              <p className="mb-1.5 px-1 text-[11px] font-medium tracking-wider text-[var(--text-muted)] uppercase">
                Pages
              </p>
              <div className="space-y-0.5">
                {filteredPages.map((page) => {
                  const Icon = page.icon;
                  return (
                    <button
                      key={page.to}
                      type="button"
                      onClick={() => {
                        navigate(page.to);
                        onClose();
                      }}
                      className="flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-xs text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)]"
                    >
                      <span className="flex items-center gap-2.5">
                        <Icon className="h-3.5 w-3.5 text-[var(--text-muted)]" />
                        <span className="font-medium">{page.label}</span>
                        <span className="text-[11px] text-[var(--text-muted)]">
                          · {page.group}
                        </span>
                      </span>
                      <ArrowRight className="h-3.5 w-3.5 text-[var(--text-muted)]" />
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {filteredActions.length > 0 && (
            <div>
              <p className="mb-1.5 px-1 text-[11px] font-medium tracking-wider text-[var(--text-muted)] uppercase">
                Quick Actions
              </p>
              <div className="space-y-0.5">
                {filteredActions.map((action) => (
                  <button
                    key={action.id}
                    type="button"
                    onClick={() => {
                      onClose();
                      onSelectQuickAction(action.id);
                    }}
                    className="flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-xs text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)]"
                  >
                    <span className="font-medium">{action.label}</span>
                    <span className="text-[11px] text-[var(--text-muted)]">
                      Action
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {filteredPages.length === 0 && filteredActions.length === 0 && (
            <p className="py-6 text-center text-xs text-[var(--text-muted)]">
              No matching pages or actions found.
            </p>
          )}
        </div>
      </div>
    </Modal>
  );
}
