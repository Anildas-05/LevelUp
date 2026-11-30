import { useEffect, useState } from 'react';
import { Outlet } from 'react-router-dom';
import { Sidebar } from '@/components/layout/Sidebar';
import { TopHeader } from '@/components/layout/TopHeader';
import { MobileNav } from '@/components/layout/MobileNav';
import { SearchModal } from '@/components/ui/SearchModal';
import {
  QuickActionModal,
  QuickActionType,
} from '@/components/modals/QuickActionModal';

const SIDEBAR_COLLAPSE_KEY = 'levelup-sidebar-collapsed';

export interface AppShellOutletContext {
  openQuickAction: (action: QuickActionType) => void;
}

export function AppShell() {
  const [collapsed, setCollapsed] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return window.localStorage.getItem(SIDEBAR_COLLAPSE_KEY) === 'true';
  });
  const [searchOpen, setSearchOpen] = useState(false);
  const [quickAction, setQuickAction] = useState<QuickActionType>(null);

  const toggleCollapse = () => {
    setCollapsed((prev) => {
      const next = !prev;
      window.localStorage.setItem(SIDEBAR_COLLAPSE_KEY, String(next));
      return next;
    });
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  return (
    <div className="flex min-h-screen bg-[var(--bg-app)] text-[var(--text-primary)]">
      <Sidebar
        collapsed={collapsed}
        onToggleCollapse={toggleCollapse}
        onOpenSearch={() => setSearchOpen(true)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <TopHeader
          onOpenSearch={() => setSearchOpen(true)}
          onTriggerQuickAction={(action) => setQuickAction(action)}
        />

        <main className="mx-auto w-full max-w-[1360px] flex-1 px-4 pt-6 pb-24 sm:px-6 md:pb-10">
          <Outlet
            context={{
              openQuickAction: (action: QuickActionType) => setQuickAction(action),
            }}
          />
        </main>
      </div>

      <MobileNav />

      <SearchModal
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        onSelectQuickAction={(id) => setQuickAction(id as QuickActionType)}
      />

      <QuickActionModal
        actionType={quickAction}
        onClose={() => setQuickAction(null)}
      />
    </div>
  );
}
