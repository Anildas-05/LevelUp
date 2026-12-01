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
import {
  FocusModeOverlay,
  FocusModePreset,
} from '@/components/modals/FocusModeOverlay';

const SIDEBAR_COLLAPSE_KEY = 'levelup-sidebar-collapsed';

export interface AppShellOutletContext {
  openQuickAction: (action: QuickActionType) => void;
  openFocusMode: (preset?: FocusModePreset) => void;
}

export function AppShell() {
  const [collapsed, setCollapsed] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return window.localStorage.getItem(SIDEBAR_COLLAPSE_KEY) === 'true';
  });
  const [searchOpen, setSearchOpen] = useState(false);
  const [quickAction, setQuickAction] = useState<QuickActionType>(null);
  const [focusOpen, setFocusOpen] = useState(false);
  const [focusPreset, setFocusPreset] = useState<FocusModePreset | null>(null);

  const openFocusMode = (preset?: FocusModePreset) => {
    setFocusPreset(preset ?? null);
    setFocusOpen(true);
  };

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
          onOpenFocusMode={() => openFocusMode()}
        />

        <main className="mx-auto w-full max-w-[1400px] flex-1 px-4 pt-7 pb-24 sm:px-8 md:pb-12">
          <Outlet
            context={{
              openQuickAction: (action: QuickActionType) => setQuickAction(action),
              openFocusMode,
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

      <FocusModeOverlay
        open={focusOpen}
        preset={focusPreset}
        onClose={() => setFocusOpen(false)}
      />
    </div>
  );
}
