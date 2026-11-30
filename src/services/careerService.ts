import { isSupabaseConfigured, supabase } from '@/lib/supabase';
import {
  ApplicationStatus,
  JobApplicationInput,
  JobApplicationRecord,
  PlacementPrepTaskInput,
  PlacementPrepTaskRecord,
  PriorityLevel,
  ProjectInput,
  ProjectMilestoneRecord,
  ProjectRecord,
  ProjectStatus,
  ProjectSubtaskRecord,
  ProjectTaskRecord,
  ProjectTaskStatus,
} from '@/types/levelup';

export interface CareerBundle {
  projects: ProjectRecord[];
  milestones: ProjectMilestoneRecord[];
  projectTasks: ProjectTaskRecord[];
  subtasks: ProjectSubtaskRecord[];
  applications: JobApplicationRecord[];
  prepTasks: PlacementPrepTaskRecord[];
}

export async function fetchCareerBundle(userId: string): Promise<{
  data: CareerBundle;
  error: string | null;
}> {
  if (!isSupabaseConfigured || !supabase) {
    return {
      data: {
        projects: [],
        milestones: [],
        projectTasks: [],
        subtasks: [],
        applications: [],
        prepTasks: [],
      },
      error: null,
    };
  }

  const [projRes, mileRes, taskRes, subRes, appRes, prepRes] = await Promise.all([
    supabase
      .from('projects')
      .select('*')
      .eq('user_id', userId)
      .order('updated_at', { ascending: false }),
    supabase
      .from('project_milestones')
      .select('*')
      .eq('user_id', userId)
      .order('sort_order', { ascending: true })
      .order('created_at', { ascending: true }),
    supabase
      .from('project_tasks')
      .select('*')
      .eq('user_id', userId)
      .order('sort_order', { ascending: true })
      .order('created_at', { ascending: true }),
    supabase
      .from('project_subtasks')
      .select('*')
      .eq('user_id', userId)
      .order('sort_order', { ascending: true })
      .order('created_at', { ascending: true }),
    supabase
      .from('job_applications')
      .select('*')
      .eq('user_id', userId)
      .order('updated_at', { ascending: false }),
    supabase
      .from('placement_prep_tasks')
      .select('*')
      .eq('user_id', userId)
      .order('completed', { ascending: true })
      .order('due_date', { ascending: true })
      .order('created_at', { ascending: false }),
  ]);

  const firstErr =
    projRes.error ||
    mileRes.error ||
    taskRes.error ||
    subRes.error ||
    appRes.error ||
    prepRes.error;

  if (firstErr) {
    return {
      data: {
        projects: [],
        milestones: [],
        projectTasks: [],
        subtasks: [],
        applications: [],
        prepTasks: [],
      },
      error: firstErr.message,
    };
  }

  return {
    data: {
      projects: (projRes.data ?? []) as ProjectRecord[],
      milestones: (mileRes.data ?? []) as ProjectMilestoneRecord[],
      projectTasks: (taskRes.data ?? []) as ProjectTaskRecord[],
      subtasks: (subRes.data ?? []) as ProjectSubtaskRecord[],
      applications: (appRes.data ?? []) as JobApplicationRecord[],
      prepTasks: (prepRes.data ?? []) as PlacementPrepTaskRecord[],
    },
    error: null,
  };
}

// ---------------- Projects ----------------

export async function createProject(
  userId: string,
  input: ProjectInput
): Promise<{ data: ProjectRecord | null; error: string | null }> {
  if (!supabase) return { data: null, error: 'Supabase not configured.' };
  if (!input.name.trim()) return { data: null, error: 'Project name is required.' };

  const { data, error } = await supabase
    .from('projects')
    .insert({
      user_id: userId,
      name: input.name.trim(),
      description: input.description.trim(),
      category: input.category.trim() || 'Side Hustle',
      start_date: input.start_date || null,
      target_date: input.target_date || null,
      priority: input.priority,
      status: input.status,
      progress: Math.max(0, Math.min(100, Math.round(input.progress))),
      tech_stack: input.tech_stack,
      github_url: input.github_url.trim() || null,
      deployment_url: input.deployment_url.trim() || null,
      notes: input.notes.trim(),
    })
    .select('*')
    .single();

  return {
    data: (data as ProjectRecord) ?? null,
    error: error?.message ?? null,
  };
}

export async function updateProject(
  userId: string,
  projectId: string,
  input: ProjectInput
): Promise<{ error: string | null }> {
  if (!supabase) return { error: 'Supabase not configured.' };
  if (!input.name.trim()) return { error: 'Project name is required.' };

  const { error } = await supabase
    .from('projects')
    .update({
      name: input.name.trim(),
      description: input.description.trim(),
      category: input.category.trim() || 'Side Hustle',
      start_date: input.start_date || null,
      target_date: input.target_date || null,
      priority: input.priority,
      status: input.status,
      progress: Math.max(0, Math.min(100, Math.round(input.progress))),
      tech_stack: input.tech_stack,
      github_url: input.github_url.trim() || null,
      deployment_url: input.deployment_url.trim() || null,
      notes: input.notes.trim(),
    })
    .eq('id', projectId)
    .eq('user_id', userId);

  return { error: error?.message ?? null };
}

