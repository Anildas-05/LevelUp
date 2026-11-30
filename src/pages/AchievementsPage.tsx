import { useEffect, useMemo, useState } from 'react';
import {
  Award,
  CheckCircle2,
  Code2,
  Dumbbell,
  Flame,
  FolderKanban,
  Layers,
} from 'lucide-react';
import { PageHeader } from '@/components/layout/PageHeader';
import { Card } from '@/components/ui/Card';
import { Badge, BadgeTone } from '@/components/ui/Badge';
import { useDsa } from '@/context/DsaContext';
import { useFitness } from '@/context/FitnessContext';
import { useCareer } from '@/context/CareerContext';
import { useSkills } from '@/context/SkillsContext';
import { useCalendarReminders } from '@/context/CalendarRemindersContext';
import {
  AchievementDefRow,
  fetchActiveAchievementDefinitions,
} from '@/services/adminService';

const DEFAULT_DEFINITIONS: AchievementDefRow[] = [
  {
    id: '1',
    code: 'dsa_streak_7',
    title: '7-Day DSA Streak',
    description: 'Solve at least one DSA problem for 7 consecutive days.',
    category: 'DSA',
    metric_key: 'dsa_longest_streak',
    threshold_value: 7,
    is_active: true,
  },
  {
    id: '2',
    code: 'dsa_solved_25',
    title: '25 Problems Solved',
    description: 'Log 25 solved DSA problems in your workspace.',
    category: 'DSA',
    metric_key: 'dsa_total',
    threshold_value: 25,
    is_active: true,
  },
  {
    id: '3',
    code: 'fitness_sessions_10',
    title: '10 Training Sessions',
    description: 'Complete 10 structured workout sessions.',
    category: 'Fitness',
    metric_key: 'workouts_total',
    threshold_value: 10,
    is_active: true,
  },
  {
    id: '4',
    code: 'project_ship_1',
    title: 'Builder Milestone',
    description: 'Complete and ship your first project.',
    category: 'Projects',
    metric_key: 'projects_completed',
    threshold_value: 1,
    is_active: true,
  },
  {
    id: '5',
    code: 'skills_hours_20',
    title: '20 Hours of Deep Study',
    description: 'Log 20 hours across your skill roadmaps.',
    category: 'Skills',
    metric_key: 'learning_hours_total',
    threshold_value: 20,
    is_active: true,
  },
  {
    id: '6',
    code: 'global_streak_14',
    title: '14-Day Consistency',
    description: 'Maintain your unified daily consistency streak for 14 days.',
    category: 'Consistency',
    metric_key: 'global_longest_streak',
    threshold_value: 14,
    is_active: true,
  },
];

const CAT_ICON: Record<AchievementDefRow['category'], typeof Award> = {
  DSA: Code2,
  Fitness: Dumbbell,
  Projects: FolderKanban,
  Skills: Layers,
  Consistency: Flame,
  General: Award,
};

const CAT_TONE: Record<AchievementDefRow['category'], BadgeTone> = {
  DSA: 'blue',
  Fitness: 'coral',
  Projects: 'amber',
  Skills: 'violet',
  Consistency: 'emerald',
  General: 'neutral',
};

export function AchievementsPage() {
  const { analytics: dsaAnalytics } = useDsa();
  const { sessions } = useFitness();
  const { analytics: careerAnalytics } = useCareer();
  const { analytics: skillsAnalytics } = useSkills();
  const { streakCalendar } = useCalendarReminders();

  const [defs, setDefs] = useState<AchievementDefRow[]>(DEFAULT_DEFINITIONS);

  useEffect(() => {
    fetchActiveAchievementDefinitions().then((rows) => {
      if (rows.length > 0) setDefs(rows);
    });
  }, []);

  const metricValues = useMemo<Record<string, number>>(
    () => ({
      dsa_total: dsaAnalytics.total,
      dsa_longest_streak: dsaAnalytics.longestStreak,
      workouts_total: sessions.filter((s) => s.status === 'Completed').length,
      projects_completed: careerAnalytics.completedProjectsCount,
      learning_hours_total: skillsAnalytics.totalLearningHours,
      global_longest_streak: streakCalendar.longestStreak,
    }),
    [
      dsaAnalytics.total,
      dsaAnalytics.longestStreak,
      sessions,
      careerAnalytics.completedProjectsCount,
      skillsAnalytics.totalLearningHours,
      streakCalendar.longestStreak,
    ]
  );

  const unlockedCount = defs.filter(
    (d) => (metricValues[d.metric_key] ?? 0) >= d.threshold_value
  ).length;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Achievements"
        description="Quiet, measurable milestones unlocked automatically from your real activity."
        badge={`${unlockedCount} / ${defs.length} Unlocked`}
        badgeTone="emerald"
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {defs.map((m) => {
          const Icon = CAT_ICON[m.category] || Award;
          const currentVal = metricValues[m.metric_key] ?? 0;
          const unlocked = currentVal >= m.threshold_value;
          const pct = Math.min(
            100,
            Math.round((currentVal / Math.max(1, m.threshold_value)) * 100)
          );

          return (
            <Card key={m.id} className="flex items-start gap-4 p-5">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-primary)]">
                <Icon className="h-4 w-4" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-sm font-semibold text-[var(--text-primary)]">
                    {m.title}
                  </h2>
                  <Badge tone={unlocked ? CAT_TONE[m.category] : 'neutral'}>
                    {unlocked ? (
                      <>
                        <CheckCircle2 className="h-3 w-3" />
                        Unlocked
                      </>
                    ) : (
                      `${pct}%`
                    )}
                  </Badge>
                </div>
                <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
                  {m.description}
                </p>
                <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-[var(--bg-elevated)]">
                  <div
                    className="h-full rounded-full bg-[#34D399]"
                    style={{ width: `${pct}%` }}
                  />
                </div>
                <p className="mt-1 text-[10px] text-[var(--text-muted)]">
                  Progress: {currentVal} / {m.threshold_value}
                </p>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
