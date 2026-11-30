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
  createLearningLog,
  createSkill,
  createSkillModule,
  createSkillResource,
  createSkillTopic,
  createTopicSubtask,
  deleteSkill,
  deleteSkillModule,
  deleteSkillResource,
  deleteSkillTopic,
  deleteTopicSubtask,
  fetchSkillsBundle,
  persistTopicOrder,
  SkillsBundle,
  syncSkillProgressFromTopics,
  toggleTopicSubtask,
  updateSkill,
  updateSkillTopic,
  upsertWeeklyLearningGoal,
} from '@/services/skillsService';
import {
  ResourceType,
  RoadmapNodeStatus,
  SkillInput,
  SkillRecord,
} from '@/types/levelup';
import {
  computeSkillsAnalytics,
  SkillsAnalyticsSummary,
} from '@/utils/skillsAnalytics';

interface SkillsContextValue extends SkillsBundle {
  loading: boolean;
  error: string | null;
  analytics: SkillsAnalyticsSummary;
  refreshSkills: () => Promise<void>;
  addSkill: (input: SkillInput) => Promise<{ data: SkillRecord | null; error: string | null }>;
  editSkill: (skillId: string, input: SkillInput) => Promise<{ error: string | null }>;
  removeSkill: (skillId: string) => Promise<{ error: string | null }>;
  addModule: (skillId: string, title: string, description: string) => Promise<{ error: string | null }>;
  removeModule: (moduleId: string) => Promise<{ error: string | null }>;
  addTopic: (params: {
    skill_id: string;
    module_id: string;
    title: string;
    status: RoadmapNodeStatus;
    deadline: string | null;
    notes: string;
  }) => Promise<{ error: string | null }>;
  editTopic: (
    topicId: string,
    skillId: string,
    updates: Partial<{
      title: string;
      status: RoadmapNodeStatus;
      completed: boolean;
      deadline: string | null;
      notes: string;
    }>
  ) => Promise<{ error: string | null }>;
  moveTopicOrder: (
    moduleId: string,
    topicId: string,
    direction: 'up' | 'down'
  ) => Promise<{ error: string | null }>;
  removeTopic: (topicId: string, skillId: string) => Promise<{ error: string | null }>;
  addTopicSubtask: (topicId: string, title: string) => Promise<{ error: string | null }>;
  setTopicSubtaskCompleted: (subtaskId: string, completed: boolean) => Promise<{ error: string | null }>;
  removeTopicSubtask: (subtaskId: string) => Promise<{ error: string | null }>;
  addResource: (params: {
    skill_id: string;
    topic_id: string | null;
    title: string;
    url: string;
    resource_type: ResourceType;
  }) => Promise<{ error: string | null }>;
  removeResource: (resourceId: string) => Promise<{ error: string | null }>;
  logLearningSession: (params: {
    skill_id: string | null;
    topic_id: string | null;
    topic: string;
    duration_minutes: number;
    notes: string;
    resource_url: string;
    logged_date: string;
  }) => Promise<{ error: string | null }>;
  updateWeeklyGoal: (hours: number) => Promise<{ error: string | null }>;
}

const EMPTY_SKILLS: SkillsBundle = {
  skills: [],
  modules: [],
  topics: [],
  subtasks: [],
  resources: [],
  learningLogs: [],
  learningGoal: null,
};

const SkillsContext = createContext<SkillsContextValue | undefined>(undefined);