export async function updateProjectStatus(
  userId: string,
  projectId: string,
  status: ProjectStatus
): Promise<{ error: string | null }> {
  if (!supabase) return { error: 'Supabase not configured.' };
  const patch: Record<string, unknown> = { status };
  if (status === 'Completed') patch.progress = 100;

  const { error } = await supabase
    .from('projects')
    .update(patch)
    .eq('id', projectId)
    .eq('user_id', userId);

  return { error: error?.message ?? null };
}

export async function updateProjectNotes(
  userId: string,
  projectId: string,
  notes: string
): Promise<{ error: string | null }> {
  if (!supabase) return { error: 'Supabase not configured.' };
  const { error } = await supabase
    .from('projects')
    .update({ notes })
    .eq('id', projectId)
    .eq('user_id', userId);
  return { error: error?.message ?? null };
}

export async function deleteProject(
  userId: string,
  projectId: string
): Promise<{ error: string | null }> {
  if (!supabase) return { error: 'Supabase not configured.' };
  const { error } = await supabase
    .from('projects')
    .delete()
    .eq('id', projectId)
    .eq('user_id', userId);
  return { error: error?.message ?? null };
}

// ---------------- Milestones ----------------

export async function createMilestone(
  userId: string,
  projectId: string,
  title: string,
  dueDate: string | null
): Promise<{ error: string | null }> {
  if (!supabase) return { error: 'Supabase not configured.' };
  if (!title.trim()) return { error: 'Milestone title is required.' };

  const { error } = await supabase.from('project_milestones').insert({
    user_id: userId,
    project_id: projectId,
    title: title.trim(),
    due_date: dueDate || null,
    completed: false,
  });

  return { error: error?.message ?? null };
}

export async function toggleMilestone(
  userId: string,
  milestoneId: string,
  completed: boolean
): Promise<{ error: string | null }> {
  if (!supabase) return { error: 'Supabase not configured.' };
  const { error } = await supabase
    .from('project_milestones')
    .update({ completed })
    .eq('id', milestoneId)
    .eq('user_id', userId);
  return { error: error?.message ?? null };
}

export async function deleteMilestone(
  userId: string,
  milestoneId: string
): Promise<{ error: string | null }> {
  if (!supabase) return { error: 'Supabase not configured.' };
  const { error } = await supabase
    .from('project_milestones')
    .delete()
    .eq('id', milestoneId)
    .eq('user_id', userId);
  return { error: error?.message ?? null };
}

// ---------------- Project Tasks & Subtasks ----------------

export async function createProjectTask(
  userId: string,
  params: {
    project_id: string;
    milestone_id: string | null;
    title: string;
    status: ProjectTaskStatus;
    priority: PriorityLevel;
    due_date: string | null;
    notes: string;
  }
): Promise<{ error: string | null }> {
  if (!supabase) return { error: 'Supabase not configured.' };
  if (!params.title.trim()) return { error: 'Task title is required.' };

  const { error } = await supabase.from('project_tasks').insert({
    user_id: userId,
    project_id: params.project_id,
    milestone_id: params.milestone_id || null,
    title: params.title.trim(),
    status: params.status,
    priority: params.priority,
    due_date: params.due_date || null,
    notes: params.notes.trim(),
  });

  return { error: error?.message ?? null };
}

export async function moveProjectTaskStatus(
  userId: string,
  taskId: string,
  status: ProjectTaskStatus
): Promise<{ error: string | null }> {
  if (!supabase) return { error: 'Supabase not configured.' };
  const { error } = await supabase
    .from('project_tasks')
    .update({ status })
    .eq('id', taskId)
    .eq('user_id', userId);
  return { error: error?.message ?? null };
}

export async function deleteProjectTask(
  userId: string,
  taskId: string
): Promise<{ error: string | null }> {
  if (!supabase) return { error: 'Supabase not configured.' };
  const { error } = await supabase
    .from('project_tasks')
    .delete()
    .eq('id', taskId)
    .eq('user_id', userId);
  return { error: error?.message ?? null };
}

export async function createSubtask(
  userId: string,
  taskId: string,
  title: string
): Promise<{ error: string | null }> {
  if (!supabase) return { error: 'Supabase not configured.' };
  if (!title.trim()) return { error: 'Subtask title is required.' };
  const { error } = await supabase.from('project_subtasks').insert({
    user_id: userId,
    task_id: taskId,
    title: title.trim(),
    completed: false,
  });
  return { error: error?.message ?? null };
}

export async function toggleSubtask(
  userId: string,
  subtaskId: string,
  completed: boolean
): Promise<{ error: string | null }> {
  if (!supabase) return { error: 'Supabase not configured.' };
  const { error } = await supabase
    .from('project_subtasks')
    .update({ completed })
    .eq('id', subtaskId)
    .eq('user_id', userId);
  return { error: error?.message ?? null };
}

