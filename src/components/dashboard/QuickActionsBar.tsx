import { Bell, BookOpen, Code2, Dumbbell, FolderPlus, Target } from 'lucide-react';
import { QuickActionType } from '@/components/modals/QuickActionModal';

interface QuickActionsBarProps {
  onAction: (action: QuickActionType) => void;
  onOpenFocusMode?: () => void;
}

const ACTIONS: {
  id: Exclude<QuickActionType, null>;
  label: string;
  icon: typeof Code2;
  accentClass: string;
  pillBg: string;
}[] = [
  {
    id: 'dsa',
    label: 'Add DSA problem',
    icon: Code2,
    accentClass: 'text-[#60A5FA]',
    pillBg: 'bg-[#60A5FA]/15',
  },
  {
    id: 'workout',
    label: 'Log workout',
    icon: Dumbbell,
    accentClass: 'text-[#FB7185]',
    pillBg: 'bg-[#FB7185]/15',
  },
  {
    id: 'project',
    label: 'Create project',
    icon: FolderPlus,
    accentClass: 'text-[#FBBF24]',
    pillBg: 'bg-[#FBBF24]/15',
  },
  {
    id: 'learning',
    label: 'Start learning session',
    icon: BookOpen,
    accentClass: 'text-[#A78BFA]',
    pillBg: 'bg-[#A78BFA]/15',
  },
  {
    id: 'reminder',
    label: 'Create reminder',
    icon: Bell,
    accentClass: 'text-[#34D399]',
    pillBg: 'bg-[#34D399]/15',
  },
];

export function QuickActionsBar({
  onAction,
  onOpenFocusMode,
}: QuickActionsBarProps) {
  return (
    <div className="flex flex-wrap items-center gap-2.5">
      {onOpenFocusMode && (
        <button
          type="button"
          onClick={onOpenFocusMode}
          className="group inline-flex items-center gap-2 rounded-xl border border-[#34D399]/40 bg-gradient-to-r from-[#34D399]/15 to-[#60A5FA]/15 px-3.5 py-2 text-xs font-semibold text-[#34D399] backdrop-blur-md transition-all duration-200 hover:-translate-y-0.5 hover:border-[#34D399]/65 hover:from-[#34D399]/22 hover:to-[#60A5FA]/22"
        >
          <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-[#34D399]/20 transition-transform duration-200 group-hover:scale-110">
            <Target className="h-3.5 w-3.5 text-[#34D399]" />
          </span>
          <span>Focus Mode</span>
        </button>
      )}

      {ACTIONS.map((action) => {
        const Icon = action.icon;
        return (
          <button
            key={action.id}
            type="button"
            onClick={() => onAction(action.id)}
            className="group inline-flex items-center gap-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] px-3.5 py-2 text-xs font-medium text-[var(--text-secondary)] backdrop-blur-md transition-all duration-200 hover:-translate-y-0.5 hover:border-[var(--border-strong)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)]"
          >
            <span
              className={`flex h-6 w-6 items-center justify-center rounded-lg ${action.pillBg} transition-transform duration-200 group-hover:scale-110`}
            >
              <Icon className={`h-3.5 w-3.5 ${action.accentClass}`} />
            </span>
            <span>{action.label}</span>
          </button>
        );
      })}
    </div>
  );
}
