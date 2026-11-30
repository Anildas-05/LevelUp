export type PillarCategory = 'DSA' | 'Fitness' | 'Projects' | 'Skills' | 'Career' | 'General';

export type PriorityLevel = 'High' | 'Medium' | 'Low';

export type TimeBlock = 'Morning' | 'Afternoon' | 'Evening';

export type QuoteCategory =
  | 'Discipline'
  | 'Coding'
  | 'Fitness'
  | 'Career'
  | 'Learning'
  | 'Growth'
  | 'Resilience'
  | 'General';

export type AppRole = 'user' | 'admin';

export const DSA_PLATFORMS = [
  'LeetCode',
  'Codeforces',
  'GeeksForGeeks',
  'HackerRank',
  'CodeChef',
  'Custom',
] as const;

export type DsaPlatform = (typeof DSA_PLATFORMS)[number];

export const DSA_TOPICS = [
  'Arrays',
  'Strings',
  'Linked Lists',
  'Stacks',
  'Queues',
  'Trees',
  'Binary Trees',
  'BST',
  'Graphs',
  'Dynamic Programming',
  'Greedy',
  'Backtracking',
  'Recursion',
  'Sorting',
  'Searching',
  'Sliding Window',
  'Two Pointers',
  'Heaps',
  'Hashing',
  'Tries',
  'Bit Manipulation',
  'Other',
] as const;

export type DsaTopic = (typeof DSA_TOPICS)[number];

export const DSA_DIFFICULTIES = ['Easy', 'Medium', 'Hard'] as const;
export type DsaDifficulty = (typeof DSA_DIFFICULTIES)[number];