export async function deleteSubtask(
  userId: string,
  subtaskId: string
): Promise<{ error: string | null }> {
  if (!supabase) return { error: 'Supabase not configured.' };
  const { error } = await supabase
    .from('project_subtasks')
    .delete()
    .eq('id', subtaskId)
    .eq('user_id', userId);
  return { error: error?.message ?? null };
}

// ---------------- Job Applications ----------------

export async function createJobApplication(
  userId: string,
  input: JobApplicationInput
): Promise<{ error: string | null }> {
  if (!supabase) return { error: 'Supabase not configured.' };
  if (!input.company_name.trim() || !input.job_role.trim()) {
    return { error: 'Company name and job role are required.' };
  }

  const { error } = await supabase.from('job_applications').insert({
    user_id: userId,
    company_name: input.company_name.trim(),
    job_role: input.job_role.trim(),
    application_url: input.application_url.trim() || null,
    applied_date: input.applied_date || null,
    assessment_date: input.assessment_date || null,
    interview_date: input.interview_date || null,
    deadline: input.deadline || null,
    status: input.status,
    notes: input.notes.trim(),
  });

  return { error: error?.message ?? null };
}

export async function updateJobApplication(
  userId: string,
  applicationId: string,
  input: JobApplicationInput
): Promise<{ error: string | null }> {
  if (!supabase) return { error: 'Supabase not configured.' };
  if (!input.company_name.trim() || !input.job_role.trim()) {
    return { error: 'Company name and job role are required.' };
  }

  const { error } = await supabase
    .from('job_applications')
    .update({
      company_name: input.company_name.trim(),
      job_role: input.job_role.trim(),
      application_url: input.application_url.trim() || null,
      applied_date: input.applied_date || null,
      assessment_date: input.assessment_date || null,
      interview_date: input.interview_date || null,
      deadline: input.deadline || null,
      status: input.status,
      notes: input.notes.trim(),
    })
    .eq('id', applicationId)
    .eq('user_id', userId);

  return { error: error?.message ?? null };
}

export async function updateApplicationStatus(
  userId: string,
  applicationId: string,
  status: ApplicationStatus
): Promise<{ error: string | null }> {
  if (!supabase) return { error: 'Supabase not configured.' };
  const { error } = await supabase
    .from('job_applications')
    .update({ status })
    .eq('id', applicationId)
    .eq('user_id', userId);
  return { error: error?.message ?? null };
}

export async function deleteJobApplication(
  userId: string,
  applicationId: string
): Promise<{ error: string | null }> {
  if (!supabase) return { error: 'Supabase not configured.' };
  const { error } = await supabase
    .from('job_applications')
    .delete()
    .eq('id', applicationId)
    .eq('user_id', userId);
  return { error: error?.message ?? null };
}

// ---------------- Placement Prep Tasks ----------------

export async function createPrepTask(
  userId: string,
  input: PlacementPrepTaskInput
): Promise<{ error: string | null }> {
  if (!supabase) return { error: 'Supabase not configured.' };
  if (!input.title.trim()) return { error: 'Preparation task title is required.' };

  const { error } = await supabase.from('placement_prep_tasks').insert({
    user_id: userId,
    application_id: input.application_id || null,
    category: input.category,
    title: input.title.trim(),
    priority: input.priority,
    due_date: input.due_date || null,
    completed: false,
    notes: input.notes.trim(),
    resource_url: input.resource_url.trim() || null,
  });

  return { error: error?.message ?? null };
}

export async function updatePrepTask(
  userId: string,
  taskId: string,
  input: PlacementPrepTaskInput
): Promise<{ error: string | null }> {
  if (!supabase) return { error: 'Supabase not configured.' };
  if (!input.title.trim()) return { error: 'Preparation task title is required.' };

  const { error } = await supabase
    .from('placement_prep_tasks')
    .update({
      application_id: input.application_id || null,
      category: input.category,
      title: input.title.trim(),
      priority: input.priority,
      due_date: input.due_date || null,
      notes: input.notes.trim(),
      resource_url: input.resource_url.trim() || null,
    })
    .eq('id', taskId)
    .eq('user_id', userId);

  return { error: error?.message ?? null };
}

export async function togglePrepTask(
  userId: string,
  taskId: string,
  completed: boolean
): Promise<{ error: string | null }> {
  if (!supabase) return { error: 'Supabase not configured.' };
  const { error } = await supabase
    .from('placement_prep_tasks')
    .update({ completed })
    .eq('id', taskId)
    .eq('user_id', userId);
  return { error: error?.message ?? null };
}

export async function deletePrepTask(
  userId: string,
  taskId: string
): Promise<{ error: string | null }> {
  if (!supabase) return { error: 'Supabase not configured.' };
  const { error } = await supabase
    .from('placement_prep_tasks')
    .delete()
    .eq('id', taskId)
    .eq('user_id', userId);
  return { error: error?.message ?? null };
}