export function SkillsProvider({ children }: { children: React.ReactNode }) {
  const { isConfigured, user, profile, settings, refreshAccountData } = useAuth();
  const [bundle, setBundle] = useState<SkillsBundle>(EMPTY_SKILLS);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const refreshSkills = useCallback(async () => {
    if (!isConfigured || !user) {
      setBundle(EMPTY_SKILLS);
      setLoading(false);
      setError(null);
      return;
    }

    setLoading(true);
    setError(null);
    const res = await fetchSkillsBundle(user.id);
    if (res.error) {
      setError(res.error);
    } else {
      setBundle(res.data);
    }
    setLoading(false);
  }, [isConfigured, user]);

  useEffect(() => {
    refreshSkills();
  }, [refreshSkills]);

  const addSkill = useCallback(
    async (input: SkillInput) => {
      if (!user) return { data: null, error: 'Sign in with Supabase to create skills.' };
      const res = await createSkill(user.id, input);
      if (!res.error) await refreshSkills();
      return res;
    },
    [user, refreshSkills]
  );

  const editSkill = useCallback(
    async (skillId: string, input: SkillInput) => {
      if (!user) return { error: 'Not authenticated.' };
      const res = await updateSkill(user.id, skillId, input);
      if (!res.error) await refreshSkills();
      return res;
    },
    [user, refreshSkills]
  );

  const removeSkill = useCallback(
    async (skillId: string) => {
      if (!user) return { error: 'Not authenticated.' };
      const res = await deleteSkill(user.id, skillId);
      if (!res.error) await refreshSkills();
      return res;
    },
    [user, refreshSkills]
  );

  const addModule = useCallback(
    async (skillId: string, title: string, description: string) => {
      if (!user) return { error: 'Not authenticated.' };
      const count = bundle.modules.filter((m) => m.skill_id === skillId).length;
      const res = await createSkillModule(user.id, skillId, title, description, count);
      if (!res.error) await refreshSkills();
      return res;
    },
    [user, bundle.modules, refreshSkills]
  );

  const removeModule = useCallback(
    async (moduleId: string) => {
      if (!user) return { error: 'Not authenticated.' };
      const res = await deleteSkillModule(user.id, moduleId);
      if (!res.error) await refreshSkills();
      return res;
    },
    [user, refreshSkills]
  );

  const addTopic = useCallback(
    async (params: {
      skill_id: string;
      module_id: string;
      title: string;
      status: RoadmapNodeStatus;
      deadline: string | null;
      notes: string;
    }) => {
      if (!user) return { error: 'Not authenticated.' };
      const count = bundle.topics.filter(
        (t) => t.module_id === params.module_id
      ).length;
      const res = await createSkillTopic(user.id, { ...params, sort_order: count });
      if (!res.error) {
        await syncSkillProgressFromTopics(user.id, params.skill_id);
        await refreshSkills();
      }
      return res;
    },
    [user, bundle.topics, refreshSkills]
  );

  const editTopic = useCallback(
    async (
      topicId: string,
      skillId: string,
      updates: Partial<{
        title: string;
        status: RoadmapNodeStatus;
        completed: boolean;
        deadline: string | null;
        notes: string;
      }>
    ) => {
      if (!user) return { error: 'Not authenticated.' };
      const res = await updateSkillTopic(user.id, topicId, updates);
      if (!res.error) {
        await syncSkillProgressFromTopics(user.id, skillId);
        await refreshSkills();
      }
      return res;
    },
    [user, refreshSkills]
  );

  const moveTopicOrder = useCallback(
    async (moduleId: string, topicId: string, direction: 'up' | 'down') => {
      if (!user) return { error: 'Not authenticated.' };
      const modTopics = bundle.topics
        .filter((t) => t.module_id === moduleId)
        .sort((a, b) => a.sort_order - b.sort_order);

      const idx = modTopics.findIndex((t) => t.id === topicId);
      if (idx === -1) return { error: null };
      const targetIdx = direction === 'up' ? idx - 1 : idx + 1;
      if (targetIdx < 0 || targetIdx >= modTopics.length) return { error: null };

      const reordered = [...modTopics];
      const [moved] = reordered.splice(idx, 1);
      reordered.splice(targetIdx, 0, moved);

      const res = await persistTopicOrder(
        user.id,
        reordered.map((t) => t.id)
      );
      if (!res.error) await refreshSkills();
      return res;
    },
    [user, bundle.topics, refreshSkills]
  );

  const removeTopic = useCallback(
    async (topicId: string, skillId: string) => {
      if (!user) return { error: 'Not authenticated.' };
      const res = await deleteSkillTopic(user.id, topicId);
      if (!res.error) {
        await syncSkillProgressFromTopics(user.id, skillId);
        await refreshSkills();
      }
      return res;
    },
    [user, refreshSkills]
  );

  const addTopicSubtask = useCallback(
    async (topicId: string, title: string) => {
      if (!user) return { error: 'Not authenticated.' };
      const res = await createTopicSubtask(user.id, topicId, title);
      if (!res.error) await refreshSkills();
      return res;
    },
    [user, refreshSkills]
  );

  const setTopicSubtaskCompleted = useCallback(
    async (subtaskId: string, completed: boolean) => {
      if (!user) return { error: 'Not authenticated.' };
      const res = await toggleTopicSubtask(user.id, subtaskId, completed);
      if (!res.error) await refreshSkills();
      return res;
    },
    [user, refreshSkills]
  );

  const removeTopicSubtask = useCallback(
    async (subtaskId: string) => {
      if (!user) return { error: 'Not authenticated.' };
      const res = await deleteTopicSubtask(user.id, subtaskId);
      if (!res.error) await refreshSkills();
      return res;
    },
    [user, refreshSkills]
  );

  const addResource = useCallback(
    async (params: {
      skill_id: string;
      topic_id: string | null;
      title: string;
      url: string;
      resource_type: ResourceType;
    }) => {
      if (!user) return { error: 'Not authenticated.' };
      const res = await createSkillResource(user.id, params);
      if (!res.error) await refreshSkills();
      return res;
    },
    [user, refreshSkills]
  );

  const removeResource = useCallback(
    async (resourceId: string) => {
      if (!user) return { error: 'Not authenticated.' };
      const res = await deleteSkillResource(user.id, resourceId);
      if (!res.error) await refreshSkills();
      return res;
    },
    [user, refreshSkills]
  );

  const logLearningSession = useCallback(
    async (params: {
      skill_id: string | null;
      topic_id: string | null;
      topic: string;
      duration_minutes: number;
      notes: string;
      resource_url: string;
      logged_date: string;
    }) => {
      if (!user) return { error: 'Sign in with Supabase to log learning sessions.' };
      const res = await createLearningLog(user.id, params);
      if (!res.error) await refreshSkills();
      return res;
    },
    [user, refreshSkills]
  );

  const updateWeeklyGoal = useCallback(
    async (hours: number) => {
      if (!user) return { error: 'Sign in with Supabase to update goal.' };
      const res = await upsertWeeklyLearningGoal(user.id, hours);
      if (!res.error) {
        await Promise.all([refreshSkills(), refreshAccountData()]);
      }
      return res;
    },
    [user, refreshSkills, refreshAccountData]
  );

  const weeklyGoalHours =
    Number(bundle.learningGoal?.weekly_hours_target) ||
    Number(settings?.weekly_learning_target_hours) ||
    12;

  const analytics = useMemo(
    () =>
      computeSkillsAnalytics({
        skills: bundle.skills,
        topics: bundle.topics,
        learningLogs: bundle.learningLogs,
        weeklyGoalHours,
        preferredTimezone: profile?.timezone,
      }),
    [bundle.skills, bundle.topics, bundle.learningLogs, weeklyGoalHours, profile?.timezone]
  );

  return (
    <SkillsContext.Provider
      value={{
        ...bundle,
        loading,
        error,
        analytics,
        refreshSkills,
        addSkill,
        editSkill,
        removeSkill,
        addModule,
        removeModule,
        addTopic,
        editTopic,
        moveTopicOrder,
        removeTopic,
        addTopicSubtask,
        setTopicSubtaskCompleted,
        removeTopicSubtask,
        addResource,
        removeResource,
        logLearningSession,
        updateWeeklyGoal,
      }}
    >
      {children}
    </SkillsContext.Provider>
  );
}

export function useSkills() {
  const ctx = useContext(SkillsContext);
  if (!ctx) {
    throw new Error('useSkills must be used within a SkillsProvider');
  }
  return ctx;
}
