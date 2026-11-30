import { BarChart3, CheckCircle2, Clock, Flame } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { SkillRecord } from '@/types/levelup';
import { SkillsAnalyticsSummary } from '@/utils/skillsAnalytics';

interface SkillsAnalyticsSectionProps {
  analytics: SkillsAnalyticsSummary;
  skills: SkillRecord[];
}

export function SkillsAnalyticsSection({
  analytics,
  skills,
}: SkillsAnalyticsSectionProps) {
  const maxWeeklyHrs = Math.max(...analytics.weeklyHours8.map((w) => w.hours), 1);
  const maxMonthlyHrs = Math.max(
    ...analytics.monthlyHours6.map((m) => m.hours),
    1
  );

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {/* Weekly Learning Hours */}
        <Card className="p-4 sm:p-5">
          <div className="flex items-center justify-between">
            <div>
              <div className="flex items-center gap-2">
                <BarChart3 className="h-4 w-4 text-[#A78BFA]" />
                <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                  Weekly Learning Hours (8 Weeks)
                </h3>
              </div>
              <p className="mt-0.5 text-xs text-[var(--text-muted)]">
                This week: {analytics.weeklyLearningHours}h / {analytics.weeklyLearningGoal}h goal
              </p>
            </div>
            <Badge tone="violet">{analytics.currentLearningStreak}d streak</Badge>
          </div>

          <div className="mt-5 flex h-36 items-end gap-2.5 pt-2">
            {analytics.weeklyHours8.map((w) => {
              const heightPct =
                w.hours === 0
                  ? 4
                  : Math.max(10, Math.round((w.hours / maxWeeklyHrs) * 100));
              return (
                <div
                  key={w.key}
                  className="flex h-full flex-1 flex-col items-center justify-end gap-1.5"
                >
                  <span className="text-[10px] font-medium text-[var(--text-secondary)]">
                    {w.hours}h
                  </span>
                  <div
                    className={`w-full max-w-[32px] rounded-t-md ${
                      w.hours === 0 ? 'bg-[var(--bg-elevated)]' : 'bg-[#A78BFA]'
                    }`}
                    style={{ height: `${heightPct}%` }}
                  />
                  <span className="truncate text-[10px] text-[var(--text-muted)]">
                    {w.label}
                  </span>
                </div>
              );
            })}
          </div>
        </Card>

        {/* Monthly Learning Hours */}
        <Card className="p-4 sm:p-5">
          <div className="flex items-center justify-between">
            <div>
              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4 text-[#34D399]" />
                <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                  Monthly Learning Hours (6 Months)
                </h3>
              </div>
              <p className="mt-0.5 text-xs text-[var(--text-muted)]">
                30-day learning consistency: {analytics.learningConsistencyPercent}%
              </p>
            </div>
            <Badge tone="emerald">{analytics.totalLearningHours}h total</Badge>
          </div>

          <div className="mt-5 flex h-36 items-end gap-2.5 pt-2">
            {analytics.monthlyHours6.map((m) => {
              const heightPct =
                m.hours === 0
                  ? 4
                  : Math.max(10, Math.round((m.hours / maxMonthlyHrs) * 100));
              return (
                <div
                  key={m.key}
                  className="flex h-full flex-1 flex-col items-center justify-end gap-1.5"
                >
                  <span className="text-[10px] font-medium text-[var(--text-secondary)]">
                    {m.hours}h
                  </span>
                  <div
                    className={`w-full max-w-[36px] rounded-t-md ${
                      m.hours === 0 ? 'bg-[var(--bg-elevated)]' : 'bg-[#34D399]'
                    }`}
                    style={{ height: `${heightPct}%` }}
                  />
                  <span className="text-[10px] text-[var(--text-muted)]">
                    {m.label}
                  </span>
                </div>
              );
            })}
          </div>
        </Card>
      </div>

      {/* Topic Completion & Skill Progress */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <Card className="flex flex-col justify-between p-4 sm:p-5">
          <div>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-[#34D399]" />
              <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                Topic Completion
              </h3>
            </div>
            <p className="mt-1 text-2xl font-semibold text-[var(--text-primary)]">
              {analytics.completedTopicsCount} / {analytics.totalTopicsCount}
            </p>
            <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
              {analytics.topicCompletionPercent}% of roadmap topics completed
            </p>
          </div>

          <div className="mt-4 flex items-center gap-2 border-t border-[var(--border-subtle)] pt-3 text-xs text-[var(--text-muted)]">
            <Flame className="h-4 w-4 text-[#FBBF24]" />
            <span>
              Current learning streak: {analytics.currentLearningStreak} day
              {analytics.currentLearningStreak === 1 ? '' : 's'}
            </span>
          </div>
        </Card>

        <Card className="p-4 sm:p-5 lg:col-span-2">
          <h3 className="text-sm font-semibold text-[var(--text-primary)]">
            Skill Progress Breakdown
          </h3>
          {skills.length === 0 ? (
            <p className="py-6 text-center text-xs text-[var(--text-muted)]">
              Create skills to track progress across technologies.
            </p>
          ) : (
            <div className="mt-4 space-y-3">
              {skills.map((s) => (
                <div key={s.id}>
                  <div className="mb-1 flex items-center justify-between text-xs">
                    <span className="font-medium text-[var(--text-primary)]">
                      {s.name}{' '}
                      <span className="text-[11px] font-normal text-[var(--text-muted)]">
                        ({s.category})
                      </span>
                    </span>
                    <span className="text-[var(--text-secondary)]">
                      {s.learning_hours}h · {s.progress}%
                    </span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--bg-elevated)]">
                    <div
                      className="h-full rounded-full bg-[#A78BFA]"
                      style={{ width: `${s.progress}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
