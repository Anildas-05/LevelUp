import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  Check,
  ExternalLink,
  Layers,
  Link2,
  Pencil,
  Play,
  Plus,
  Save,
  Trash2,
} from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { RoadmapVisualizer } from '@/components/skills/RoadmapVisualizer';
import { SkillModal } from '@/components/skills/SkillModal';
import { useSkills } from '@/context/SkillsContext';
import { useToast } from '@/context/ToastContext';
import {
  ResourceType,
  RoadmapNodeStatus,
  SkillTopicRecord,
} from '@/types/levelup';

const NEXT_STATUS: Record<RoadmapNodeStatus, RoadmapNodeStatus> = {
  Upcoming: 'In Progress',
  'In Progress': 'Completed',
  Completed: 'Upcoming',
};

export function SkillDetailPage() {
  const { skillId } = useParams<{ skillId: string }>();
  const navigate = useNavigate();
  const { toast } = useToast();
  const {
    skills,
    modules,
    topics,
    subtasks,
    resources,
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
  } = useSkills();

  const skill = skills.find((s) => s.id === skillId) ?? null;
  const skillModules = modules
    .filter((m) => m.skill_id === skillId)
    .sort((a, b) => a.sort_order - b.sort_order);
  const skillTopics = topics
    .filter((t) => t.skill_id === skillId)
    .sort((a, b) => a.sort_order - b.sort_order);
  const skillResources = resources.filter((r) => r.skill_id === skillId);

  const [editOpen, setEditOpen] = useState(false);
  const [selectedTopicId, setSelectedTopicId] = useState<string | null>(null);

  const [newModTitle, setNewModTitle] = useState('');
  const [newModDesc, setNewModDesc] = useState('');

  const [newTopicTitle, setNewTopicTitle] = useState('');
  const [newTopicModId, setNewTopicModId] = useState('');
  const [newTopicDeadline, setNewTopicDeadline] = useState('');

  const [subtaskText, setSubtaskText] = useState('');
  const [topicNotesDraft, setTopicNotesDraft] = useState('');
  const [resTitle, setResTitle] = useState('');
  const [resUrl, setResUrl] = useState('');
  const [resType, setResType] = useState<ResourceType>('Article');

  const selectedTopic =
    skillTopics.find((t) => t.id === selectedTopicId) ?? skillTopics[0] ?? null;

  useEffect(() => {
    if (!newTopicModId && skillModules[0]) {
      setNewTopicModId(skillModules[0].id);
    }
  }, [skillModules, newTopicModId]);

  useEffect(() => {
    if (selectedTopic) {
      setTopicNotesDraft(selectedTopic.notes || '');
    }
  }, [selectedTopic]);

  if (!skill) {
    return (
      <div className="space-y-4 py-8">
        <Link
          to="/skills"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Skills
        </Link>
        <Card className="p-8 text-center">
          <p className="text-sm font-medium text-[var(--text-primary)]">
            Skill roadmap not found
          </p>
        </Card>
      </div>
    );
  }

  const handleAddModule = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newModTitle.trim()) return;
    const { error } = await addModule(skill.id, newModTitle, newModDesc);
    if (!error) {
      setNewModTitle('');
      setNewModDesc('');
      toast({ title: 'Module added', variant: 'success' });
    }
  };

  const handleAddTopic = async (e: React.FormEvent) => {
    e.preventDefault();
    const targetModId = newTopicModId || skillModules[0]?.id;
    if (!targetModId || !newTopicTitle.trim()) return;

    const { error } = await addTopic({
      skill_id: skill.id,
      module_id: targetModId,
      title: newTopicTitle,
      status: 'Upcoming',
      deadline: newTopicDeadline || null,
      notes: '',
    });
    if (!error) {
      setNewTopicTitle('');
      setNewTopicDeadline('');
      toast({ title: 'Topic added to roadmap', variant: 'success' });
    }
  };

  const handleCycleStatus = async (topic: SkillTopicRecord) => {
    const next = NEXT_STATUS[topic.status];
    await editTopic(topic.id, skill.id, { status: next });
  };

  const selectedTopicSubtasks = selectedTopic
    ? subtasks.filter((s) => s.topic_id === selectedTopic.id)
    : [];
  const selectedTopicResources = selectedTopic
    ? skillResources.filter(
        (r) => r.topic_id === selectedTopic.id || r.topic_id === null
      )
    : skillResources;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          to="/skills"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Skills & Roadmaps
        </Link>

        <div className="flex items-center gap-2">
          <Link
            to="/skills"
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#A78BFA] px-3 py-1.5 text-xs font-semibold text-[#0B0D10]"
          >
            <Play className="h-3.5 w-3.5" />
            Log Study Session
          </Link>
          <button
            type="button"
            onClick={() => setEditOpen(true)}
            className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-1.5 text-xs font-medium text-[var(--text-primary)]"
          >
            <Pencil className="h-3.5 w-3.5" />
            Edit
          </button>
          <button
            type="button"
            onClick={async () => {
              const { error } = await removeSkill(skill.id);
              if (!error) {
                toast({ title: 'Skill deleted', variant: 'info' });
                navigate('/skills');
              }
            }}
            className="rounded-lg border border-[var(--border-subtle)] px-2.5 py-1.5 text-xs text-[#FB7185] hover:bg-[#FB7185]/10"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Overview Card */}
      <Card className="p-5">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone="violet">{skill.category}</Badge>
              <Badge tone="neutral">
                {skill.current_level} → {skill.target_level}
              </Badge>
              <Badge tone={skill.status === 'Completed' ? 'emerald' : 'blue'}>
                {skill.status}
              </Badge>
            </div>
            <h1 className="mt-2 text-xl font-semibold text-[var(--text-primary)]">
              {skill.name}
            </h1>
            {skill.notes && (
              <p className="mt-1 text-xs text-[var(--text-secondary)]">
                {skill.notes}
              </p>
            )}
          </div>

          <div className="flex items-center gap-6">
            <div>
              <p className="text-[11px] text-[var(--text-muted)]">Hours Logged</p>
              <p className="text-lg font-semibold text-[var(--text-primary)]">
                {skill.learning_hours}h
              </p>
            </div>
            <div className="min-w-[130px]">
              <div className="mb-1 flex justify-between text-xs">
                <span className="text-[var(--text-muted)]">Progress</span>
                <span className="font-semibold text-[var(--text-primary)]">
                  {skill.progress}%
                </span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-[var(--bg-elevated)]">
                <div
                  className="h-full rounded-full bg-[#A78BFA]"
                  style={{ width: `${skill.progress}%` }}
                />
              </div>
            </div>
          </div>
        </div>
      </Card>

      {/* Visual Roadmap Graph */}
      <RoadmapVisualizer
        modules={skillModules}
        topics={skillTopics}
        selectedTopicId={selectedTopic?.id ?? null}
        onSelectTopic={(t) => setSelectedTopicId(t.id)}
        onCycleTopicStatus={handleCycleStatus}
      />

      {/* Interactive Roadmap Management + Topic Inspector */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        {/* Modules & Topics Controls */}
        <Card className="space-y-4 p-4 sm:p-5 lg:col-span-2">
          <div className="flex items-center gap-2 border-b border-[var(--border-subtle)] pb-3">
            <Layers className="h-4 w-4 text-[#A78BFA]" />
            <h2 className="text-sm font-semibold text-[var(--text-primary)]">
              Manage Roadmap Modules & Topics
            </h2>
          </div>

          <form onSubmit={handleAddModule} className="grid grid-cols-1 gap-2 sm:grid-cols-5">
            <input
              type="text"
              value={newModTitle}
              onChange={(e) => setNewModTitle(e.target.value)}
              placeholder="New module title..."
              className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs text-[var(--text-primary)] sm:col-span-2"
            />
            <input
              type="text"
              value={newModDesc}
              onChange={(e) => setNewModDesc(e.target.value)}
              placeholder="Module description (optional)"
              className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs text-[var(--text-primary)] sm:col-span-2"
            />
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-1 rounded-lg bg-[#A78BFA] px-3 py-1.5 text-xs font-semibold text-[#0B0D10]"
            >
              <Plus className="h-3.5 w-3.5" />
              Module
            </button>
          </form>

          {skillModules.length > 0 && (
            <form onSubmit={handleAddTopic} className="grid grid-cols-1 gap-2 sm:grid-cols-5">
              <select
                value={newTopicModId}
                onChange={(e) => setNewTopicModId(e.target.value)}
                className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1.5 text-xs text-[var(--text-primary)]"
              >
                {skillModules.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.title}
                  </option>
                ))}
              </select>
              <input
                type="text"
                value={newTopicTitle}
                onChange={(e) => setNewTopicTitle(e.target.value)}
                placeholder="New topic name..."
                className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs text-[var(--text-primary)] sm:col-span-2"
              />
              <input
                type="date"
                value={newTopicDeadline}
                onChange={(e) => setNewTopicDeadline(e.target.value)}
                className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1.5 text-xs text-[var(--text-primary)]"
              />
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-1.5 text-xs font-medium text-[var(--text-primary)]"
              >
                <Plus className="h-3.5 w-3.5" />
                Topic
              </button>
            </form>
          )}

          {/* Topic Reorder & Delete List */}
          <div className="space-y-3 pt-2">
            {skillModules.map((mod) => {
              const modTopics = skillTopics.filter((t) => t.module_id === mod.id);
              return (
                <div
                  key={mod.id}
                  className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3"
                >
                  <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-2">
                    <span className="text-xs font-semibold text-[var(--text-primary)]">
                      {mod.title}
                    </span>
                    <button
                      type="button"
                      onClick={() => removeModule(mod.id)}
                      className="text-[11px] text-[var(--text-muted)] hover:text-[#FB7185]"
                    >
                      Remove Module
                    </button>
                  </div>

                  {modTopics.length === 0 ? (
                    <p className="py-3 text-center text-[11px] text-[var(--text-muted)]">
                      No topics in this module yet.
                    </p>
                  ) : (
                    <div className="mt-2 divide-y divide-[var(--border-subtle)]">
                      {modTopics.map((topic, idx) => (
                        <div
                          key={topic.id}
                          className="flex items-center justify-between gap-2 py-2 text-xs"
                        >
                          <button
                            type="button"
                            onClick={() => setSelectedTopicId(topic.id)}
                            className="flex min-w-0 items-center gap-2 text-left"
                          >
                            <span
                              className={`h-2 w-2 rounded-full ${
                                topic.status === 'Completed'
                                  ? 'bg-[#34D399]'
                                  : topic.status === 'In Progress'
                                  ? 'bg-[#A78BFA]'
                                  : 'bg-[var(--border-strong)]'
                              }`}
                            />
                            <span className="truncate font-medium text-[var(--text-primary)]">
                              {topic.title}
                            </span>
                          </button>

                          <div className="flex shrink-0 items-center gap-1">
                            <button
                              type="button"
                              disabled={idx === 0}
                              onClick={() =>
                                moveTopicOrder(mod.id, topic.id, 'up')
                              }
                              className="rounded p-1 text-[var(--text-muted)] hover:text-[var(--text-primary)] disabled:opacity-30"
                            >
                              <ArrowUp className="h-3 w-3" />
                            </button>
                            <button
                              type="button"
                              disabled={idx === modTopics.length - 1}
                              onClick={() =>
                                moveTopicOrder(mod.id, topic.id, 'down')
                              }
                              className="rounded p-1 text-[var(--text-muted)] hover:text-[var(--text-primary)] disabled:opacity-30"
                            >
                              <ArrowDown className="h-3 w-3" />
                            </button>
                            <button
                              type="button"
                              onClick={() => removeTopic(topic.id, skill.id)}
                              className="rounded p-1 text-[var(--text-muted)] hover:text-[#FB7185]"
                            >
                              <Trash2 className="h-3 w-3" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </Card>

        {/* Selected Topic Inspector: Subtasks, Notes & Resources */}
        <Card className="space-y-4 p-4 sm:p-5">
          {selectedTopic ? (
            <>
              <div className="border-b border-[var(--border-subtle)] pb-3">
                <p className="text-[11px] font-medium text-[#A78BFA] uppercase">
                  Topic Workspace
                </p>
                <h3 className="mt-0.5 text-sm font-semibold text-[var(--text-primary)]">
                  {selectedTopic.title}
                </h3>
                <div className="mt-2 flex gap-1.5">
                  {(['Upcoming', 'In Progress', 'Completed'] as const).map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() =>
                        editTopic(selectedTopic.id, skill.id, { status: st })
                      }
                      className={`rounded-md border px-2 py-1 text-[10px] font-medium ${
                        selectedTopic.status === st
                          ? 'border-[#A78BFA] bg-[#A78BFA]/15 text-[#A78BFA]'
                          : 'border-[var(--border-subtle)] text-[var(--text-muted)]'
                      }`}
                    >
                      {st}
                    </button>
                  ))}
                </div>
              </div>

              {/* Subtasks */}
              <div>
                <p className="mb-2 text-xs font-semibold text-[var(--text-primary)]">
                  Subtasks ({selectedTopicSubtasks.filter((s) => s.completed).length}/
                  {selectedTopicSubtasks.length})
                </p>
                <div className="space-y-1.5">
                  {selectedTopicSubtasks.map((sub) => (
                    <div
                      key={sub.id}
                      className="flex items-center justify-between gap-2 text-xs"
                    >
                      <button
                        type="button"
                        onClick={() =>
                          setTopicSubtaskCompleted(sub.id, !sub.completed)
                        }
                        className="flex min-w-0 items-center gap-2 text-left"
                      >
                        <span
                          className={`flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded border ${
                            sub.completed
                              ? 'border-[#34D399] bg-[#34D399] text-[#0B0D10]'
                              : 'border-[var(--border-strong)]'
                          }`}
                        >
                          {sub.completed && <Check className="h-2.5 w-2.5" />}
                        </span>
                        <span
                          className={`truncate ${
                            sub.completed
                              ? 'text-[var(--text-muted)] line-through'
                              : 'text-[var(--text-secondary)]'
                          }`}
                        >
                          {sub.title}
                        </span>
                      </button>
                      <button
                        type="button"
                        onClick={() => removeTopicSubtask(sub.id)}
                        className="text-[var(--text-muted)] hover:text-[#FB7185]"
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    if (!subtaskText.trim()) return;
                    await addTopicSubtask(selectedTopic.id, subtaskText);
                    setSubtaskText('');
                  }}
                  className="mt-2 flex gap-1.5"
                >
                  <input
                    type="text"
                    value={subtaskText}
                    onChange={(e) => setSubtaskText(e.target.value)}
                    placeholder="+ Add subtask"
                    className="flex-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1 text-xs text-[var(--text-primary)]"
                  />
                  <button
                    type="submit"
                    className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2.5 py-1 text-xs"
                  >
                    Add
                  </button>
                </form>
              </div>

              {/* Topic Notes */}
              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <p className="text-xs font-semibold text-[var(--text-primary)]">
                    Topic Notes
                  </p>
                  <button
                    type="button"
                    onClick={async () => {
                      await editTopic(selectedTopic.id, skill.id, {
                        notes: topicNotesDraft,
                      });
                      toast({ title: 'Notes saved', variant: 'success' });
                    }}
                    className="inline-flex items-center gap-1 text-[11px] font-medium text-[#A78BFA] hover:underline"
                  >
                    <Save className="h-3 w-3" />
                    Save
                  </button>
                </div>
                <textarea
                  rows={3}
                  value={topicNotesDraft}
                  onChange={(e) => setTopicNotesDraft(e.target.value)}
                  placeholder="Key concepts, commands, mental models..."
                  className="w-full resize-none rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1.5 text-xs text-[var(--text-primary)]"
                />
              </div>

              {/* Learning Resources */}
              <div>
                <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-[var(--text-primary)]">
                  <Link2 className="h-3.5 w-3.5 text-[#60A5FA]" />
                  Learning Resources
                </p>
                <div className="space-y-1.5">
                  {selectedTopicResources.map((r) => (
                    <div
                      key={r.id}
                      className="flex items-center justify-between gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1.5 text-xs"
                    >
                      <a
                        href={r.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex min-w-0 items-center gap-1.5 truncate text-[#60A5FA] hover:underline"
                      >
                        <ExternalLink className="h-3 w-3 shrink-0" />
                        <span className="truncate">{r.title}</span>
                      </a>
                      <button
                        type="button"
                        onClick={() => removeResource(r.id)}
                        className="text-[var(--text-muted)] hover:text-[#FB7185]"
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>

                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    if (!resTitle.trim() || !resUrl.trim()) return;
                    const { error } = await addResource({
                      skill_id: skill.id,
                      topic_id: selectedTopic.id,
                      title: resTitle,
                      url: resUrl,
                      resource_type: resType,
                    });
                    if (!error) {
                      setResTitle('');
                      setResUrl('');
                      toast({ title: 'Resource attached', variant: 'success' });
                    }
                  }}
                  className="mt-2 space-y-1.5"
                >
                  <input
                    type="text"
                    value={resTitle}
                    onChange={(e) => setResTitle(e.target.value)}
                    placeholder="Resource title"
                    className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1 text-xs text-[var(--text-primary)]"
                  />
                  <div className="flex gap-1.5">
                    <input
                      type="url"
                      value={resUrl}
                      onChange={(e) => setResUrl(e.target.value)}
                      placeholder="https://..."
                      className="flex-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1 text-xs text-[var(--text-primary)]"
                    />
                    <select
                      value={resType}
                      onChange={(e) => setResType(e.target.value as ResourceType)}
                      className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 py-1 text-[11px] text-[var(--text-primary)]"
                    >
                      <option value="Article">Article</option>
                      <option value="Video">Video</option>
                      <option value="Docs">Docs</option>
                      <option value="Course">Course</option>
                      <option value="Repo">Repo</option>
                    </select>
                  </div>
                  <button
                    type="submit"
                    className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] py-1 text-xs font-medium text-[var(--text-primary)]"
                  >
                    Attach Resource
                  </button>
                </form>
              </div>
            </>
          ) : (
            <p className="py-8 text-center text-xs text-[var(--text-muted)]">
              Add a module and topic to manage subtasks, notes, and learning resources.
            </p>
          )}
        </Card>
      </div>

      <SkillModal
        open={editOpen}
        onClose={() => setEditOpen(false)}
        editingSkill={skill}
      />
    </div>
  );
}
