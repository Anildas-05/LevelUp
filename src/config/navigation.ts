import {
  Award,
  BarChart3,
  Briefcase,
  CalendarDays,
  Code2,
  Dumbbell,
  FolderKanban,
  LayoutDashboard,
  Layers,
  LucideIcon,
  Settings,
} from 'lucide-react';

export interface NavItem {
  label: string;
  to: string;
  icon: LucideIcon;
  shortcut?: string;
}

export interface NavGroup {
  title: string;
  items: NavItem[];
}

export const SIDEBAR_NAV_GROUPS: NavGroup[] = [
  {
    title: 'Overview',
    items: [
      { label: 'Dashboard', to: '/', icon: LayoutDashboard, shortcut: 'G D' },
      { label: 'Calendar', to: '/calendar', icon: CalendarDays, shortcut: 'G C' },
      { label: 'Analytics', to: '/analytics', icon: BarChart3, shortcut: 'G A' },
    ],
  },
  {
    title: 'Performance',
    items: [
      { label: 'DSA', to: '/dsa', icon: Code2, shortcut: 'G P' },
      { label: 'Fitness', to: '/fitness', icon: Dumbbell, shortcut: 'G F' },
    ],
  },
  {
    title: 'Career',
    items: [
      { label: 'Projects & Hustles', to: '/projects', icon: FolderKanban },
      { label: 'Placement Prep', to: '/placement-prep', icon: Briefcase },
    ],
  },
  {
    title: 'Learning',
    items: [{ label: 'Skills & Roadmaps', to: '/skills', icon: Layers }],
  },
  {
    title: 'Other',
    items: [
      { label: 'Achievements', to: '/achievements', icon: Award },
      { label: 'Settings', to: '/settings', icon: Settings },
    ],
  },
];

export const MOBILE_BOTTOM_NAV: { label: string; to: string; icon: LucideIcon }[] = [
  { label: 'Home', to: '/', icon: LayoutDashboard },
  { label: 'DSA', to: '/dsa', icon: Code2 },
  { label: 'Fitness', to: '/fitness', icon: Dumbbell },
  { label: 'Hustles', to: '/projects', icon: FolderKanban },
  { label: 'Skills', to: '/skills', icon: Layers },
];
