import { useEffect, useRef, useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  ChevronLeft,
  ChevronUp,
  LogOut,
  MessageSquarePlus,
  Moon,
  Search,
  Settings,
  ShieldCheck,
  Sun,
  User,
} from 'lucide-react';
import { LevelUpLogo } from '@/components/brand/LevelUpLogo';
import { SIDEBAR_NAV_GROUPS } from '@/config/navigation';
import { SAMPLE_USER } from '@/data/sampleData';
import { useTheme } from '@/context/ThemeContext';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { FeedbackModal } from '@/components/modals/FeedbackModal';

interface SidebarProps {
  collapsed: boolean;
  onToggleCollapse: () => void;
  onOpenSearch: () => void;
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return name.slice(0, 2).toUpperCase() || 'LU';
}

export function Sidebar({
  collapsed,
  onToggleCollapse,
  onOpenSearch,
}: SidebarProps) {
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [feedbackOpen, setFeedbackOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();
  const { theme, toggleTheme } = useTheme();
  const { isConfigured, user, profile, isAdmin, signOut } = useAuth();
  const { toast } = useToast();

  const displayName =
    profile?.full_name ||
    user?.user_metadata?.full_name ||
    (isConfigured ? user?.email?.split('@')[0] : SAMPLE_USER.name) ||
    SAMPLE_USER.name;
  const displayEmail = profile?.email || user?.email || SAMPLE_USER.email;
  const displayInitials = getInitials(displayName);
  const avatarUrl = profile?.avatar_url;

  useEffect(() => {
    if (!profileMenuOpen) return;
    const handleClick = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setProfileMenuOpen(false);
      }
    };
    window.addEventListener('mousedown', handleClick);
    return () => window.removeEventListener('mousedown', handleClick);
  }, [profileMenuOpen]);

  const handleLogout = async () => {
    setProfileMenuOpen(false);
    if (isConfigured && user) {
      await signOut();
      toast({ title: 'Signed out', variant: 'info' });
    }
    navigate('/login');
  };

  return (
    <aside
      className={`hidden md:flex md:flex-col md:shrink-0 border-r border-[var(--border-subtle)] bg-[var(--bg-surface)]/85 backdrop-blur-xl transition-[width] duration-200 ease-out ${
        collapsed ? 'md:w-[72px]' : 'md:w-[252px]'
      }`}
    >
      {/* Top brand + toggle */}
      <div
        className={`flex h-15 items-center border-b border-[var(--border-subtle)] ${
          collapsed ? 'justify-center px-2' : 'justify-between px-3.5'
        }`}
      >
        <button
          type="button"
          onClick={onToggleCollapse}
          className="min-w-0 cursor-pointer rounded-lg p-1 text-left transition-opacity hover:opacity-90 focus:outline-none"
          aria-label={collapsed ? 'Open sidebar' : 'Collapse sidebar'}
          title={collapsed ? 'Click to open sidebar' : 'Click to collapse sidebar'}
        >
          <LevelUpLogo collapsed={collapsed} size="sm" />
        </button>
        {!collapsed && (
          <button
            type="button"
            onClick={onToggleCollapse}
            className="rounded-md p-1.5 text-[var(--text-muted)] transition-colors hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)]"
            aria-label="Collapse sidebar"
            title="Collapse sidebar"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
        )}
      </div>

      {/* Search trigger */}
      <div className="px-3 pt-3 pb-1">
        <button
          type="button"
          onClick={onOpenSearch}
          className={`flex w-full items-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] px-2.5 py-1.5 text-xs text-[var(--text-muted)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--text-secondary)] ${
            collapsed ? 'justify-center' : 'justify-between'
          }`}
          title="Search (Ctrl+K)"
        >
          <span className="flex items-center gap-2">
            <Search className="h-3.5 w-3.5 shrink-0" />
            {!collapsed && <span>Search...</span>}
          </span>
          {!collapsed && (
            <kbd className="rounded border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-1.5 py-0.5 text-[10px] font-medium text-[var(--text-muted)]">
              ⌘K
            </kbd>
          )}
        </button>
      </div>

      {/* Navigation groups */}
      <nav
        aria-label="Primary"
        className="flex-1 space-y-5 overflow-y-auto px-3 py-3"
      >
        {SIDEBAR_NAV_GROUPS.map((group) => (
          <div key={group.title}>
            {!collapsed && (
              <p className="mb-1.5 px-2 text-[11px] font-medium tracking-wider text-[var(--text-muted)] uppercase">
                {group.title}
              </p>
            )}
            <ul className="space-y-0.5">
              {group.items.map((item) => {
                const Icon = item.icon;
                return (
                  <li key={item.to}>
                    <NavLink
                      to={item.to}
                      end={item.to === '/'}
                      title={collapsed ? item.label : undefined}
                      className={({ isActive }) =>
                        [
                          'group flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-[13px] font-medium transition-colors',
                          collapsed ? 'justify-center' : '',
                          isActive
                            ? 'bg-[var(--bg-elevated)] text-[var(--text-primary)] shadow-[inset_0_0_0_1px_var(--border-subtle)]'
                            : 'text-[var(--text-secondary)] hover:bg-[var(--bg-card)] hover:text-[var(--text-primary)]',
                        ].join(' ')
                      }
                    >
                      <Icon className="h-4 w-4 shrink-0" />
                      {!collapsed && <span className="truncate">{item.label}</span>}
                    </NavLink>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      {/* Bottom user profile & menu */}
      <div
        ref={menuRef}
        className="relative border-t border-[var(--border-subtle)] p-2.5"
      >
        {profileMenuOpen && (
          <div
            className={`absolute bottom-full z-30 mb-2 w-56 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-1.5 shadow-xl ${
              collapsed ? 'left-2' : 'left-2.5 right-2.5 w-auto'
            }`}
          >
            <div className="border-b border-[var(--border-subtle)] px-2.5 py-2">
              <p className="truncate text-xs font-medium text-[var(--text-primary)]">
                {displayName}
              </p>
              <p className="truncate text-[11px] text-[var(--text-muted)]">
                {displayEmail}
              </p>
            </div>
            <div className="py-1">
              <button
                type="button"
                onClick={() => {
                  setProfileMenuOpen(false);
                  navigate('/profile');
                }}
                className="flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-card)] hover:text-[var(--text-primary)]"
              >
                <User className="h-3.5 w-3.5" />
                Profile & Public Card
              </button>
              <button
                type="button"
                onClick={() => {
                  setProfileMenuOpen(false);
                  navigate('/settings');
                }}
                className="flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-card)] hover:text-[var(--text-primary)]"
              >
                <Settings className="h-3.5 w-3.5" />
                Preferences
              </button>
              {isAdmin && (
                <button
                  type="button"
                  onClick={() => {
                    setProfileMenuOpen(false);
                    navigate('/admin');
                  }}
                  className="flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs text-[var(--accent-emerald)] transition-colors hover:bg-[var(--bg-card)]"
                >
                  <ShieldCheck className="h-3.5 w-3.5" />
                  Admin Console
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  setProfileMenuOpen(false);
                  setFeedbackOpen(true);
                }}
                className="flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-card)] hover:text-[var(--text-primary)]"
              >
                <MessageSquarePlus className="h-3.5 w-3.5" />
                Send Feedback
              </button>
              <button
                type="button"
                onClick={toggleTheme}
                className="flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-xs text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-card)] hover:text-[var(--text-primary)]"
              >
                <span className="flex items-center gap-2">
                  {theme === 'dark' ? (
                    <Sun className="h-3.5 w-3.5" />
                  ) : (
                    <Moon className="h-3.5 w-3.5" />
                  )}
                  {theme === 'dark' ? 'Light theme' : 'Dark theme'}
                </span>
              </button>
            </div>
            <div className="border-t border-[var(--border-subtle)] pt-1">
              <button
                type="button"
                onClick={handleLogout}
                className="flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-card)] hover:text-[var(--accent-coral)]"
              >
                <LogOut className="h-3.5 w-3.5" />
                {isConfigured && user ? 'Sign out' : 'Sign in'}
              </button>
            </div>
          </div>
        )}

        <button
          type="button"
          onClick={() => setProfileMenuOpen((prev) => !prev)}
          className={`flex w-full items-center gap-2.5 rounded-lg p-1.5 text-left transition-colors hover:bg-[var(--bg-elevated)] ${
            collapsed ? 'justify-center' : ''
          }`}
          aria-expanded={profileMenuOpen}
          aria-label="Open profile menu"
        >
          {avatarUrl ? (
            <img
              src={avatarUrl}
              alt={displayName}
              className="h-8 w-8 shrink-0 rounded-full border border-[var(--border-subtle)] object-cover"
            />
          ) : (
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-xs font-semibold text-[var(--accent-emerald)]">
              {displayInitials}
            </div>
          )}
          {!collapsed && (
            <>
              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-medium text-[var(--text-primary)]">
                  {displayName}
                </p>
                <p className="truncate text-[11px] text-[var(--text-muted)]">
                  {profile?.username
                    ? `@${profile.username}`
                    : `Level ${SAMPLE_USER.level} · ${SAMPLE_USER.xpLabel}`}
                </p>
              </div>
              <ChevronUp className="h-3.5 w-3.5 shrink-0 text-[var(--text-muted)]" />
            </>
          )}
        </button>
      </div>
      <FeedbackModal open={feedbackOpen} onClose={() => setFeedbackOpen(false)} />
    </aside>
  );
}
