import { isSupabaseConfigured, supabase } from '@/lib/supabase';
import {
  LearningGoalRecord,
  LearningLogRecord,
  ResourceType,
  RoadmapNodeStatus,
  SkillInput,
  SkillModuleRecord,
  SkillRecord,
  SkillResourceRecord,
  SkillTopicRecord,
  SkillTopicSubtaskRecord,
} from '@/types/levelup';

export interface SkillsBundle {
  skills: SkillRecord[];
  modules: SkillModuleRecord[];
  topics: SkillTopicRecord[];
  subtasks: SkillTopicSubtaskRecord[];
  resources: SkillResourceRecord[];
  learningLogs: LearningLogRecord[];
  learningGoal: LearningGoalRecord | null;
}

export const MERN_STARTER_MODULES: {
  title: string;
  description: string;
  topics: string[];
}[] = [
  {
    title: 'Frontend Foundations',
    description: 'Core web platform, version control, and component architecture',
    topics: ['HTML', 'CSS', 'JavaScript', 'Git', 'React'],
  },
  {
    title: 'Backend & Database',
    description: 'REST APIs, middleware, and document data modeling',
    topics: ['Node.js', 'Express', 'MongoDB'],
  },
  {
    title: 'Security & Shipping',
    description: 'Auth flows, environment hardening, and cloud deployment',
    topics: ['Authentication', 'Deployment'],
  },
];

export async function fetchSkillsBundle(userId: string): Promise<{
  data: SkillsBundle;
  error: string | null;
}> {
  if (!isSupabaseConfigured || !supabase) {
    return {
      data: {
        skills: [],
        modules: [],
        topics: [],
        subtasks: [],
        resources: [],
        learningLogs: [],
        learningGoal: null,
      },
      error: null,
    };
  }

  const [skillsRes, modRes, topRes, subRes, resRes, logsRes, goalRes] =
    await Promise.all([
      supabase
        .from('skills')
        .select('*')
        .eq('user_id', userId)
        .order('updated_at', { ascending: false }),
      supabase
        .from('skill_modules')
        .select('*')
        .eq('user_id', userId)
        .order('sort_order', { ascending: true })
        .order('created_at', { ascending: true }),
      supabase
        .from('skill_topics')
        .select('*')
        .eq('user_id', userId)
        .order('sort_order', { ascending: true })
        .order('created_at', { ascending: true }),
      supabase
        .from('skill_topic_subtasks')
        .select('*')
        .eq('user_id', userId)
        .order('sort_order', { ascending: true })
        .order('created_at', { ascending: true }),
      supabase
        .from('skill_resources')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false }),
      supabase
        .from('learning_logs')
        .select('*')
        .eq('user_id', userId)
        .order('logged_date', { ascending: false })
        .order('logged_at', { ascending: false }),
      supabase
        .from('learning_goals')
        .select('*')
        .eq('user_id', userId)
        .maybeSingle(),
    ]);

  const firstErr =
    skillsRes.error ||
    modRes.error ||
    topRes.error ||
    subRes.error ||
    resRes.error ||
    logsRes.error ||
    goalRes.error;

  if (firstErr) {
    return {
      data: {
        skills: [],
        modules: [],
        topics: [],
        subtasks: [],
        resources: [],
        learningLogs: [],
        learningGoal: null,
      },
      error: firstErr.message,
    };
  }

  return {
    data: {
      skills: (skillsRes.data ?? []) as SkillRecord[],
      modules: (modRes.data ?? []) as SkillModuleRecord[],
      topics: (topRes.data ?? []) as SkillTopicRecord[],
      subtasks: (subRes.data ?? []) as SkillTopicSubtaskRecord[],
      resources: (resRes.data ?? []) as SkillResourceRecord[],
      learningLogs: (logsRes.data ?? []) as LearningLogRecord[],
      learningGoal: (goalRes.data as LearningGoalRecord) ?? null,
    },
    error: null,
  };
}

