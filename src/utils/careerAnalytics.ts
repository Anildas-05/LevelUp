import {
  APPLICATION_STATUSES,
  ApplicationStatus,
  JobApplicationRecord,
  PLACEMENT_PREP_CATEGORIES,
  PlacementPrepCategory,
  PlacementPrepTaskRecord,
  ProjectRecord,
  ProjectTaskRecord,
} from '@/types/levelup';
import { getTodayDateStr, resolveUserTimezone } from '@/utils/dsaAnalytics';

export interface CareerAnalyticsSummary {
  todayStr: string;
  activeProjectsCount: number;
  completedProjectsCount: number;
  inProgressProjectsCount: number;
  averageActiveProgress: number;
  totalTasksCount: number;
  completedTasksCount: number;
  upcomingDeadlines: ProjectRecord[];
  todaysPriorityTasks: ProjectTaskRecord[];
  todaysProjectPriorityLabel: string;
  nearestDeadlineLabel: string;
  totalApplications: number;
  pipelineCounts: Record<ApplicationStatus, number>;
  prepTotalCount: number;
  prepCompletedCount: number;
  prepCompletionPercent: number;
  prepCategoryStats: {
    category: PlacementPrepCategory;
    total: number;
    completed: number;
    percent: number;
  }[];
}

export function computeCareerAnalytics(params: {
  projects: ProjectRecord[];
  projectTasks: ProjectTaskRecord[];
  applications: JobApplicationRecord[];
  prepTasks: PlacementPrepTaskRecord[];
  preferredTimezone?: string | null;
}): CareerAnalyticsSummary {
  const { projects, projectTasks, applications, prepTasks, preferredTimezone } = params;
  const timezone = resolveUserTimezone(preferredTimezone);
  const todayStr = getTodayDateStr(timezone);

  const activeProjects = projects.filter(
    (p) => p.status !== 'Completed' && p.status !== 'On Hold'
  );
  const completedProjects = projects.filter((p) => p.status === 'Completed');
  const inProgressProjects = projects.filter((p) => p.status === 'In Progress');

  const averageActiveProgress =
    activeProjects.length > 0
      ? Math.round(
          activeProjects.reduce((acc, p) => acc + p.progress, 0) /
            activeProjects.length
        )
      : 0;

  const totalTasksCount = projectTasks.length;
  const completedTasksCount = projectTasks.filter((t) => t.status === 'Done').length;

  const upcomingDeadlines = projects
    .filter((p) => p.status !== 'Completed' && Boolean(p.target_date))
    .sort((a, b) => (a.target_date || '').localeCompare(b.target_date || ''));

  const todaysPriorityTasks = projectTasks
    .filter(
      (t) =>
        t.status !== 'Done' &&
        (t.priority === 'High' || (t.due_date && t.due_date <= todayStr))
    )
    .slice(0, 6);

  const topProject =
    inProgressProjects.find((p) => p.priority === 'High') ??
    inProgressProjects[0] ??
    activeProjects[0];

  const todaysProjectPriorityLabel =
    todaysPriorityTasks[0]?.title ??
    topProject?.name ??
    'Create a project to set your priority';

  const nearestProject = upcomingDeadlines[0];
  const nearestDeadlineLabel = nearestProject?.target_date
    ? `${nearestProject.name} · ${nearestProject.target_date}`
    : 'No deadline set';

  const pipelineCounts = APPLICATION_STATUSES.reduce((acc, status) => {
    acc[status] = 0;
    return acc;
  }, {} as Record<ApplicationStatus, number>);

  for (const app of applications) {
    pipelineCounts[app.status] = (pipelineCounts[app.status] ?? 0) + 1;
  }

  const prepTotalCount = prepTasks.length;
  const prepCompletedCount = prepTasks.filter((t) => t.completed).length;
  const prepCompletionPercent =
    prepTotalCount > 0 ? Math.round((prepCompletedCount / prepTotalCount) * 100) : 0;

  const prepCategoryStats = PLACEMENT_PREP_CATEGORIES.map((category) => {
    const items = prepTasks.filter((t) => t.category === category);
    const done = items.filter((t) => t.completed).length;
    return {
      category,
      total: items.length,
      completed: done,
      percent: items.length > 0 ? Math.round((done / items.length) * 100) : 0,
    };
  });

  return {
    todayStr,
    activeProjectsCount: activeProjects.length,
    completedProjectsCount: completedProjects.length,
    inProgressProjectsCount: inProgressProjects.length,
    averageActiveProgress,
    totalTasksCount,
    completedTasksCount,
    upcomingDeadlines,
    todaysPriorityTasks,
    todaysProjectPriorityLabel,
    nearestDeadlineLabel,
    totalApplications: applications.length,
    pipelineCounts,
    prepTotalCount,
    prepCompletedCount,
    prepCompletionPercent,
    prepCategoryStats,
  };
}
