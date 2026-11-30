import React, { useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  ExternalLink,
  Loader2,
  Pause,
  Play,
  RotateCcw,
} from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { useSkills } from '@/context/SkillsContext';
import { useToast } from '@/context/ToastContext';

interface LearningSessionSectionProps {
  onSuccess?: () => void;
  compact?: boolean;
}

function formatClock(seconds: number): string {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(
    s
  ).padStart(2, '0')}`;
}

export function LearningSessionSection({
  onSuccess,
  compact = false,
}: LearningSessionSectionProps) {
  const { skills, topics, learningLogs, analytics, logLearningSession } =
    useSkills();
  const { toast } = useToast();

  const [timerRunning, setTimerRunning] = useState(false);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);

  const [skillId, setSkillId] = useState<string>(skills[0]?.id ?? '');
  const [topicId, setTopicId] = useState<string>('');
  const [customTopic, setCustomTopic] = useState('');
  const [durationMinutes, setDurationMinutes] = useState(45);
  const [resourceUrl, setResourceUrl] = useState('');
  const [notes, setNotes] = useState('');
  const [loggedDate, setLoggedDate] = useState(analytics.todayStr);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!timerRunning) return;
    const id = window.setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(id);
  }, [timerRunning]);

  const skillTopics = useMemo(
    () => topics.filter((t) => t.skill_id === skillId),
    [topics, skillId]
  );

  const handleCompleteSession = async (e: React.FormEvent) => {
    e.preventDefault();
    const selectedTopicObj = skillTopics.find((t) => t.id === topicId);
    const topicLabel =
      customTopic.trim() ||
      selectedTopicObj?.title ||
      skills.find((s) => s.id === skillId)?.name ||
      'Focused Study';

    const mins =
      elapsedSeconds >= 60
        ? Math.max(durationMinutes, Math.round(elapsedSeconds / 60))
        : durationMinutes;

    setSubmitting(true);
    const { error } = await logLearningSession({
      skill_id: skillId || null,
      topic_id: topicId || null,
      topic: topicLabel,
      duration_minutes: Math.max(1, mins),
      notes,
      resource_url: resourceUrl,
      logged_date: loggedDate,
    });
    setSubmitting(false);

    if (error) {
      toast({
        title: 'Could not log learning session',
        description: error,
        variant: 'warning',
      });
      return;
    }

    setTimerRunning(false);
    setElapsedSeconds(0);
    setCustomTopic('');
    setResourceUrl('');
    setNotes('');
    toast({
      title: 'Learning session logged',
      description: `${topicLabel} · ${mins} minutes`,
      variant: 'success',
    });
    onSuccess?.();
  };

  return (
    <div
      className={
        compact ? 'space-y-4' : 'grid grid-cols-1 gap-4 lg:grid-cols-3'
      }
    >
      {/* Session Timer + Logger */}
      <Card className={`p-4 sm:p-5 ${compact ? '' : 'lg:col-span-2'}`}>
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-subtle)] pb-4">
          <div className="flex items-center gap-2">
            <BookOpen className="h-4 w-4 text-[#A78BFA]" />
            <div>
              <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                Learning Session Timer & Logger
              </h3>
              <p className="text-xs text-[var(--text-muted)]">
                Run a live focus timer or log completed study hours manually
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1.5">
            <span className="font-mono text-sm font-semibold text-[var(--text-primary)]">
              {formatClock(elapsedSeconds)}
            </span>
            <button
              type="button"
              onClick={() => setTimerRunning((r) => !r)}
              className="rounded bg-[#A78BFA] px-2 py-1 text-[11px] font-semibold text-[#0B0D10]"
            >
              {timerRunning ? (
                <Pause className="h-3 w-3" />
              ) : (
                <Play className="h-3 w-3" />
              )}
            </button>
            <button
              type="button"
              onClick={() => {
                setTimerRunning(false);
                setElapsedSeconds(0);
              }}
              className="rounded border border-[var(--border-subtle)] p-1 text-[var(--text-muted)] hover:text-[var(--text-primary)]"
              title="Reset timer"
            >
              <RotateCcw className="h-3 w-3" />
            </button>
          </div>
        </div>

        <form onSubmit={handleCompleteSession} className="mt-4 space-y-3.5">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-[var(--text-secondary)]">
                Skill
              </label>
              <select
                value={skillId}
                onChange={(e) => {
                  setSkillId(e.target.value);
                  setTopicId('');
                }}
                className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] px-3 py-2 text-xs text-[var(--text-primary)]"
              >
                <option value="">General Study</option>
                {skills.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name} ({s.category})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-[var(--text-secondary)]">
                Roadmap Topic
              </label>
              <select
                value={topicId}
                onChange={(e) => setTopicId(e.target.value)}
                disabled={skillTopics.length === 0}
                className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] px-3 py-2 text-xs text-[var(--text-primary)] disabled:opacity-50"
              >
                <option value="">
                  {skillTopics.length > 0
                    ? 'Select roadmap topic (or enter custom below)'
                    : 'No roadmap topics yet'}
                </option>
                {skillTopics.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.title} ({t.status})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-medium text-[var(--text-secondary)]">
                Custom Topic / Focus
              </label>
              <input
                type="text"
                value={customTopic}
                onChange={(e) => setCustomTopic(e.target.value)}
                placeholder="Optional override if not picking a roadmap topic"
                className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] px-3 py-2 text-xs text-[var(--text-primary)]"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-[var(--text-secondary)]">
                Duration (minutes)
              </label>
              <input
                type="number"
                min={1}
                max={720}
                value={
                  elapsedSeconds >= 60
                    ? Math.round(elapsedSeconds / 60)
                    : durationMinutes
                }
                onChange={(e) => {
                  setElapsedSeconds(0);
                  setDurationMinutes(Number(e.target.value) || 30);
                }}
                className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] px-3 py-2 text-xs text-[var(--text-primary)]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs font-medium text-[var(--text-secondary)]">
                Session Date
              </label>
              <input
                type="date"
                value={loggedDate}
                onChange={(e) => setLoggedDate(e.target.value)}
                className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] px-3 py-2 text-xs text-[var(--text-primary)]"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-medium text-[var(--text-secondary)]">
                Resource Link
              </label>
              <input
                type="url"
                value={resourceUrl}
                onChange={(e) => setResourceUrl(e.target.value)}
                placeholder="https://..."
                className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] px-3 py-2 text-xs text-[var(--text-primary)]"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-[var(--text-secondary)]">
              Session Notes
            </label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="What you learned, key takeaways, or next steps..."
              className="w-full resize-none rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] px-3 py-2 text-xs text-[var(--text-primary)]"
            />
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#A78BFA] px-4 py-2 text-xs font-semibold text-[#0B0D10] hover:opacity-90 disabled:opacity-60"
            >
              {submitting ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <CheckCircle2 className="h-3.5 w-3.5" />
              )}
              <span>Complete & Log Session</span>
            </button>
          </div>
        </form>
      </Card>

      {/* Recent Sessions */}
      {!compact && (
        <Card className="overflow-hidden">
          <div className="border-b border-[var(--border-subtle)] px-4 py-3.5">
            <h3 className="text-sm font-semibold text-[var(--text-primary)]">
              Recent Study Logs ({learningLogs.length})
            </h3>
          </div>
          {learningLogs.length === 0 ? (
            <p className="p-6 text-center text-xs text-[var(--text-muted)]">
              No learning sessions logged yet.
            </p>
          ) : (
            <div className="max-h-96 divide-y divide-[var(--border-subtle)] overflow-y-auto">
              {learningLogs.slice(0, 12).map((log) => (
                <div key={log.id} className="space-y-1 px-4 py-3 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate font-medium text-[var(--text-primary)]">
                      {log.topic}
                    </span>
                    <Badge tone="violet">{log.duration_minutes}m</Badge>
                  </div>
                  <div className="flex items-center justify-between text-[11px] text-[var(--text-muted)]">
                    <span>{log.logged_date}</span>
                    {log.resource_url && (
                      <a
                        href={log.resource_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-[#60A5FA] hover:underline"
                      >
                        <span>Resource</span>
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    )}
                  </div>
                  {log.notes && (
                    <p className="text-[11px] text-[var(--text-secondary)]">
                      {log.notes}
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
        </Card>
      )}
    </div>
  );
}