export async function createSkill(
  userId: string,
  input: SkillInput
): Promise<{ data: SkillRecord | null; error: string | null }> {
  if (!supabase) return { data: null, error: 'Supabase not configured.' };
  if (!input.name.trim()) return { data: null, error: 'Skill name is required.' };

  const { data: skill, error } = await supabase
    .from('skills')
    .insert({
      user_id: userId,
      name: input.name.trim(),
      category: input.category.trim() || 'Custom',
      current_level: input.current_level,
      target_level: input.target_level,
      progress: Math.max(0, Math.min(100, Math.round(input.progress))),
      learning_hours: Math.max(0, Number(input.learning_hours) || 0),
      weekly_target_hours: Math.max(0, Number(input.weekly_target_hours) || 4),
      status: input.status,
      start_date: input.start_date || null,
      target_date: input.target_date || null,
      notes: input.notes.trim(),
    })
    .select('*')
    .single();

  if (error || !skill) {
    return { data: null, error: error?.message ?? 'Could not create skill.' };
  }

  if (input.seedMernRoadmap) {
    for (let mIdx = 0; mIdx < MERN_STARTER_MODULES.length; mIdx += 1) {
      const modSeed = MERN_STARTER_MODULES[mIdx];
      const { data: modRow } = await supabase
        .from('skill_modules')
        .insert({
          user_id: userId,
          skill_id: skill.id,
          title: modSeed.title,
          description: modSeed.description,
          sort_order: mIdx,
        })
        .select('*')
        .single();

      if (modRow) {
        const topicPayloads = modSeed.topics.map((topicTitle, tIdx) => ({
          user_id: userId,
          skill_id: skill.id,
          module_id: modRow.id,
          title: topicTitle,
          status: mIdx === 0 && tIdx === 0 ? 'In Progress' : 'Upcoming',
          completed: false,
          sort_order: tIdx,
        }));
        await supabase.from('skill_topics').insert(topicPayloads);
      }
    }
  }

  return { data: skill as SkillRecord, error: null };
}

export async function updateSkill(
  userId: string,
  skillId: string,
  input: SkillInput
): Promise<{ error: string | null }> {
  if (!supabase) return { error: 'Supabase not configured.' };
  if (!input.name.trim()) return { error: 'Skill name is required.' };

  const { error } = await supabase
    .from('skills')
    .update({
      name: input.name.trim(),
      category: input.category.trim() || 'Custom',
      current_level: input.current_level,
      target_level: input.target_level,
      progress: Math.max(0, Math.min(100, Math.round(input.progress))),
      learning_hours: Math.max(0, Number(input.learning_hours) || 0),
      weekly_target_hours: Math.max(0, Number(input.weekly_target_hours) || 4),
      status: input.status,
      start_date: input.start_date || null,
      target_date: input.target_date || null,
      notes: input.notes.trim(),
    })
    .eq('id', skillId)
    .eq('user_id', userId);

  return { error: error?.message ?? null };
}

export async function deleteSkill(
  userId: string,
  skillId: string
): Promise<{ error: string | null }> {
  if (!supabase) return { error: 'Supabase not configured.' };
  const { error } = await supabase
    .from('skills')
    .delete()
    .eq('id', skillId)
    .eq('user_id', userId);
  return { error: error?.message ?? null };
}

export async function createSkillModule(
  userId: string,
  skillId: string,
  title: string,
  description: string,
  sortOrder: number
): Promise<{ error: string | null }> {
  if (!supabase) return { error: 'Supabase not configured.' };
  if (!title.trim()) return { error: 'Module title is required.' };

  const { error } = await supabase.from('skill_modules').insert({
    user_id: userId,
    skill_id: skillId,
    title: title.trim(),
    description: description.trim(),
    sort_order: sortOrder,
  });

  return { error: error?.message ?? null };
}

