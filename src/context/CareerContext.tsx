import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { useAuth } from '@/context/AuthContext';
import {
  CareerBundle,
  createJobApplication,
  createMilestone,
  createPrepTask,
  createProject,
  createProjectTask,
  createSubtask,
  deleteJobApplication,
  deleteMilestone,
  deletePrepTask,
  deleteProject,
  deleteProjectTask,
  deleteSubtask,
  fetchCareerBundle,
  moveProjectTaskStatus,
  toggleMilestone,
  togglePrepTask,
  toggleSubtask,
  updateApplicationStatus,
  updateJobApplication,
  updatePrepTask,
  updateProject,
  updateProjectNotes,
  updateProjectStatus,
} from '@/services/careerService';
import {
  ApplicationStatus,
  JobApplicationInput,
  PlacementPrepTaskInput,
  PriorityLevel,
  ProjectInput,
  ProjectRecord,
  ProjectStatus,
  ProjectTaskStatus,
} from '@/types/levelup';
import {
  CareerAnalyticsSummary,
  computeCareerAnalytics,
} from '@/utils/careerAnalytics';

interface CareerContextValue extends CareerBundle {
  loading: boolean;
  error: string | null;
  analytics: CareerAnalyticsSummary;
  refreshCareer: () => Promise<void>;
  addProject: (input: ProjectInput) => Promise<{ data: ProjectRecord | null; error: string | null }>;
  editProject: (projectId: string, input: ProjectInput) => Promise<{ error: string | null }>;
  changeProjectStatus: (projectId: string, status: ProjectStatus) => Promise<{ error: string | null }>;
  saveProjectNotes: (projectId: string, notes: string) => Promise<{ error: string | null }>;
  removeProject: (projectId: string) => Promise<{ error: string | null }>;
  addMilestone: (projectId: string, title: string, dueDate: string | null) => Promise<{ error: string | null }>;
  setMilestoneCompleted: (milestoneId: string, completed: boolean) => Promise<{ error: string | null }>;
  removeMilestone: (milestoneId: string) => Promise<{ error: string | null }>;
  addProjectTask: (params: {
    project_id: string;
    milestone_id: string | null;
    title: string;
    status: ProjectTaskStatus;
    priority: PriorityLevel;
    due_date: string | null;
    notes: string;
  }) => Promise<{ error: string | null }>;
  moveTaskStatus: (taskId: string, status: ProjectTaskStatus) => Promise<{ error: string | null }>;
  removeProjectTask: (taskId: string) => Promise<{ error: string | null }>;
  addSubtask: (taskId: string, title: string) => Promise<{ error: string | null }>;
  setSubtaskCompleted: (subtaskId: string, completed: boolean) => Promise<{ error: string | null }>;
  removeSubtask: (subtaskId: string) => Promise<{ error: string | null }>;
  addApplication: (input: JobApplicationInput) => Promise<{ error: string | null }>;
  editApplication: (applicationId: string, input: JobApplicationInput) => Promise<{ error: string | null }>;
  changeApplicationStatus: (applicationId: string, status: ApplicationStatus) => Promise<{ error: string | null }>;
  removeApplication: (applicationId: string) => Promise<{ error: string | null }>;
  addPrepTask: (input: PlacementPrepTaskInput) => Promise<{ error: string | null }>;
  editPrepTask: (taskId: string, input: PlacementPrepTaskInput) => Promise<{ error: string | null }>;
  setPrepTaskCompleted: (taskId: string, completed: boolean) => Promise<{ error: string | null }>;
  removePrepTask: (taskId: string) => Promise<{ error: string | null }>;
}

const EMPTY_CAREER: CareerBundle = {
  projects: [],
  milestones: [],
  projectTasks: [],
  subtasks: [],
  applications: [],
  prepTasks: [],
};

const CareerContext = createContext<CareerContextValue | undefined>(undefined);

