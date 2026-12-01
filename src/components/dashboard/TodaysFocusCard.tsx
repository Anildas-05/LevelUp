import { Bell, Check, Clock, ListChecks, Play, Plus } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Badge, BadgeTone } from '@/components/ui/Badge';
import { EmptyState } from '@/components/ui/EmptyState';
import { FocusTask, PillarCategory, PriorityLevel, TimeBlock } from '@/types/levelup';

interface TodaysFocusCardProps {
  tasks: FocusTask[];
  onToggleTask: (id: string) => void;
  onAddReminder: () => void;
  onFocusTask?: (task: FocusTask) => void;
  isEmpty?: boolean;
}

const TIME_BLOCKS: TimeBlock[] = ['Morning', 'Afternoon', 'Evening'];

const CATEGORY_TONE: Record<PillarCategory, BadgeTone> = {
  DSA: 'blue',
  Fitness: 'coral',
  Projects: 'amber',
  Skills: 'violet',
  Career: 'emerald',
  General: 'neutral',
};

const PRIORITY_DOT: Record<PriorityLevel, string> = {
  High: 'bg-[#FB7185]',
  Medium: 'bg-[#FBBF24]',
  Low: 'bg-[#737C89]',
};

export function TodaysFocusCard({
  tasks,
  onToggleTask,
  onAddReminder,
  onFocusTask,
  isEmpty = false,
}: TodaysFocusCardProps) {
  const visibleTasks = isEmpty ? [] : tasks;
  const completedCount = visibleTasks.filter((t) => t.completed).length;

  return (
    <Card className="flex flex-col p-4 sm:p-5">
      <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-3.5">
        <div>
          <h3 className="text-sm font-semibold text-[var(--text-primary)]">
            Today’s Focus
          </h3>
          <p className="mt-0.5 text-xs text-[var(--text-muted)]">
            {isEmpty
              ? 'Structured blocks for Morning, Afternoon, and Evening'
              : `${completedCount} of ${visibleTasks.length} completed across 3 blocks`}
          </p>
        </div>
        <button
          type="button"
          onClick={onAddReminder}
          className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2.5 py-1.5 text-xs font-medium text-[var(--text-secondary)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>Add</span>
        </button>
      </div>

      {visibleTasks.length === 0 ? (
        <div className="pt-4">
          <EmptyState
            compact
            icon={ListChecks}
            title="No focus tasks scheduled for today"
            description="Plan your Morning, Afternoon, and Evening blocks to keep execution frictionless."
            actionLabel="Create reminder / task"
            onAction={onAddReminder}
          />
        </div>
      ) : (
        <div className="mt-4 space-y-5">
          {TIME_BLOCKS.map((block) => {
            const blockTasks = visibleTasks.filter((t) => t.timeBlock === block);
            if (blockTasks.length === 0) return null;

            return (
              <div key={block}>
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-[11px] font-medium tracking-wider text-[var(--text-muted)] uppercase">
                    {block}
                  </span>
                  <span className="text-[11px] text-[var(--text-muted)]">
                    {blockTasks.filter((t) => t.completed).length}/
                    {blockTasks.length}
                  </span>
                </div>

                <div className="divide-y divide-[var(--border-subtle)] overflow-hidden rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
                  {blockTasks.map((task) => (
                    <div
                      key={task.id}
                      className="group flex items-center justify-between gap-3 px-3 py-2.5 transition-colors hover:bg-[var(--bg-elevated)]/50"
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <button
                          type="button"
                          onClick={() => onToggleTask(task.id)}
                          aria-label={`Mark "${task.title}" as ${
                            task.completed ? 'incomplete' : 'complete'
                          }`}
                          className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border transition-colors ${
                            task.completed
                              ? 'border-[#34D399] bg-[#34D399] text-[#0B0D10]'
                              : 'border-[var(--border-strong)] bg-transparent hover:border-[var(--text-secondary)]'
                          }`}
                        >
                          {task.completed && <Check className="h-3 w-3 stroke-[2.5]" />}
                        </button>

                        <span
                          className={`truncate text-xs font-medium transition-colors ${
                            task.completed
                              ? 'text-[var(--text-muted)] line-through'
                              : 'text-[var(--text-primary)]'
                          }`}
                        >
                          {task.title}
                        </span>
                      </div>

                      <div className="flex shrink-0 items-center gap-2">
                        <Badge tone={CATEGORY_TONE[task.category]}>
                          {task.category}
                        </Badge>

                        <span
                          className="hidden items-center gap-1 text-[11px] text-[var(--text-muted)] sm:inline-flex"
                          title={`${task.priority} priority`}
                        >
                          <span
                            className={`h-1.5 w-1.5 rounded-full ${PRIORITY_DOT[task.priority]}`}
                          />
                          <span>{task.priority}</span>
                        </span>

                        <span className="inline-flex items-center gap-1 text-[11px] text-[var(--text-muted)]">
                          <Clock className="h-3 w-3" />
                          <span>{task.estimatedMinutes}m</span>
                        </span>

                        {task.hasReminder && (
                          <span
                            title={
                              task.reminderTime
                                ? `Reminder at ${task.reminderTime}`
                                : 'Reminder enabled'
                            }
                            className="text-[var(--accent-amber)]"
                          >
                            <Bell className="h-3.5 w-3.5" />
                          </span>
                        )}

                        {onFocusTask && !task.completed && (
                          <button
                            type="button"
                            onClick={() => onFocusTask(task)}
                            className="inline-flex items-center gap-1 rounded-md border border-[#34D399]/35 bg-[#34D399]/10 px-2 py-0.5 text-[11px] font-semibold text-[#34D399] transition-colors hover:bg-[#34D399]/20"
                            title={`Start Focus Mode for "${task.title}"`}
                          >
                            <Play className="h-2.5 w-2.5 fill-current" />
                            <span>Focus</span>
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </Card>
  );
}