export async function deleteSkillModule(
  userId: string,
  moduleId: string
): Promise<{ error: string | null }> {
  if (!supabase) return { error: 'Supabase not configured.' };
  const { error } = await supabase
    .from('skill_modules')
    .delete()
    .eq('id', moduleId)
    .eq('user_id', userId);
  return { error: error?.message ?? null };
}

export async function createSkillTopic(
  userId: string,
  params: {
    skill_id: string;
    module_id: string;
    title: string;
    status: RoadmapNodeStatus;
    deadline: string | null;
    notes: string;
    sort_order: number;
  }
): Promise<{ error: string | null }> {
  if (!supabase) return { error: 'Supabase not configured.' };
  if (!params.title.trim()) return { error: 'Topic title is required.' };

  const { error } = await supabase.from('skill_topics').insert({
    user_id: userId,
    skill_id: params.skill_id,
    module_id: params.module_id,
    title: params.title.trim(),
    status: params.status,
    completed: params.status === 'Completed',
    deadline: params.deadline || null,
    notes: params.notes.trim(),
    sort_order: params.sort_order,
  });

  return { error: error?.message ?? null };
}

export async function updateSkillTopic(
  userId: string,
  topicId: string,
  updates: Partial<{
    title: string;
    status: RoadmapNodeStatus;
    completed: boolean;
    deadline: string | null;
    notes: string;
  }>
): Promise<{ error: string | null }> {
  if (!supabase) return { error: 'Supabase not configured.' };
  const patch: Record<string, unknown> = { ...updates };
  if (updates.status) {
    patch.completed = updates.status === 'Completed';
  }
  const { error } = await supabase
    .from('skill_topics')
    .update(patch)
    .eq('id', topicId)
    .eq('user_id', userId);

  return { error: error?.message ?? null };
}

export async function syncSkillProgressFromTopics(
  userId: string,
  skillId: string
): Promise<void> {
  if (!supabase) return;
  const { data: topics } = await supabase
    .from('skill_topics')
    .select('completed')
    .eq('skill_id', skillId)
    .eq('user_id', userId);

  if (!topics || topics.length === 0) return;
  const doneCount = topics.filter((t) => t.completed).length;
  const pct = Math.round((doneCount / topics.length) * 100);
  const nextStatus = pct === 100 ? 'Completed' : pct > 0 ? 'In Progress' : 'Active';

  await supabase
    .from('skills')
    .update({ progress: pct, status: nextStatus })
    .eq('id', skillId)
    .eq('user_id', userId);
}

export async function persistTopicOrder(
  userId: string,
  orderedTopicIds: string[]
): Promise<{ error: string | null }> {
  if (!supabase) return { error: 'Supabase not configured.' };
  const results = await Promise.all(
    orderedTopicIds.map((id, idx) =>
      supabase!
        .from('skill_topics')
        .update({ sort_order: idx })
        .eq('id', id)
        .eq('user_id', userId)
    )
  );
  const err = results.find((r) => r.error)?.error;
  return { error: err?.message ?? null };
}

export async function deleteSkillTopic(
  userId: string,
  topicId: string
): Promise<{ error: string | null }> {
  if (!supabase) return { error: 'Supabase not configured.' };
  const { error } = await supabase
    .from('skill_topics')
    .delete()
    .eq('id', topicId)
    .eq('user_id', userId);
  return { error: error?.message ?? null };
}

export async function createTopicSubtask(
  userId: string,
  topicId: string,
  title: string
): Promise<{ error: string | null }> {
  if (!supabase) return { error: 'Supabase not configured.' };
  if (!title.trim()) return { error: 'Subtask title is required.' };
  const { error } = await supabase.from('skill_topic_subtasks').insert({
    user_id: userId,
    topic_id: topicId,
    title: title.trim(),
    completed: false,
  });
  return { error: error?.message ?? null };
}