export function CareerProvider({ children }: { children: React.ReactNode }) {
  const { isConfigured, user, profile } = useAuth();
  const [bundle, setBundle] = useState<CareerBundle>(EMPTY_CAREER);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const refreshCareer = useCallback(async () => {
    if (!isConfigured || !user) {
      setBundle(EMPTY_CAREER);
      setLoading(false);
      setError(null);
      return;
    }

    setLoading(true);
    setError(null);
    const res = await fetchCareerBundle(user.id);
    if (res.error) {
      setError(res.error);
    } else {
      setBundle(res.data);
    }
    setLoading(false);
  }, [isConfigured, user]);

  useEffect(() => {
    refreshCareer();
  }, [refreshCareer]);

  const addProject = useCallback(
    async (input: ProjectInput) => {
      if (!user) return { data: null, error: 'Sign in with Supabase to create projects.' };
      const res = await createProject(user.id, input);
      if (!res.error) await refreshCareer();
      return res;
    },
    [user, refreshCareer]
  );

  const editProject = useCallback(
    async (projectId: string, input: ProjectInput) => {
      if (!user) return { error: 'Not authenticated.' };
      const res = await updateProject(user.id, projectId, input);
      if (!res.error) await refreshCareer();
      return res;
    },
    [user, refreshCareer]
  );

  const changeProjectStatus = useCallback(
    async (projectId: string, status: ProjectStatus) => {
      if (!user) return { error: 'Not authenticated.' };
      const res = await updateProjectStatus(user.id, projectId, status);
      if (!res.error) await refreshCareer();
      return res;
    },
    [user, refreshCareer]
  );

  const saveProjectNotes = useCallback(
    async (projectId: string, notes: string) => {
      if (!user) return { error: 'Not authenticated.' };
      const res = await updateProjectNotes(user.id, projectId, notes);
      if (!res.error) await refreshCareer();
      return res;
    },
    [user, refreshCareer]
  );

  const removeProject = useCallback(
    async (projectId: string) => {
      if (!user) return { error: 'Not authenticated.' };
      const res = await deleteProject(user.id, projectId);
      if (!res.error) await refreshCareer();
      return res;
    },
    [user, refreshCareer]
  );

  const addMilestone = useCallback(
    async (projectId: string, title: string, dueDate: string | null) => {
      if (!user) return { error: 'Not authenticated.' };
      const res = await createMilestone(user.id, projectId, title, dueDate);
      if (!res.error) await refreshCareer();
      return res;
    },
    [user, refreshCareer]
  );

  const setMilestoneCompleted = useCallback(
    async (milestoneId: string, completed: boolean) => {
      if (!user) return { error: 'Not authenticated.' };
      const res = await toggleMilestone(user.id, milestoneId, completed);
      if (!res.error) await refreshCareer();
      return res;
    },
    [user, refreshCareer]
  );

  const removeMilestone = useCallback(
    async (milestoneId: string) => {
      if (!user) return { error: 'Not authenticated.' };
      const res = await deleteMilestone(user.id, milestoneId);
      if (!res.error) await refreshCareer();
      return res;
    },
    [user, refreshCareer]
  );

  const addProjectTask = useCallback(
    async (params: {
      project_id: string;
      milestone_id: string | null;
      title: string;
      status: ProjectTaskStatus;
      priority: PriorityLevel;
      due_date: string | null;
      notes: string;
    }) => {
      if (!user) return { error: 'Not authenticated.' };
      const res = await createProjectTask(user.id, params);
      if (!res.error) await refreshCareer();
      return res;
    },
    [user, refreshCareer]
  );

  const moveTaskStatus = useCallback(
    async (taskId: string, status: ProjectTaskStatus) => {
      if (!user) return { error: 'Not authenticated.' };
      const res = await moveProjectTaskStatus(user.id, taskId, status);
      if (!res.error) await refreshCareer();
      return res;
    },
    [user, refreshCareer]
  );

  const removeProjectTask = useCallback(
    async (taskId: string) => {
      if (!user) return { error: 'Not authenticated.' };
      const res = await deleteProjectTask(user.id, taskId);
      if (!res.error) await refreshCareer();
      return res;
    },
    [user, refreshCareer]
  );

  const addSubtask = useCallback(
    async (taskId: string, title: string) => {
      if (!user) return { error: 'Not authenticated.' };
      const res = await createSubtask(user.id, taskId, title);
      if (!res.error) await refreshCareer();
      return res;
    },
    [user, refreshCareer]
  );

  const setSubtaskCompleted = useCallback(
    async (subtaskId: string, completed: boolean) => {
      if (!user) return { error: 'Not authenticated.' };
      const res = await toggleSubtask(user.id, subtaskId, completed);
      if (!res.error) await refreshCareer();
      return res;
    },
    [user, refreshCareer]
  );

  const removeSubtask = useCallback(
    async (subtaskId: string) => {
      if (!user) return { error: 'Not authenticated.' };
      const res = await deleteSubtask(user.id, subtaskId);
      if (!res.error) await refreshCareer();
      return res;
    },
    [user, refreshCareer]
  );

  const addApplication = useCallback(
    async (input: JobApplicationInput) => {
      if (!user) return { error: 'Sign in with Supabase to track applications.' };
      const res = await createJobApplication(user.id, input);
      if (!res.error) await refreshCareer();
      return res;
    },
    [user, refreshCareer]
  );

  const editApplication = useCallback(
    async (applicationId: string, input: JobApplicationInput) => {
      if (!user) return { error: 'Not authenticated.' };
      const res = await updateJobApplication(user.id, applicationId, input);
      if (!res.error) await refreshCareer();
      return res;
    },
    [user, refreshCareer]
  );

  const changeApplicationStatus = useCallback(
    async (applicationId: string, status: ApplicationStatus) => {
      if (!user) return { error: 'Not authenticated.' };
      const res = await updateApplicationStatus(user.id, applicationId, status);
      if (!res.error) await refreshCareer();
      return res;
    },
    [user, refreshCareer]
  );

  const removeApplication = useCallback(
    async (applicationId: string) => {
      if (!user) return { error: 'Not authenticated.' };
      const res = await deleteJobApplication(user.id, applicationId);
      if (!res.error) await refreshCareer();
      return res;
    },
    [user, refreshCareer]
  );

  const addPrepTask = useCallback(
    async (input: PlacementPrepTaskInput) => {
      if (!user) return { error: 'Sign in with Supabase to add prep tasks.' };
      const res = await createPrepTask(user.id, input);
      if (!res.error) await refreshCareer();
      return res;
    },
    [user, refreshCareer]
  );

  const editPrepTask = useCallback(
    async (taskId: string, input: PlacementPrepTaskInput) => {
      if (!user) return { error: 'Not authenticated.' };
      const res = await updatePrepTask(user.id, taskId, input);
      if (!res.error) await refreshCareer();
      return res;
    },
    [user, refreshCareer]
  );

  const setPrepTaskCompleted = useCallback(
    async (taskId: string, completed: boolean) => {
      if (!user) return { error: 'Not authenticated.' };
      const res = await togglePrepTask(user.id, taskId, completed);
      if (!res.error) await refreshCareer();
      return res;
    },
    [user, refreshCareer]
  );

  const removePrepTask = useCallback(
    async (taskId: string) => {
      if (!user) return { error: 'Not authenticated.' };
      const res = await deletePrepTask(user.id, taskId);
      if (!res.error) await refreshCareer();
      return res;
    },
    [user, refreshCareer]
  );

  const analytics = useMemo(
    () =>
      computeCareerAnalytics({
        projects: bundle.projects,
        projectTasks: bundle.projectTasks,
        applications: bundle.applications,
        prepTasks: bundle.prepTasks,
        preferredTimezone: profile?.timezone,
      }),
    [bundle, profile?.timezone]
  );

  return (
    <CareerContext.Provider
      value={{
        ...bundle,
        loading,
        error,
        analytics,
        refreshCareer,
        addProject,
        editProject,
        changeProjectStatus,
        saveProjectNotes,
        removeProject,
        addMilestone,
        setMilestoneCompleted,
        removeMilestone,
        addProjectTask,
        moveTaskStatus,
        removeProjectTask,
        addSubtask,
        setSubtaskCompleted,
        removeSubtask,
        addApplication,
        editApplication,
        changeApplicationStatus,
        removeApplication,
        addPrepTask,
        editPrepTask,
        setPrepTaskCompleted,
        removePrepTask,
      }}
    >
      {children}
    </CareerContext.Provider>
  );
}

export function useCareer() {
  const ctx = useContext(CareerContext);
  if (!ctx) {
    throw new Error('useCareer must be used within a CareerProvider');
  }
  return ctx;
}