export interface DsaProblemRecord {
  id: string;
  user_id: string;
  title: string;
  platform: DsaPlatform;
  problem_url: string | null;
  topic: DsaTopic;
  difficulty: DsaDifficulty;
  status: 'Queued' | 'Attempted' | 'Solved' | 'Revisit';
  solved_date: string; // YYYY-MM-DD
  time_spent_minutes: number | null;
  notes: string;
  solution_reference: string;
  solved_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface DsaProblemInput {
  title: string;
  platform: DsaPlatform;
  problem_url: string;
  topic: DsaTopic;
  difficulty: DsaDifficulty;
  solved_date: string;
  time_spent_minutes: number | null;
  notes: string;
  solution_reference: string;
}

export const MUSCLE_GROUPS = [
  'Chest',
  'Shoulders',
  'Triceps',
  'Back',
  'Biceps',
  'Quads',
  'Hamstrings',
  'Glutes',
  'Calves',
  'Core',
  'Cardio',
  'Full Body',
] as const;

export type MuscleGroup = (typeof MUSCLE_GROUPS)[number];

export interface WorkoutSplitRecord {
  id: string;
  user_id: string;
  name: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface WorkoutDayRecord {
  id: string;
  user_id: string;
  split_id: string;
  day_of_week: number; // 1 = Monday .. 7 = Sunday
  title: string;
  focus_muscles: string;
  is_rest_day: boolean;
  created_at: string;
  updated_at: string;
}

export interface WorkoutExerciseRecord {
  id: string;
  user_id: string;
  workout_day_id: string;
  name: string;
  muscle_group: string;
  sets: number;
  reps: string;
  weight: number;
  weight_unit: 'kg' | 'lbs';
  rest_seconds: number;
  duration_minutes: number | null;
  notes: string;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface WorkoutExerciseInput {
  workout_day_id: string;
  name: string;
  muscle_group: string;
  sets: number;
  reps: string;
  weight: number;
  weight_unit: 'kg' | 'lbs';
  rest_seconds: number;
  duration_minutes: number | null;
  notes: string;
}

export interface WorkoutSessionRecord {
  id: string;
  user_id: string;
  workout_day_id: string | null;
  session_date: string; // YYYY-MM-DD
  workout_name: string;
  duration_minutes: number;
  exercises_completed: number;
  exercises_total: number;
  status: 'In Progress' | 'Completed';
  notes: string;
  started_at: string;
  completed_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface ExerciseLogRecord {
  id: string;
  user_id: string;
  session_id: string;
  exercise_id: string | null;
  exercise_name: string;
  muscle_group: string;
  sets_completed: number;
  reps: string;
  weight: number;
  weight_unit: 'kg' | 'lbs';
  duration_minutes: number | null;
  completed: boolean;
  notes: string;
  logged_date: string;
  created_at: string;
}

export interface BodyMeasurementRecord {
  id: string;
  user_id: string;
  measured_date: string;
  bodyweight: number | null;
  waist: number | null;
  chest: number | null;
  arms: number | null;
  custom_label: string;
  custom_value: number | null;
  unit_system: 'metric' | 'imperial';
  notes: string;
  created_at: string;
}

export interface BodyMeasurementInput {
  measured_date: string;
  bodyweight: number | null;
  waist: number | null;
  chest: number | null;
  arms: number | null;
  custom_label: string;
  custom_value: number | null;
  unit_system: 'metric' | 'imperial';
  notes: string;
}

export const PROJECT_STATUSES = [
  'Idea',
  'Backlog',
  'Planned',
  'In Progress',
  'Review',
  'Completed',
  'On Hold',
] as const;

export type ProjectStatus = (typeof PROJECT_STATUSES)[number];

export const PROJECT_CATEGORIES = [
  'SaaS',
  'Side Hustle',
  'Open Source',
  'Portfolio',
  'Client Work',
  'Research',
  'Other',
] as const;

export type ProjectCategory = (typeof PROJECT_CATEGORIES)[number];

export const PROJECT_TASK_STATUSES = [
  'Backlog',
  'Todo',
  'In Progress',
  'Review',
  'Done',
] as const;

export type ProjectTaskStatus = (typeof PROJECT_TASK_STATUSES)[number];

export interface ProjectRecord {
  id: string;
  user_id: string;
  name: string;
  description: string;
  category: string;
  start_date: string | null;
  target_date: string | null;
  priority: PriorityLevel;
  status: ProjectStatus;
  progress: number;
  tech_stack: string[];
  github_url: string | null;
  deployment_url: string | null;
  notes: string;
  created_at: string;
  updated_at: string;
}

export interface ProjectInput {
  name: string;
  description: string;
  category: string;
  start_date: string | null;
  target_date: string | null;
  priority: PriorityLevel;
  status: ProjectStatus;
  progress: number;
  tech_stack: string[];
  github_url: string;
  deployment_url: string;
  notes: string;
}

export interface ProjectMilestoneRecord {
  id: string;
  user_id: string;
  project_id: string;
  title: string;
  due_date: string | null;
  completed: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface ProjectTaskRecord {
  id: string;
  user_id: string;
  project_id: string;
  milestone_id: string | null;
  title: string;
  status: ProjectTaskStatus;
  priority: PriorityLevel;
  due_date: string | null;
  notes: string;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface ProjectSubtaskRecord {
  id: string;
  user_id: string;
  task_id: string;
  title: string;
  completed: boolean;
  sort_order: number;
  created_at: string;
}

export const APPLICATION_STATUSES = [
  'Interested',
  'Applied',
  'Assessment',
  'Interview',
  'Selected',
  'Rejected',
  'On Hold',
] as const;

export type ApplicationStatus = (typeof APPLICATION_STATUSES)[number];

export interface JobApplicationRecord {
  id: string;
  user_id: string;
  company_name: string;
  job_role: string;
  application_url: string | null;
  applied_date: string | null;
  assessment_date: string | null;
  interview_date: string | null;
  deadline: string | null;
  status: ApplicationStatus;
  notes: string;
  created_at: string;
  updated_at: string;
}

export interface JobApplicationInput {
  company_name: string;
  job_role: string;
  application_url: string;
  applied_date: string | null;
  assessment_date: string | null;
  interview_date: string | null;
  deadline: string | null;
  status: ApplicationStatus;
  notes: string;
}

export const PLACEMENT_PREP_CATEGORIES = [
  'Aptitude',
  'DSA',
  'Technical Interviews',
  'HR Preparation',
  'Mock Interviews',
  'Resume Preparation',
  'Communication',
  'Company Research',
  'Coding Assessments',
  'System Design',
] as const;

export type PlacementPrepCategory = (typeof PLACEMENT_PREP_CATEGORIES)[number];

export interface PlacementPrepTaskRecord {
  id: string;
  user_id: string;
  application_id: string | null;
  category: PlacementPrepCategory;
  title: string;
  priority: PriorityLevel;
  due_date: string | null;
  completed: boolean;
  notes: string;
  resource_url: string | null;
  created_at: string;
  updated_at: string;
}

export interface PlacementPrepTaskInput {
  application_id: string | null;
  category: PlacementPrepCategory;
  title: string;
  priority: PriorityLevel;
  due_date: string | null;
  notes: string;
  resource_url: string;
}

export const SKILL_CATEGORIES = [
  'MERN Stack',
  'Web Development',
  'React',
  'Node.js',
  'Express',
  'MongoDB',
  'Java',
  'Python',
  'Machine Learning',
  'Deep Learning',
  'MLOps',
  'DevOps',
  'Docker',
  'Kubernetes',
  'AWS',
  'Cloud',
  'System Design',
  'SQL',
  'Git',
  'Generative AI',
  'Data Science',
  'Custom',
] as const;

export type SkillCategory = (typeof SKILL_CATEGORIES)[number];

export const SKILL_LEVELS = [
  'Beginner',
  'Intermediate',
  'Advanced',
  'Expert',
] as const;

export type SkillLevel = (typeof SKILL_LEVELS)[number];

export type SkillStatus =
  | 'Queued'
  | 'Active'
  | 'In Progress'
  | 'On Track'
  | 'Completed';

export interface SkillRecord {
  id: string;
  user_id: string;
  name: string;
  category: string;
  current_level: SkillLevel;
  target_level: SkillLevel;
  progress: number;
  learning_hours: number;
  weekly_target_hours: number;
  status: SkillStatus;
  start_date: string | null;
  target_date: string | null;
  notes: string;
  created_at: string;
  updated_at: string;
}

export interface SkillInput {
  name: string;
  category: string;
  current_level: SkillLevel;
  target_level: SkillLevel;
  progress: number;
  learning_hours: number;
  weekly_target_hours: number;
  status: SkillStatus;
  start_date: string | null;
  target_date: string | null;
  notes: string;
  seedMernRoadmap?: boolean;
}

export interface SkillModuleRecord {
  id: string;
  user_id: string;
  skill_id: string;
  title: string;
  description: string;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export type RoadmapNodeStatus = 'Upcoming' | 'In Progress' | 'Completed';

export interface SkillTopicRecord {
  id: string;
  user_id: string;
  skill_id: string;
  module_id: string;
  title: string;
  status: RoadmapNodeStatus;
  completed: boolean;
  deadline: string | null;
  notes: string;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface SkillTopicSubtaskRecord {
  id: string;
  user_id: string;
  topic_id: string;
  title: string;
  completed: boolean;
  sort_order: number;
  created_at: string;
}

export type ResourceType =
  | 'Article'
  | 'Video'
  | 'Docs'
  | 'Course'
  | 'Repo'
  | 'Other';

export interface SkillResourceRecord {
  id: string;
  user_id: string;
  skill_id: string;
  topic_id: string | null;
  title: string;
  url: string;
  resource_type: ResourceType;
  created_at: string;
}

export interface LearningLogRecord {
  id: string;
  user_id: string;
  skill_id: string | null;
  topic_id: string | null;
  topic: string;
  duration_minutes: number;
  notes: string;
  resource_url: string | null;
  logged_date: string;
  logged_at: string;
  created_at: string;
}

export interface LearningGoalRecord {
  user_id: string;
  weekly_hours_target: number;
  daily_minutes_target: number;
  created_at: string;
  updated_at: string;
}

export const RINGTONE_OPTIONS = [
  'Gentle',
  'Chime',
  'Digital',
  'Bell',
  'Motivational',
  'Default',
] as const;

export type RingtoneName = (typeof RINGTONE_OPTIONS)[number];

export type RepeatRule = 'None' | 'Daily' | 'Weekdays' | 'Weekly' | 'Monthly';

export type ConsistencyRule = 'any_pillar' | 'two_pillars' | 'all_planned';

export type NotificationFrequency =
  | 'Immediate'
  | 'Hourly Digest'
  | 'Daily Summary';

export interface ReminderRecord {
  id: string;
  user_id: string;
  title: string;
  category: PillarCategory;
  priority: PriorityLevel;
  time_block: TimeBlock;
  estimated_minutes: number;
  remind_at: string | null;
  remind_date: string | null;
  remind_time: string | null;
  repeat_rule: RepeatRule;
  snoozed_until: string | null;
  linked_module: string | null;
  notes: string;
  completed: boolean;
  created_at: string;
  updated_at: string;
}

export interface ReminderInput {
  title: string;
  category: PillarCategory;
  priority: PriorityLevel;
  time_block: TimeBlock;
  estimated_minutes: number;
  remind_date: string | null;
  remind_time: string | null;
  repeat_rule: RepeatRule;
  linked_module: string;
  notes: string;
}

export interface CalendarEventRecord {
  id: string;
  user_id: string;
  title: string;
  category: PillarCategory;
  event_type: 'Reminder' | 'Deadline' | 'Workout' | 'Learning';
  event_date: string | null;
  starts_at: string;
  ends_at: string | null;
  all_day: boolean;
  status: 'Planned' | 'Completed' | 'Missed';
  notes: string;
  created_at: string;
  updated_at: string;
}

export interface NotificationPreferencesRecord {
  user_id: string;
  push_enabled: boolean;
  reminders_enabled: boolean;
  ringtone: RingtoneName;
  notification_sound: RingtoneName;
  vibration_enabled: boolean;
  frequency: NotificationFrequency;
  quiet_hours_enabled: boolean;
  quiet_start: string;
  quiet_end: string;
  consistency_rule: ConsistencyRule;
  created_at: string;
  updated_at: string;
}

export interface PublicProfileSnapshot {
  weekly?: {
    dsaSolved: number;
    workouts: number;
    learningHours: number;
    tasksDone: number;
  };
  monthly?: {
    dsaSolved: number;
    workouts: number;
    learningHours: number;
    projectsCompleted: number;
  };
  dsa?: {
    totalSolved: number;
    currentStreak: number;
    longestStreak: number;
  };
  streaks?: {
    globalCurrent: number;
    globalLongest: number;
  };
  fitness?: {
    workoutsThisMonth: number;
    weeklyStreak: number;
    totalMinutes: number;
  };
  skills?: {
    activeCount: number;
    completedCount: number;
    totalHours: number;
  };
  projects?: {
    activeCount: number;
    completedCount: number;
  };
  achievements?: string[];
  updatedAt?: string;
}

export interface PublicProfileRecord {
  user_id: string;
  username: string;
  display_name: string;
  bio: string;
  avatar_url: string | null;
  is_enabled: boolean;
  share_dsa: boolean;
  share_streaks: boolean;
  share_fitness: boolean;
  share_skills: boolean;
  share_projects: boolean;
  share_achievements: boolean;
  snapshot_stats: PublicProfileSnapshot;
  created_at: string;
  updated_at: string;
}

export interface PrivacyPreferences {
  public_profile: boolean;
  show_streaks: boolean;
  show_projects: boolean;
}

export interface ProfileRecord {
  id: string;
  full_name: string | null;
  username: string | null;
  email: string;
  avatar_url: string | null;
  bio: string;
  timezone: string;
  privacy_preferences: PrivacyPreferences;
  created_at: string;
  updated_at: string;
}

export interface UserSettingsRecord {
  user_id: string;
  theme: 'dark' | 'light';
  daily_dsa_target: number;
  weekly_learning_target_hours: number;
  email_notifications: boolean;
  reminder_notifications: boolean;
  created_at: string;
  updated_at: string;
}

export interface FocusTask {
  id: string;
  title: string;
  category: PillarCategory;
  priority: PriorityLevel;
  estimatedMinutes: number;
  timeBlock: TimeBlock;
  completed: boolean;
  hasReminder: boolean;
  reminderTime?: string;
}

export interface UpcomingItem {
  id: string;
  title: string;
  type: 'Reminder' | 'Deadline' | 'Workout' | 'Learning';
  timeLabel: string;
  category: PillarCategory;
}

export interface WeeklyActivityDay {
  day: string;
  dateLabel: string;
  dsa: number;
  fitness: number;
  projects: number;
  skills: number;
  totalMinutes: number;
}

export interface PillarSummary {
  dsa: {
    solvedToday: number;
    dailyTarget: number;
    streakDays: number;
    lastTopic: string;
  };
  fitness: {
    workoutName: string;
    exercisesCompleted: number;
    exercisesTotal: number;
    status: 'Completed' | 'In Progress' | 'Scheduled';
  };
  projects: {
    activeCount: number;
    todaysPriority: string;
    upcomingDeadline: string;
  };
  skills: {
    activeCount: number;
    hoursThisWeek: number;
    weeklyTargetHours: number;
    focusSkill: string;
  };
}

export interface DailyOverviewStats {
  completionPercent: number;
  tasksCompleted: number;
  totalTasks: number;
  streakDays: number;
  weeklyTrendDelta: string;
}

export interface MotivationalQuote {
  id: string;
  text: string;
  author: string;
  category: QuoteCategory;
  isActive?: boolean;
}

export interface NotificationItem {
  id: string;
  title: string;
  description: string;
  time: string;
  unread: boolean;
  category: PillarCategory;
}

export interface UserProfile {
  name: string;
  handle: string;
  role: string;
  email: string;
  avatarInitials: string;
  level: number;
  xpLabel: string;
  timezone: string;
}
