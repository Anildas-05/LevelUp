import { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  Timer,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { AnimeEmblem, EmblemVariant } from '@/components/brand/AnimeEmblem';
import { CircularProgress } from '@/components/ui/CircularProgress';
import { useAuth } from '@/context/AuthContext';
import { useCalendarReminders } from '@/context/CalendarRemindersContext';
import { useCareer } from '@/context/CareerContext';
import { useDsa } from '@/context/DsaContext';
import { useFitness } from '@/context/FitnessContext';
import { useSkills } from '@/context/SkillsContext';
import { useToast } from '@/context/ToastContext';
import { showLevelUpNotification } from '@/services/notificationService';
import {
  DSA_DIFFICULTIES,
  DSA_PLATFORMS,
  DSA_TOPICS,
  DsaDifficulty,
  DsaPlatform,
  DsaTopic,
  PillarCategory,
} from '@/types/levelup';
import { playTonePreview } from '@/utils/soundEngine';

export interface FocusModePreset {
  pillar?: PillarCategory;
  title?: string;
  estimatedMinutes?: number;
  linkedTaskId?: string;
}

interface FocusModeOverlayProps {
  open: boolean;
  preset?: FocusModePreset | null;
  onClose: () => void;
}

const PILLARS: {
  id: PillarCategory;
  label: string;
  emblem: EmblemVariant;
  color: string;
  badgeClass: string;
  glowClass: string;
}[] = [
  {
    id: 'DSA',
    label: 'DSA',
    emblem: 'dsa',
    color: '#60A5FA',
    badgeClass: 'border-[#60A5FA]/40 bg-[#60A5FA]/15 text-[#60A5FA]',
    glowClass: 'from-[#60A5FA]/16 via-transparent to-[#34D399]/10',
  },
  {
    id: 'Fitness',
    label: 'Fitness',
    emblem: 'fitness',
    color: '#FB7185',
    badgeClass: 'border-[#FB7185]/40 bg-[#FB7185]/15 text-[#FB7185]',
    glowClass: 'from-[#FB7185]/16 via-transparent to-[#FBBF24]/10',
  },
  {
    id: 'Projects',
    label: 'Projects',
    emblem: 'projects',
    color: '#FBBF24',
    badgeClass: 'border-[#FBBF24]/40 bg-[#FBBF24]/15 text-[#FBBF24]',
    glowClass: 'from-[#FBBF24]/16 via-transparent to-[#34D399]/10',
  },
  {
    id: 'Skills',
    label: 'Skills',
    emblem: 'skills',
    color: '#A78BFA',
    badgeClass: 'border-[#A78BFA]/40 bg-[#A78BFA]/15 text-[#A78BFA]',
    glowClass: 'from-[#A78BFA]/16 via-transparent to-[#60A5FA]/10',
  },
  {
    id: 'Career',
    label: 'Placement',
    emblem: 'rank',
    color: '#34D399',
    badgeClass: 'border-[#34D399]/40 bg-[#34D399]/15 text-[#34D399]',
    glowClass: 'from-[#34D399]/16 via-transparent to-[#60A5FA]/10',
  },
  {
    id: 'General',
    label: 'General',
    emblem: 'streak',
    color: '#34D399',
    badgeClass: 'border-[#34D399]/35 bg-[#34D399]/12 text-[#34D399]',
    glowClass: 'from-[#34D399]/14 via-transparent to-[#A78BFA]/10',
  },
];

function formatClock(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const hrs = Math.floor(safe / 3600);
  const mins = Math.floor((safe % 3600) / 60);
  const secs = safe % 60;
  if (hrs > 0) {
    return `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function FocusModeOverlay({
  open,
  preset = null,
  onClose,
}: FocusModeOverlayProps) {
  const { isConfigured, user } = useAuth();
  const { toast } = useToast();
  const { analytics: dsaAnalytics, addProblem } = useDsa();
  const { analytics: fitnessAnalytics } = useFitness();
  const {
    projects,
    projectTasks,
    prepTasks,
    moveTaskStatus,
    setPrepTaskCompleted,
  } = useCareer();
  const { skills, logLearningSession } = useSkills();
  const { reminders, setReminderDone, notificationPrefs, streakCalendar } =
    useCalendarReminders();

  const [pillar, setPillar] = useState<PillarCategory>('DSA');
  const [taskTitle, setTaskTitle] = useState('');
  const [selectedEntityId, setSelectedEntityId] = useState<string>('');
  const [notes, setNotes] = useState('');

  // DSA quick-log metadata
  const [dsaPlatform, setDsaPlatform] = useState<DsaPlatform>('LeetCode');
  const [dsaTopic, setDsaTopic] = useState<DsaTopic>('Arrays');
  const [dsaDifficulty, setDsaDifficulty] = useState<DsaDifficulty>('Medium');

  // Timer state
  const [timerMode, setTimerMode] = useState<'countdown' | 'stopwatch'>('countdown');
  const [targetMinutes, setTargetMinutes] = useState<number>(25);
  const [elapsedSeconds, setElapsedSeconds] = useState<number>(0);
  const [running, setRunning] = useState<boolean>(false);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [saving, setSaving] = useState<boolean>(false);

  // Sync preset when opened
  useEffect(() => {
    if (!open) return;
    setPillar(preset?.pillar ?? 'DSA');
    setTaskTitle(preset?.title ?? '');
    setSelectedEntityId(preset?.linkedTaskId ?? '');
    setNotes('');
    const initialMins =
      preset?.estimatedMinutes && preset.estimatedMinutes >= 5
        ? Math.min(180, preset.estimatedMinutes)
        : 25;
    setTargetMinutes(initialMins);
    setElapsedSeconds(0);
    setRunning(false);
    setTimerMode('countdown');
  }, [open, preset]);

  // Real 1-second timer tick
  useEffect(() => {
    if (!open || !running) return;
    const id = window.setInterval(() => {
      setElapsedSeconds((prev) => {
        const next = prev + 1;
        if (timerMode === 'countdown' && next === targetMinutes * 60) {
          setRunning(false);
          if (soundEnabled) {
            playTonePreview(notificationPrefs?.ringtone || 'Chime', true);
          }
          showLevelUpNotification({
            title: 'LevelUp Bro Focus Complete',
            body: taskTitle.trim()
              ? `Completed ${targetMinutes}m focus on "${taskTitle.trim()}"`
              : `Completed ${targetMinutes}m focus block.`,
          });
          toast({
            title: 'Focus block complete!',
            description: 'Click Complete & Save to log your progress.',
            variant: 'success',
          });
        }
        return next;
      });
    }, 1000);

    return () => window.clearInterval(id);
  }, [
    open,
    running,
    timerMode,
    targetMinutes,
    soundEnabled,
    notificationPrefs?.ringtone,
    taskTitle,
    toast,
  ]);

  // Keyboard shortcuts: Esc to close, Space to toggle timer when not typing in input/textarea
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
        return;
      }
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (
        e.code === 'Space' &&
        tag !== 'INPUT' &&
        tag !== 'TEXTAREA' &&
        tag !== 'SELECT'
      ) {
        e.preventDefault();
        setRunning((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  const activePillarMeta =
    PILLARS.find((p) => p.id === pillar) ?? PILLARS[0];

  // Live candidate tasks/entities for the chosen pillar
  const openProjectTasks = useMemo(
    () => projectTasks.filter((t) => t.status !== 'Done'),
    [projectTasks]
  );
  const openPrepTasks = useMemo(
    () => prepTasks.filter((t) => !t.completed),
    [prepTasks]
  );
  const openReminders = useMemo(
    () => reminders.filter((r) => !r.completed),
    [reminders]
  );

  if (!open) return null;

  const totalTargetSec = Math.max(60, targetMinutes * 60);
  const remainingSec = Math.max(0, totalTargetSec - elapsedSeconds);
  const displayClock =
    timerMode === 'countdown'
      ? formatClock(remainingSec)
      : formatClock(elapsedSeconds);
  const progressPct =
    timerMode === 'countdown'
      ? Math.min(100, Math.round((elapsedSeconds / totalTargetSec) * 100))
      : Math.min(100, Math.round(((elapsedSeconds % 3600) / 3600) * 100));

  const focusedMinutes = Math.max(1, Math.round(elapsedSeconds / 60) || targetMinutes);
  const isLive = Boolean(isConfigured && user);

  const handleSelectPillar = (nextPillar: PillarCategory) => {
    setPillar(nextPillar);
    setSelectedEntityId('');
  };

  const handleCompleteAndSave = async () => {
    setRunning(false);
    setSaving(true);
    const trimmedTitle = taskTitle.trim();

    try {
      // 1. If launched from a linked reminder (any pillar), mark reminder done
      if (preset?.linkedTaskId && isLive) {
        await setReminderDone(preset.linkedTaskId, true);
      }

      if (!isLive) {
        toast({
          title: `Focus session finished (${focusedMinutes}m)`,
          description: trimmedTitle || `${activePillarMeta.label} focus block`,
          variant: 'success',
        });
        onClose();
        return;
      }

      // 2. Pillar-specific live database logging
      if (pillar === 'DSA') {
        const problemTitle =
          trimmedTitle || `${dsaTopic} Practice (${focusedMinutes}m)`;
        const { error } = await addProblem({
          title: problemTitle,
          platform: dsaPlatform,
          problem_url: '',
          topic: dsaTopic,
          difficulty: dsaDifficulty,
          solved_date: dsaAnalytics.todayStr,
          time_spent_minutes: focusedMinutes,
          notes: notes.trim(),
          solution_reference: '',
        });
        if (error) {
          toast({ title: 'Could not log DSA problem', description: error, variant: 'warning' });
          setSaving(false);
          return;
        }
        toast({
          title: 'DSA problem logged & focus completed',
          description: `${problemTitle} · ${focusedMinutes}m`,
          variant: 'success',
        });
      } else if (pillar === 'Skills') {
        const matchedSkill = skills.find((s) => s.id === selectedEntityId) ?? skills[0] ?? null;
        const { error } = await logLearningSession({
          skill_id: matchedSkill?.id ?? null,
          topic_id: null,
          topic: trimmedTitle || matchedSkill?.name || 'Deep Skill Focus',
          duration_minutes: focusedMinutes,
          notes: notes.trim(),
          resource_url: '',
          logged_date: streakCalendar.todayStr,
        });
        if (error) {
          toast({ title: 'Could not log learning session', description: error, variant: 'warning' });
          setSaving(false);
          return;
        }
        toast({
          title: 'Learning session saved',
          description: `${focusedMinutes}m logged${matchedSkill ? ` to ${matchedSkill.name}` : ''}`,
          variant: 'success',
        });
      } else if (pillar === 'Projects') {
        if (selectedEntityId && selectedEntityId !== preset?.linkedTaskId) {
          const { error } = await moveTaskStatus(selectedEntityId, 'Done');
          if (error) {
            toast({ title: 'Could not update project task', description: error, variant: 'warning' });
            setSaving(false);
            return;
          }
          toast({
            title: 'Project task marked Done',
            description: `Focused ${focusedMinutes}m`,
            variant: 'success',
          });
        } else {
          toast({
            title: `Project focus completed (${focusedMinutes}m)`,
            description: trimmedTitle || 'Keep shipping!',
            variant: 'success',
          });
        }
      } else if (pillar === 'Career') {
        if (selectedEntityId && selectedEntityId !== preset?.linkedTaskId) {
          const { error } = await setPrepTaskCompleted(selectedEntityId, true);
          if (error) {
            toast({ title: 'Could not complete prep task', description: error, variant: 'warning' });
            setSaving(false);
            return;
          }
          toast({
            title: 'Placement prep task completed',
            description: `Focused ${focusedMinutes}m`,
            variant: 'success',
          });
        } else {
          toast({
            title: `Placement focus completed (${focusedMinutes}m)`,
            description: trimmedTitle || 'Solid interview prep!',
            variant: 'success',
          });
        }
      } else if (pillar === 'General') {
        if (selectedEntityId && selectedEntityId !== preset?.linkedTaskId) {
          const { error } = await setReminderDone(selectedEntityId, true);
          if (error) {
            toast({ title: 'Could not complete task', description: error, variant: 'warning' });
            setSaving(false);
            return;
          }
        }
        toast({
          title: `Focus completed (${focusedMinutes}m)`,
          description: trimmedTitle || 'Task completed cleanly.',
          variant: 'success',
        });
      } else {
        // Fitness
        toast({
          title: `Fitness focus completed (${focusedMinutes}m)`,
          description:
            trimmedTitle ||
            fitnessAnalytics.todaysWorkoutDay?.title ||
            'Great training focus!',
          variant: 'success',
        });
      }

      if (soundEnabled) {
        playTonePreview(notificationPrefs?.ringtone || 'Gentle', false);
      }
      onClose();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-label="LevelUp Bro Focus Mode"
    >
      <div
        className={`animate-fade-up relative max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-3xl border border-[var(--border-strong)] bg-gradient-to-br ${activePillarMeta.glowClass} bg-[#0b1120] p-6 shadow-2xl sm:p-8`}
      >
        {/* Subtle anime companion backdrop */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-3xl opacity-15">
          <img
            src="/images/anime-companion.jpg"
            alt=""
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0b1120] via-[#0b1120]/80 to-[#0b1120]" />
        </div>

        {/* Header */}
        <div className="relative z-10 flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-5">
          <div className="flex items-center gap-3.5">
            <AnimeEmblem variant={activePillarMeta.emblem} size="md" />
            <div>
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center gap-1 rounded-full border border-[#34D399]/35 bg-[#34D399]/12 px-2.5 py-0.5 text-[10px] font-semibold tracking-wider text-[#34D399] uppercase">
                  <Sparkles className="h-3 w-3" />
                  Deep Focus Mode
                </span>
                <span
                  className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${activePillarMeta.badgeClass}`}
                >
                  {activePillarMeta.label}
                </span>
              </div>
              <h2 className="mt-1 text-lg font-bold text-white sm:text-xl">
                {taskTitle.trim() || `Execute ${activePillarMeta.label} Session`}
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setSoundEnabled((prev) => !prev)}
              className="rounded-xl border border-white/15 bg-white/5 p-2 text-slate-300 transition-colors hover:bg-white/10 hover:text-white"
              aria-label={soundEnabled ? 'Mute sound' : 'Enable sound'}
              title={soundEnabled ? 'Sound on' : 'Sound muted'}
            >
              {soundEnabled ? (
                <Volume2 className="h-4 w-4" />
              ) : (
                <VolumeX className="h-4 w-4" />
              )}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-white/15 bg-white/5 p-2 text-slate-300 transition-colors hover:bg-white/10 hover:text-white"
              aria-label="Exit Focus Mode"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Pillar Switcher */}
        <div className="relative z-10 mt-5 flex flex-wrap gap-2">
          {PILLARS.map((p) => {
            const active = pillar === p.id;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => handleSelectPillar(p.id)}
                className={`rounded-xl border px-3 py-1.5 text-xs font-semibold transition-all ${
                  active
                    ? p.badgeClass
                    : 'border-white/10 bg-white/5 text-slate-300 hover:border-white/25 hover:text-white'
                }`}
              >
                {p.label}
              </button>
            );
          })}
        </div>

        {/* Body Grid: Left Timer Studio | Right Task & Logging Controls */}
        <div className="relative z-10 mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Timer Studio */}
          <div className="flex flex-col items-center justify-between rounded-2xl border border-white/10 bg-black/30 p-6 lg:col-span-5">
            <div className="flex w-full items-center justify-between text-xs">
              <div className="inline-flex rounded-lg border border-white/10 bg-white/5 p-0.5">
                <button
                  type="button"
                  onClick={() => {
                    setTimerMode('countdown');
                    setRunning(false);
                    setElapsedSeconds(0);
                  }}
                  className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-[11px] font-medium transition-colors ${
                    timerMode === 'countdown'
                      ? 'bg-[#34D399] text-[#081018]'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  <Timer className="h-3 w-3" />
                  Countdown
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setTimerMode('stopwatch');
                    setRunning(false);
                    setElapsedSeconds(0);
                  }}
                  className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-[11px] font-medium transition-colors ${
                    timerMode === 'stopwatch'
                      ? 'bg-[#60A5FA] text-[#081018]'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  <Clock className="h-3 w-3" />
                  Stopwatch
                </button>
              </div>
              <span className="text-[11px] text-slate-400">Space: Play/Pause</span>
            </div>

            <div className="relative my-6 flex items-center justify-center">
              <div
                aria-hidden="true"
                className="animate-pulse-glow absolute -inset-4 rounded-full blur-xl"
                style={{ backgroundColor: `${activePillarMeta.color}25` }}
              />
              <div className="relative flex items-center justify-center">
                <CircularProgress
                  value={progressPct}
                  size={186}
                  strokeWidth={10}
                  color={activePillarMeta.color}
                />
                <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#0b1120]/80 rounded-full m-3.5">
                  <span className="font-mono text-3xl font-bold tracking-tight text-white">
                    {displayClock}
                  </span>
                  <span className="mt-1 text-[11px] text-slate-400">
                    {timerMode === 'countdown'
                      ? `${targetMinutes}m target`
                      : 'Flow elapsed'}
                  </span>
                </div>
              </div>
            </div>

            {timerMode === 'countdown' && (
              <div className="mb-4 flex flex-wrap justify-center gap-1.5">
                {[15, 25, 45, 60].map((mins) => (
                  <button
                    key={mins}
                    type="button"
                    onClick={() => {
                      setRunning(false);
                      setTargetMinutes(mins);
                      setElapsedSeconds(0);
                    }}
                    className={`rounded-lg border px-2.5 py-1 text-[11px] font-medium transition-colors ${
                      targetMinutes === mins
                        ? 'border-[#34D399]/50 bg-[#34D399]/15 text-[#34D399]'
                        : 'border-white/10 bg-white/5 text-slate-300 hover:text-white'
                    }`}
                  >
                    {mins}m
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => setTargetMinutes((m) => Math.min(240, m + 5))}
                  className="rounded-lg border border-white/10 bg-white/5 px-2.5 py-1 text-[11px] font-medium text-slate-300 hover:text-white"
                >
                  +5m
                </button>
              </div>
            )}

            <div className="flex w-full items-center justify-center gap-2.5">
              <button
                type="button"
                onClick={() => setRunning((prev) => !prev)}
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#34D399] to-[#60A5FA] px-4 py-2.5 text-xs font-bold text-[#081018] shadow transition-opacity hover:opacity-95"
              >
                {running ? (
                  <>
                    <Pause className="h-4 w-4 fill-current" />
                    Pause
                  </>
                ) : (
                  <>
                    <Play className="h-4 w-4 fill-current" />
                    {elapsedSeconds > 0 ? 'Resume' : 'Start Focus'}
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => {
                  setRunning(false);
                  setElapsedSeconds(0);
                }}
                className="rounded-xl border border-white/15 bg-white/5 p-2.5 text-slate-300 transition-colors hover:bg-white/10 hover:text-white"
                aria-label="Reset timer"
                title="Reset"
              >
                <RotateCcw className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Right: Pillar Task Selector, Metadata & Notes */}
          <div className="flex flex-col justify-between space-y-4 rounded-2xl border border-white/10 bg-black/30 p-6 lg:col-span-7">
            <div className="space-y-4">
              {/* Contextual task picker per pillar */}
              {pillar === 'Skills' && skills.length > 0 && (
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-slate-300">
                    Skill Roadmap
                  </label>
                  <select
                    value={selectedEntityId}
                    onChange={(e) => setSelectedEntityId(e.target.value)}
                    className="w-full rounded-xl border border-white/15 bg-[#0f172a] px-3 py-2 text-xs text-white"
                  >
                    <option value="">General Study Session</option>
                    {skills.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name} ({s.category})
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {pillar === 'Projects' && openProjectTasks.length > 0 && (
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-slate-300">
                    Link Open Project Task (marks Done on finish)
                  </label>
                  <select
                    value={selectedEntityId}
                    onChange={(e) => {
                      const id = e.target.value;
                      setSelectedEntityId(id);
                      const chosen = openProjectTasks.find((t) => t.id === id);
                      if (chosen) setTaskTitle(chosen.title);
                    }}
                    className="w-full rounded-xl border border-white/15 bg-[#0f172a] px-3 py-2 text-xs text-white"
                  >
                    <option value="">Custom Project Focus</option>
                    {openProjectTasks.map((t) => {
                      const proj = projects.find((p) => p.id === t.project_id);
                      return (
                        <option key={t.id} value={t.id}>
                          {proj ? `${proj.name}: ` : ''}{t.title}
                        </option>
                      );
                    })}
                  </select>
                </div>
              )}

              {pillar === 'Career' && openPrepTasks.length > 0 && (
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-slate-300">
                    Link Open Placement Prep Task
                  </label>
                  <select
                    value={selectedEntityId}
                    onChange={(e) => {
                      const id = e.target.value;
                      setSelectedEntityId(id);
                      const chosen = openPrepTasks.find((t) => t.id === id);
                      if (chosen) setTaskTitle(chosen.title);
                    }}
                    className="w-full rounded-xl border border-white/15 bg-[#0f172a] px-3 py-2 text-xs text-white"
                  >
                    <option value="">Custom Placement Focus</option>
                    {openPrepTasks.map((t) => (
                      <option key={t.id} value={t.id}>
                        [{t.category}] {t.title}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {pillar === 'General' && openReminders.length > 0 && (
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-slate-300">
                    Link Today’s Task / Reminder
                  </label>
                  <select
                    value={selectedEntityId}
                    onChange={(e) => {
                      const id = e.target.value;
                      setSelectedEntityId(id);
                      const chosen = openReminders.find((r) => r.id === id);
                      if (chosen) setTaskTitle(chosen.title);
                    }}
                    className="w-full rounded-xl border border-white/15 bg-[#0f172a] px-3 py-2 text-xs text-white"
                  >
                    <option value="">Custom Task</option>
                    {openReminders.map((r) => (
                      <option key={r.id} value={r.id}>
                        {r.title} ({r.estimated_minutes}m)
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {pillar === 'Fitness' && fitnessAnalytics.todaysWorkoutDay && (
                <div className="rounded-xl border border-[#FB7185]/30 bg-[#FB7185]/10 p-3 text-xs text-slate-200">
                  <p className="font-semibold text-[#FB7185]">
                    Today’s Split: {fitnessAnalytics.todaysWorkoutDay.title}
                  </p>
                  <p className="mt-0.5 text-[11px] text-slate-300">
                    {fitnessAnalytics.todaysExercises.length} exercises scheduled ·{' '}
                    {fitnessAnalytics.todaysWorkoutDay.focus_muscles || 'General conditioning'}
                  </p>
                </div>
              )}

              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-300">
                  Focus Task Name
                </label>
                <input
                  type="text"
                  value={taskTitle}
                  onChange={(e) => setTaskTitle(e.target.value)}
                  placeholder={
                    pillar === 'DSA'
                      ? 'e.g., Longest Substring Without Repeating Characters'
                      : pillar === 'Fitness'
                      ? 'e.g., Push Day Heavy Sets'
                      : pillar === 'Projects'
                      ? 'e.g., Finish Checkout API Integration'
                      : pillar === 'Skills'
                      ? 'e.g., System Design Caching Deep Dive'
                      : 'What are you locking in on right now?'
                  }
                  className="w-full rounded-xl border border-white/15 bg-[#0f172a] px-3.5 py-2.5 text-xs text-white placeholder:text-slate-500"
                />
              </div>

              {pillar === 'DSA' && (
                <div className="grid grid-cols-3 gap-2.5">
                  <div>
                    <label className="mb-1 block text-[11px] text-slate-400">
                      Platform
                    </label>
                    <select
                      value={dsaPlatform}
                      onChange={(e) => setDsaPlatform(e.target.value as DsaPlatform)}
                      className="w-full rounded-lg border border-white/15 bg-[#0f172a] px-2 py-1.5 text-xs text-white"
                    >
                      {DSA_PLATFORMS.map((pl) => (
                        <option key={pl} value={pl}>
                          {pl}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="mb-1 block text-[11px] text-slate-400">
                      Topic
                    </label>
                    <select
                      value={dsaTopic}
                      onChange={(e) => setDsaTopic(e.target.value as DsaTopic)}
                      className="w-full rounded-lg border border-white/15 bg-[#0f172a] px-2 py-1.5 text-xs text-white"
                    >
                      {DSA_TOPICS.map((tp) => (
                        <option key={tp} value={tp}>
                          {tp}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="mb-1 block text-[11px] text-slate-400">
                      Difficulty
                    </label>
                    <select
                      value={dsaDifficulty}
                      onChange={(e) => setDsaDifficulty(e.target.value as DsaDifficulty)}
                      className="w-full rounded-lg border border-white/15 bg-[#0f172a] px-2 py-1.5 text-xs text-white"
                    >
                      {DSA_DIFFICULTIES.map((df) => (
                        <option key={df} value={df}>
                          {df}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              )}

              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-300">
                  Session Notes / Takeaways
                </label>
                <textarea
                  rows={3}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Key insight, time complexity, sets/reps, or next action..."
                  className="w-full rounded-xl border border-white/15 bg-[#0f172a] px-3.5 py-2 text-xs text-white placeholder:text-slate-500"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4">
              <span className="text-[11px] text-slate-400">
                {isLive
                  ? `Will log ~${focusedMinutes}m directly to ${activePillarMeta.label}`
                  : 'Preview mode: tracks session timer locally'}
              </span>
              <button
                type="button"
                disabled={saving}
                onClick={handleCompleteAndSave}
                className="inline-flex items-center gap-2 rounded-xl bg-[#34D399] px-4 py-2 text-xs font-bold text-[#081018] transition-opacity hover:opacity-90 disabled:opacity-60"
              >
                <CheckCircle2 className="h-4 w-4" />
                <span>{saving ? 'Saving...' : 'Complete & Save Session'}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
