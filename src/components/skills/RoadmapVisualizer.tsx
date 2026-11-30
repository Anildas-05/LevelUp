import { Check, Circle, Clock, Flag } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import {
  RoadmapNodeStatus,
  SkillModuleRecord,
  SkillTopicRecord,
} from '@/types/levelup';

interface RoadmapVisualizerProps {
  modules: SkillModuleRecord[];
  topics: SkillTopicRecord[];
  selectedTopicId: string | null;
  onSelectTopic: (topic: SkillTopicRecord) => void;
  onCycleTopicStatus: (topic: SkillTopicRecord) => void;
}

const NODE_STYLE: Record<
  RoadmapNodeStatus,
  { ring: string; line: string; badgeTone: 'emerald' | 'violet' | 'neutral' }
> = {
  Completed: {
    ring: 'border-[#34D399] bg-[#34D399] text-[#0B0D10]',
    line: 'bg-[#34D399]/60',
    badgeTone: 'emerald',
  },
  'In Progress': {
    ring: 'border-[#A78BFA] bg-[#A78BFA]/20 text-[#A78BFA] ring-2 ring-[#A78BFA]/30',
    line: 'bg-[#A78BFA]/50',
    badgeTone: 'violet',
  },
  Upcoming: {
    ring: 'border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-muted)]',
    line: 'bg-[var(--border-subtle)]',
    badgeTone: 'neutral',
  },
};

export function RoadmapVisualizer({
  modules,
  topics,
  selectedTopicId,
  onSelectTopic,
  onCycleTopicStatus,
}: RoadmapVisualizerProps) {
  if (modules.length === 0) {
    return null;
  }

  return (
    <Card className="p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-3.5">
        <div>
          <h2 className="text-sm font-semibold text-[var(--text-primary)]">
            Roadmap Visualization
          </h2>
          <p className="mt-0.5 text-xs text-[var(--text-muted)]">
            Click a node to inspect subtasks & resources, or click the status dot to advance state
          </p>
        </div>

        <div className="flex items-center gap-3 text-[11px] text-[var(--text-muted)]">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-[#34D399]" />
            Completed
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-[#A78BFA]" />
            In Progress
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full border border-[var(--border-strong)] bg-[var(--bg-surface)]" />
            Upcoming
          </span>
        </div>
      </div>

      <div className="mt-5 space-y-6">
        {modules.map((mod, mIdx) => {
          const modTopics = topics
            .filter((t) => t.module_id === mod.id)
            .sort((a, b) => a.sort_order - b.sort_order);
          const doneCount = modTopics.filter((t) => t.status === 'Completed').length;
          const allDone = modTopics.length > 0 && doneCount === modTopics.length;

          return (
            <div key={mod.id} className="relative">
              {/* Module Milestone Header */}
              <div className="flex items-center justify-between gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-2.5">
                <div className="flex items-center gap-2.5">
                  <span
                    className={`flex h-6 w-6 items-center justify-center rounded-md text-[11px] font-semibold ${
                      allDone
                        ? 'bg-[#34D399]/15 text-[#34D399]'
                        : 'bg-[#A78BFA]/15 text-[#A78BFA]'
                    }`}
                  >
                    <Flag className="h-3.5 w-3.5" />
                  </span>
                  <div>
                    <p className="text-xs font-semibold text-[var(--text-primary)]">
                      Milestone {mIdx + 1}: {mod.title}
                    </p>
                    {mod.description && (
                      <p className="text-[11px] text-[var(--text-muted)]">
                        {mod.description}
                      </p>
                    )}
                  </div>
                </div>
                <Badge tone={allDone ? 'emerald' : 'neutral'}>
                  {doneCount}/{modTopics.length} done
                </Badge>
              </div>

              {/* Connected Topic Nodes */}
              {modTopics.length > 0 && (
                <div className="relative mt-3 ml-5 space-y-2.5 pl-6">
                  {modTopics.map((topic, tIdx) => {
                    const style = NODE_STYLE[topic.status];
                    const isLast = tIdx === modTopics.length - 1;
                    const isSelected = selectedTopicId === topic.id;

                    return (
                      <div key={topic.id} className="relative flex items-center gap-3">
                        {!isLast && (
                          <span
                            aria-hidden="true"
                            className={`absolute top-6 -left-[19px] h-[calc(100%+2px)] w-[2px] ${style.line}`}
                          />
                        )}
                        <span
                          aria-hidden="true"
                          className="absolute top-3.5 -left-[18px] h-[2px] w-4 bg-[var(--border-subtle)]"
                        />

                        <button
                          type="button"
                          onClick={() => onCycleTopicStatus(topic)}
                          title={`Status: ${topic.status} (click to cycle)`}
                          className={`absolute top-1.5 -left-[26px] z-10 flex h-5 w-5 items-center justify-center rounded-full border transition-transform hover:scale-110 ${style.ring}`}
                        >
                          {topic.status === 'Completed' ? (
                            <Check className="h-3 w-3 stroke-[2.5]" />
                          ) : topic.status === 'In Progress' ? (
                            <Clock className="h-3 w-3" />
                          ) : (
                            <Circle className="h-2.5 w-2.5" />
                          )}
                        </button>

                        <button
                          type="button"
                          onClick={() => onSelectTopic(topic)}
                          className={`flex w-full items-center justify-between gap-2 rounded-lg border px-3 py-2 text-left text-xs transition-colors ${
                            isSelected
                              ? 'border-[#A78BFA]/70 bg-[var(--bg-elevated)]'
                              : 'border-[var(--border-subtle)] bg-[var(--bg-card)] hover:border-[var(--border-strong)]'
                          }`}
                        >
                          <span
                            className={`font-medium ${
                              topic.status === 'Completed'
                                ? 'text-[var(--text-secondary)]'
                                : 'text-[var(--text-primary)]'
                            }`}
                          >
                            {topic.title}
                          </span>
                          <div className="flex shrink-0 items-center gap-2">
                            {topic.deadline && (
                              <span className="text-[10px] text-[var(--text-muted)]">
                                {topic.deadline}
                              </span>
                            )}
                            <Badge tone={style.badgeTone}>{topic.status}</Badge>
                          </div>
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </Card>
  );
}
