import { Bell, BookOpen, Code2, Dumbbell, FolderPlus } from 'lucide-react';
import { QuickActionType } from '@/components/modals/QuickActionModal';

interface QuickActionsBarProps {
  onAction: (action: QuickActionType) => void;
}

const ACTIONS: {
  id: Exclude<QuickActionType, null>;
  label: string;
  icon: typeof Code2;
  accentClass: string;
}[] = [
  {
    id: 'dsa',
    label: 'Add DSA problem',
    icon: Code2,
    accentClass: 'text-[#60A5FA]',
  },
  {
    id: 'workout',
    label: 'Log workout',
    icon: Dumbbell,
    accentClass: 'text-[#FB7185]',
  },
  {
    id: 'project',
    label: 'Create project',
    icon: FolderPlus,
    accentClass: 'text-[#FBBF24]',
  },
  {
    id: 'learning',
    label: 'Start learning session',
    icon: BookOpen,
    accentClass: 'text-[#A78BFA]',
  },
  {
    id: 'reminder',
    label: 'Create reminder',
    icon: Bell,
    accentClass: 'text-[#34D399]',
  },
];

export function QuickActionsBar({ onAction }: QuickActionsBarProps) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      {ACTIONS.map((action) => {
        const Icon = action.icon;
        return (
          <button
            key={action.id}
            type="button"
            onClick={() => onAction(action.id)}
            className="inline-flex items-center gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] px-3 py-1.5 text-xs font-medium text-[var(--text-secondary)] transition-colors hover:border-[var(--border-strong)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)]"
          >
            <Icon className={`h-3.5 w-3.5 ${action.accentClass}`} />
            <span>{action.label}</span>
          </button>
        );
      })}
    </div>
  );
}