export async function toggleTopicSubtask(
  userId: string,
  subtaskId: string,
  completed: boolean
): Promise<{ error: string | null }> {
  if (!supabase) return { error: 'Supabase not configured.' };
  const { error } = await supabase
    .from('skill_topic_subtasks')
    .update({ completed })
    .eq('id', subtaskId)
    .eq('user_id', userId);
  return { error: error?.message ?? null };
}

export async function deleteTopicSubtask(
  userId: string,
  subtaskId: string
): Promise<{ error: string | null }> {
  if (!supabase) return { error: 'Supabase not configured.' };
  const { error } = await supabase
    .from('skill_topic_subtasks')
    .delete()
    .eq('id', subtaskId)
    .eq('user_id', userId);
  return { error: error?.message ?? null };
}

export async function createSkillResource(
  userId: string,
  params: {
    skill_id: string;
    topic_id: string | null;
    title: string;
    url: string;
    resource_type: ResourceType;
  }
): Promise<{ error: string | null }> {
  if (!supabase) return { error: 'Supabase not configured.' };
  if (!params.title.trim() || !params.url.trim()) {
    return { error: 'Resource title and URL are required.' };
  }

  const { error } = await supabase.from('skill_resources').insert({
    user_id: userId,
    skill_id: params.skill_id,
    topic_id: params.topic_id || null,
    title: params.title.trim(),
    url: params.url.trim(),
    resource_type: params.resource_type,
  });
  return { error: error?.message ?? null };
}

export async function deleteSkillResource(
  userId: string,
  resourceId: string
): Promise<{ error: string | null }> {
  if (!supabase) return { error: 'Supabase not configured.' };
  const { error } = await supabase
    .from('skill_resources')
    .delete()
    .eq('id', resourceId)
    .eq('user_id', userId);
  return { error: error?.message ?? null };
}

export async function createLearningLog(
  userId: string,
  params: {
    skill_id: string | null;
    topic_id: string | null;
    topic: string;
    duration_minutes: number;
    notes: string;
    resource_url: string;
    logged_date: string;
  }
): Promise<{ error: string | null }> {
  if (!supabase) return { error: 'Supabase not configured.' };
  const mins = Math.max(1, Math.round(params.duration_minutes));

  const { error } = await supabase.from('learning_logs').insert({
    user_id: userId,
    skill_id: params.skill_id || null,
    topic_id: params.topic_id || null,
    topic: params.topic.trim() || 'Focused Study',
    duration_minutes: mins,
    notes: params.notes.trim(),
    resource_url: params.resource_url.trim() || null,
    logged_date: params.logged_date,
    logged_at: new Date().toISOString(),
  });

  if (error) return { error: error.message };

  if (params.skill_id) {
    const { data: skillRow } = await supabase
      .from('skills')
      .select('learning_hours')
      .eq('id', params.skill_id)
      .eq('user_id', userId)
      .maybeSingle();

    if (skillRow) {
      const updatedHours =
        Number(skillRow.learning_hours || 0) + Number((mins / 60).toFixed(2));
      await supabase
        .from('skills')
        .update({ learning_hours: Number(updatedHours.toFixed(2)) })
        .eq('id', params.skill_id)
        .eq('user_id', userId);
    }
  }

  return { error: null };
}

export async function upsertWeeklyLearningGoal(
  userId: string,
  weeklyHoursTarget: number
): Promise<{ error: string | null }> {
  if (!supabase) return { error: 'Supabase not configured.' };
  const clamped = Math.max(1, Math.min(168, Number(weeklyHoursTarget) || 12));

  const { error } = await supabase
    .from('learning_goals')
    .upsert(
      { user_id: userId, weekly_hours_target: clamped },
      { onConflict: 'user_id' }
    );

  if (!error) {
    await supabase
      .from('user_settings')
      .upsert(
        { user_id: userId, weekly_learning_target_hours: clamped },
        { onConflict: 'user_id' }
      );
  }

  return { error: error?.message ?? null };
}
