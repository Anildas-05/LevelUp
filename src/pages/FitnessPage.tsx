import { useState } from 'react';
import {
  Activity,
  AlertCircle,
  CalendarDays,
  Clock,
  Dumbbell,
  Flame,
  Play,
  Plus,
  RefreshCw,
} from 'lucide-react';
import { PageHeader } from '@/components/layout/PageHeader';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { CircularProgress } from '@/components/ui/CircularProgress';
import { Skeleton } from '@/components/ui/Skeleton';
import { WeeklySplitSection } from '@/components/fitness/WeeklySplitSection';
import { FitnessAnalyticsSection } from '@/components/fitness/FitnessAnalyticsSection';
import { BodyTrackingSection } from '@/components/fitness/BodyTrackingSection';
import { FitnessCalendarSection } from '@/components/fitness/FitnessCalendarSection';
import { ExerciseModal } from '@/components/fitness/ExerciseModal';
import { WorkoutModeOverlay } from '@/components/fitness/WorkoutModeOverlay';
import { useFitness } from '@/context/FitnessContext';
import { useAuth } from '@/context/AuthContext';
import { DAY_NAMES } from '@/services/fitnessService';
import { WorkoutDayRecord, WorkoutExerciseRecord } from '@/types/levelup';

type FitnessTab = 'split' | 'analytics' | 'body' | 'calendar';

