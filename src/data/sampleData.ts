import {
  DailyOverviewStats,
  FocusTask,
  NotificationItem,
  PillarSummary,
  UpcomingItem,
  UserProfile,
  WeeklyActivityDay,
} from '@/types/levelup';

/**
 * Sample data layer for UI preview.
 * Structured cleanly so each export can be replaced by API / database queries in later phases.
 */

export const SAMPLE_USER: UserProfile = {
  name: 'Aarav Sharma',
  handle: '@aarav',
  role: 'Full-Stack & Systems Track',
  email: 'aarav@levelup.dev',
  avatarInitials: 'AS',
  level: 14,
  xpLabel: '2,480 XP',
  timezone: 'IST (UTC+5:30)',
};

export const SAMPLE_DAILY_OVERVIEW: DailyOverviewStats = {
  completionPercent: 68,
  tasksCompleted: 6,
  totalTasks: 9,
  streakDays: 19,
  weeklyTrendDelta: '+14% vs last week',
};

export const SAMPLE_PILLARS: PillarSummary = {
  dsa: {
    solvedToday: 3,
    dailyTarget: 4,
    streakDays: 21,
    lastTopic: 'Sliding Window & Graphs',
  },
  fitness: {
    workoutName: 'Upper Body Push + Core',
    exercisesCompleted: 5,
    exercisesTotal: 6,
    status: 'In Progress',
  },
  projects: {
    activeCount: 3,
    todaysPriority: 'Ship auth & billing UI for PulseDB',
    upcomingDeadline: 'Demo Day · Dec 4',
  },
  skills: {
    activeCount: 4,
    hoursThisWeek: 9.5,
    weeklyTargetHours: 12,
    focusSkill: 'Distributed Systems',
  },
};

export const SAMPLE_FOCUS_TASKS: FocusTask[] = [
  {
    id: 't1',
    title: 'Solve 2 Graph BFS/DFS medium problems',
    category: 'DSA',
    priority: 'High',
    estimatedMinutes: 45,
    timeBlock: 'Morning',
    completed: true,
    hasReminder: true,
    reminderTime: '07:30 AM',
  },
  {
    id: 't2',
    title: 'Review Dynamic Programming state transitions',
    category: 'DSA',
    priority: 'Medium',
    estimatedMinutes: 30,
    timeBlock: 'Morning',
    completed: true,
    hasReminder: false,
  },
  {
    id: 't3',
    title: 'System Design: Consistent Hashing notes',
    category: 'Career',
    priority: 'High',
    estimatedMinutes: 40,
    timeBlock: 'Morning',
    completed: false,
    hasReminder: true,
    reminderTime: '10:30 AM',
  },
  {
    id: 't4',
    title: 'PulseDB: Implement query inspector table',
    category: 'Projects',
    priority: 'High',
    estimatedMinutes: 60,
    timeBlock: 'Afternoon',
    completed: true,
    hasReminder: false,
  },
  {
    id: 't5',
    title: 'Distributed Systems Lecture 06 + summary',
    category: 'Skills',
    priority: 'Medium',
    estimatedMinutes: 50,
    timeBlock: 'Afternoon',
    completed: false,
    hasReminder: true,
    reminderTime: '03:00 PM',
  },
  {
    id: 't6',
    title: 'Update resume bullet points with metrics',
    category: 'Career',
    priority: 'Low',
    estimatedMinutes: 25,
    timeBlock: 'Afternoon',
    completed: true,
    hasReminder: false,
  },
  {
    id: 't7',
    title: 'Upper Body Push + 15m Zone 2 cardio',
    category: 'Fitness',
    priority: 'High',
    estimatedMinutes: 55,
    timeBlock: 'Evening',
    completed: true,
    hasReminder: true,
    reminderTime: '06:30 PM',
  },
  {
    id: 't8',
    title: 'Solve 1 daily LeetCode challenge',
    category: 'DSA',
    priority: 'Medium',
    estimatedMinutes: 30,
    timeBlock: 'Evening',
    completed: true,
    hasReminder: false,
  },
  {
    id: 't9',
    title: 'Log macros & plan tomorrow’s focus blocks',
    category: 'General',
    priority: 'Low',
    estimatedMinutes: 15,
    timeBlock: 'Evening',
    completed: false,
    hasReminder: true,
    reminderTime: '09:30 PM',
  },
];

export const SAMPLE_WEEKLY_ACTIVITY: WeeklyActivityDay[] = [
  { day: 'Mon', dateLabel: 'Nov 24', dsa: 45, fitness: 50, projects: 70, skills: 30, totalMinutes: 195 },
  { day: 'Tue', dateLabel: 'Nov 25', dsa: 60, fitness: 0, projects: 90, skills: 45, totalMinutes: 195 },
  { day: 'Wed', dateLabel: 'Nov 26', dsa: 50, fitness: 60, projects: 45, skills: 60, totalMinutes: 215 },
  { day: 'Thu', dateLabel: 'Nov 27', dsa: 40, fitness: 45, projects: 80, skills: 30, totalMinutes: 195 },
  { day: 'Fri', dateLabel: 'Nov 28', dsa: 75, fitness: 55, projects: 60, skills: 50, totalMinutes: 240 },
  { day: 'Sat', dateLabel: 'Nov 29', dsa: 90, fitness: 70, projects: 110, skills: 40, totalMinutes: 310 },
  { day: 'Sun', dateLabel: 'Nov 30', dsa: 55, fitness: 55, projects: 60, skills: 50, totalMinutes: 220 },
];

export const SAMPLE_UPCOMING: UpcomingItem[] = [
  {
    id: 'u1',
    title: 'Distributed Systems Study Block',
    type: 'Learning',
    timeLabel: 'Today · 3:00 PM',
    category: 'Skills',
  },
  {
    id: 'u2',
    title: 'Upper Body Push Session',
    type: 'Workout',
    timeLabel: 'Today · 6:30 PM',
    category: 'Fitness',
  },
  {
    id: 'u3',
    title: 'Mock Technical Interview',
    type: 'Reminder',
    timeLabel: 'Tomorrow · 11:00 AM',
    category: 'Career',
  },
  {
    id: 'u4',
    title: 'PulseDB Beta Release Milestone',
    type: 'Deadline',
    timeLabel: 'Dec 4 · 6:00 PM',
    category: 'Projects',
  },
];

export const SAMPLE_NOTIFICATIONS: NotificationItem[] = [
  {
    id: 'n1',
    title: '19-day consistency streak active',
    description: 'Complete 3 more tasks today to lock in day 20.',
    time: '18m ago',
    unread: true,
    category: 'General',
  },
  {
    id: 'n2',
    title: 'DSA daily target almost met',
    description: '3 of 4 problems solved. 1 more to hit your daily goal.',
    time: '2h ago',
    unread: true,
    category: 'DSA',
  },
  {
    id: 'n3',
    title: 'PulseDB deadline in 4 days',
    description: 'Demo Day milestone is scheduled for Dec 4.',
    time: '5h ago',
    unread: false,
    category: 'Projects',
  },
];