export function FitnessPage() {
  const { isConfigured, user } = useAuth();
  const { sessions, loading, error, analytics, refreshFitness } = useFitness();

  const [activeTab, setActiveTab] = useState<FitnessTab>('split');
  const [exerciseModalOpen, setExerciseModalOpen] = useState(false);
  const [modalDefaultDayId, setModalDefaultDayId] = useState<string>('');
  const [editingExercise, setEditingExercise] =
    useState<WorkoutExerciseRecord | null>(null);

  const [workoutModeOpen, setWorkoutModeOpen] = useState(false);
  const [workoutModeDay, setWorkoutModeDay] = useState<WorkoutDayRecord | null>(
    null
  );
  const [workoutModeExercises, setWorkoutModeExercises] = useState<
    WorkoutExerciseRecord[]
  >([]);

  const todaysDay = analytics.todaysWorkoutDay;
  const todaysExercises = analytics.todaysExercises;
  const todaysSession = analytics.todaysSession;

  const startTodaysWorkout = () => {
    if (!todaysDay) return;
    setWorkoutModeDay(todaysDay);
    setWorkoutModeExercises(todaysExercises);
    setWorkoutModeOpen(true);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Fitness & Workouts"
        description="Structured weekly splits, focused workout mode with rest timer, PR analytics, and body tracking."
        badge="Coral Pillar"
        badgeTone="coral"
        actions={
          <>
            <button
              type="button"
              onClick={refreshFitness}
              disabled={loading}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] px-2.5 py-1.5 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] disabled:opacity-50"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
              <span className="hidden sm:inline">Refresh</span>
            </button>
            {todaysDay && !todaysDay.is_rest_day && (
              <button
                type="button"
                onClick={startTodaysWorkout}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#FB7185] px-3 py-1.5 text-xs font-semibold text-[#0B0D10] hover:opacity-90"
              >
                <Play className="h-3.5 w-3.5" />
                Start Workout Mode
              </button>
            )}
          </>
        }
      />

      {!isConfigured || !user ? (
        <Card className="flex items-start gap-2.5 border-[#FBBF24]/30 bg-[#FBBF24]/8 p-3.5 text-xs text-[#FBBF24]">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>
            Connect Supabase in <code className="font-mono">.env</code> and sign in to persist your splits, workout sessions, PRs, and body measurements.
          </span>
        </Card>
      ) : null}

      {error && (
        <Card className="flex items-center justify-between gap-3 border-[#FB7185]/30 bg-[#FB7185]/10 p-3.5 text-xs text-[#FB7185]">
          <span>Failed to load fitness data: {error}</span>
          <button
            type="button"
            onClick={refreshFitness}
            className="rounded border border-[#FB7185]/40 px-2.5 py-1 font-medium"
          >
            Retry
          </button>
        </Card>
      )}

      {loading && analytics.activeDays.length === 0 ? (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          <Skeleton className="h-36 lg:col-span-2" />
          <Skeleton className="h-36" />
        </div>
      ) : (
        <>
          {/* Apple Fitness-inspired Top Summary */}
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
            <Card className="flex flex-col justify-between p-4 sm:p-5 lg:col-span-2">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-4">
                  <CircularProgress
                    value={analytics.todaysProgressPercent}
                    size={80}
                    strokeWidth={7}
                    color={
                      todaysSession
                        ? 'var(--accent-emerald)'
                        : 'var(--accent-coral)'
                    }
                    label="Today"
                  />
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-[11px] font-medium tracking-wider text-[var(--text-muted)] uppercase">
                        Today · {DAY_NAMES[analytics.todayIsoDow]}
                      </span>
                      <Badge tone={todaysSession ? 'emerald' : 'coral'}>
                        {todaysSession
                          ? 'Completed'
                          : todaysDay?.is_rest_day
                          ? 'Rest Day'
                          : 'Planned'}
                      </Badge>
                    </div>
                    <h2 className="mt-1 text-lg font-semibold text-[var(--text-primary)]">
                      {todaysDay ? todaysDay.title : 'Configure Split'}
                    </h2>
                    <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
                      {todaysDay?.is_rest_day
                        ? 'Recovery & Rest — sleep, mobility, and hydration.'
                        : todaysSession
                        ? `${todaysSession.exercises_completed}/${todaysSession.exercises_total} exercises logged (${todaysSession.duration_minutes}m)`
                        : `${todaysExercises.length} exercises scheduled${
                            todaysDay?.focus_muscles
                              ? ` · ${todaysDay.focus_muscles}`
                              : ''
                          }`}
                    </p>
                  </div>
                </div>

                {todaysDay && !todaysDay.is_rest_day && (
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setModalDefaultDayId(todaysDay.id);
                        setEditingExercise(null);
                        setExerciseModalOpen(true);
                      }}
                      className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      Add Exercise
                    </button>
                    <button
                      type="button"
                      onClick={startTodaysWorkout}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-[#FB7185] px-3.5 py-1.5 text-xs font-semibold text-[#0B0D10] hover:opacity-90"
                    >
                      <Play className="h-3.5 w-3.5" />
                      {todaysSession ? 'Train Again' : 'Start Session'}
                    </button>
                  </div>
                )}
              </div>
            </Card>

            {/* Key Fitness Metrics */}
            <Card className="grid grid-cols-2 gap-3 p-4 sm:p-5">
              <div>
                <div className="flex items-center gap-1.5 text-[11px] text-[var(--text-muted)]">
                  <Flame className="h-3.5 w-3.5 text-[#FBBF24]" />
                  <span>Weekly Streak</span>
                </div>
                <p className="mt-1 text-lg font-semibold text-[var(--text-primary)]">
                  {analytics.weeklyWorkoutStreak}w
                </p>
              </div>

              <div>
                <div className="flex items-center gap-1.5 text-[11px] text-[var(--text-muted)]">
                  <CalendarDays className="h-3.5 w-3.5 text-[#FB7185]" />
                  <span>This Month</span>
                </div>
                <p className="mt-1 text-lg font-semibold text-[var(--text-primary)]">
                  {analytics.workoutsThisMonth}
                  <span className="text-xs font-normal text-[var(--text-muted)]">
                    {' '}
                    workouts
                  </span>
                </p>
              </div>

              <div>
                <div className="flex items-center gap-1.5 text-[11px] text-[var(--text-muted)]">
                  <Clock className="h-3.5 w-3.5 text-[#34D399]" />
                  <span>Total Time</span>
                </div>
                <p className="mt-1 text-base font-semibold text-[var(--text-primary)]">
                  {analytics.totalWorkoutMinutes}m
                </p>
              </div>

              <div>
                <div className="flex items-center gap-1.5 text-[11px] text-[var(--text-muted)]">
                  <Activity className="h-3.5 w-3.5 text-[#60A5FA]" />
                  <span>Consistency</span>
                </div>
                <p className="mt-1 text-base font-semibold text-[var(--text-primary)]">
                  {analytics.weeklyConsistencyPercent}%
                </p>
              </div>
            </Card>
          </div>

          {/* Sub-navigation Tabs */}
          <div className="flex flex-wrap items-center gap-1.5 border-b border-[var(--border-subtle)] pb-3">
            {(
              [
                { id: 'split', label: 'Weekly Split & Exercises', icon: Dumbbell },
                { id: 'analytics', label: 'Analytics & PRs', icon: Activity },
                { id: 'body', label: 'Body Tracking', icon: Flame },
                { id: 'calendar', label: 'Calendar', icon: CalendarDays },
              ] as const
            ).map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                    isActive
                      ? 'bg-[var(--bg-elevated)] text-[var(--text-primary)] shadow-[inset_0_0_0_1px_var(--border-subtle)]'
                      : 'text-[var(--text-secondary)] hover:bg-[var(--bg-card)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          {/* Tab Panels */}
          {activeTab === 'split' && (
            <WeeklySplitSection
              onStartWorkout={(day, dayEx) => {
                setWorkoutModeDay(day);
                setWorkoutModeExercises(dayEx);
                setWorkoutModeOpen(true);
              }}
              onAddExercise={(dayId) => {
                setModalDefaultDayId(dayId);
                setEditingExercise(null);
                setExerciseModalOpen(true);
              }}
              onEditExercise={(ex) => {
                setModalDefaultDayId(ex.workout_day_id);
                setEditingExercise(ex);
                setExerciseModalOpen(true);
              }}
            />
          )}

          {activeTab === 'analytics' && (
            <FitnessAnalyticsSection analytics={analytics} />
          )}

          {activeTab === 'body' && <BodyTrackingSection />}

          {activeTab === 'calendar' && (
            <FitnessCalendarSection analytics={analytics} sessions={sessions} />
          )}
        </>
      )}

      {/* Exercise Add/Edit Modal */}
      {analytics.activeDays.length > 0 && (
        <ExerciseModal
          open={exerciseModalOpen}
          onClose={() => {
            setExerciseModalOpen(false);
            setEditingExercise(null);
          }}
          days={analytics.activeDays}
          defaultDayId={modalDefaultDayId || analytics.activeDays[0].id}
          editingExercise={editingExercise}
        />
      )}

      {/* Focused Full-Screen Workout Mode */}
      {workoutModeDay && (
        <WorkoutModeOverlay
          open={workoutModeOpen}
          onClose={() => setWorkoutModeOpen(false)}
          workoutDay={workoutModeDay}
          exercises={workoutModeExercises}
        />
      )}
    </div>
  );
}
