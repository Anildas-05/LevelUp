import { Flame, Sparkles, Zap } from 'lucide-react';
import { LEVELUP_BRAND } from '@/components/brand/LevelUpLogo';

interface DashboardHeroBannerProps {
  userName: string;
  streakDays: number;
  completionPercent: number;
  dsaSolvedToday: number;
  isLive: boolean;
  viewMode: 'sample' | 'empty' | 'loading';
  onChangeViewMode: (mode: 'sample' | 'empty' | 'loading') => void;
}

function computeHunterRank(streakDays: number, completionPercent: number) {
  const score = streakDays * 12 + completionPercent;
  if (score >= 160) return { rank: 'S-RANK', title: 'Apex Operator', level: 12 + Math.floor(streakDays / 3), xpPct: 88 };
  if (score >= 100) return { rank: 'A-RANK', title: 'Shadow Striker', level: 8 + Math.floor(streakDays / 2), xpPct: 72 };
  if (score >= 45) return { rank: 'B-RANK', title: 'Rising Tactician', level: 4 + Math.floor(streakDays / 2), xpPct: 54 };
  return { rank: 'E-RANK', title: 'Awakening Initiate', level: Math.max(1, streakDays + 1), xpPct: Math.max(22, completionPercent) };
}

export function DashboardHeroBanner({
  userName,
  streakDays,
  completionPercent,
  dsaSolvedToday,
  isLive,
  viewMode,
  onChangeViewMode,
}: DashboardHeroBannerProps) {
  const isEmpty = viewMode === 'empty';
  const effectiveStreak = isEmpty ? 0 : streakDays;
  const effectiveCompletion = isEmpty ? 0 : completionPercent;
  const { rank, title, level, xpPct } = computeHunterRank(effectiveStreak, effectiveCompletion);

  return (
    <section
      aria-label="Hero Overview"
      className="animate-fade-up relative overflow-hidden rounded-3xl border border-[var(--border-subtle)] bg-[#0b1222] shadow-xl"
    >
      {/* Background Anime Artwork */}
      <div className="pointer-events-none absolute inset-0">
        <img
          src="/images/hero-anime.jpg"
          alt=""
          className="h-full w-full object-cover object-right opacity-55 transition-transform duration-700 sm:opacity-70"
        />
        {/* Layered atmospheric gradient so text stays sharp on left while artwork shines on right */}
        <div className="absolute inset-0 bg-gradient-to-r from-[#090e1a] via-[#0b1326]/92 to-[#0b1326]/35" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#090e1a]/90 via-transparent to-[#090e1a]/40" />
      </div>

      {/* Decorative floating glow orbs */}
      <div
        aria-hidden="true"
        className="animate-pulse-glow pointer-events-none absolute -top-12 left-10 h-44 w-44 rounded-full bg-[#34D399]/18 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="animate-pulse-glow pointer-events-none absolute right-24 -bottom-10 h-48 w-48 rounded-full bg-[#60A5FA]/18 blur-3xl"
      />

      <div className="relative z-10 flex flex-col justify-between gap-6 p-6 sm:p-8 lg:flex-row lg:items-center">
        {/* Left: Rank Crest + Greeting + XP Bar */}
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
          <div className="animate-float-slow relative shrink-0 self-start sm:self-center">
            <div className="animate-pulse-glow absolute -inset-1.5 rounded-2xl bg-gradient-to-tr from-[#34D399]/50 via-[#60A5FA]/40 to-[#A78BFA]/50 blur-md" />
            <img
              src="/images/anime-emblem.jpg"
              alt="LevelUp Bro Rank Crest"
              className="relative h-16 w-16 rounded-2xl border border-[#34D399]/40 object-cover shadow-lg sm:h-20 sm:w-20"
            />
            <span className="absolute -right-2 -bottom-2 rounded-lg border border-[#34D399]/45 bg-[#0b1222]/95 px-2 py-0.5 text-[10px] font-bold tracking-wider text-[#34D399] shadow">
              LV.{level}
            </span>
          </div>

          <div className="max-w-xl space-y-2.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#34D399]/35 bg-[#34D399]/15 px-2.5 py-0.5 text-[11px] font-semibold tracking-wider text-[#34D399] uppercase">
                <Sparkles className="h-3 w-3" />
                {rank} · {title}
              </span>
              <span className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-white/5 px-2.5 py-0.5 text-[11px] font-medium text-slate-300">
                <Flame className="h-3 w-3 text-[#FBBF24]" />
                {effectiveStreak}d streak
              </span>
              {!isEmpty && dsaSolvedToday > 0 && (
                <span className="inline-flex items-center gap-1 rounded-full border border-[#60A5FA]/30 bg-[#60A5FA]/15 px-2.5 py-0.5 text-[11px] font-medium text-[#93C5FD]">
                  <Zap className="h-3 w-3" />
                  {dsaSolvedToday} solved today
                </span>
              )}
            </div>

            <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
              Welcome back, {userName}.
            </h1>
            <p className="text-xs leading-relaxed text-slate-300 sm:text-sm">
              {LEVELUP_BRAND.name} · {LEVELUP_BRAND.tagline} Stay locked in across DSA, Fitness, Builds, and Skill Mastery.
            </p>

            {/* Animated XP Progress Strip */}
            <div className="pt-1">
              <div className="mb-1.5 flex items-center justify-between text-[11px]">
                <span className="font-medium text-slate-300">Daily Momentum XP</span>
                <span className="font-semibold text-[#34D399]">{xpPct}% to next rank</span>
              </div>
              <div className="h-2 w-full max-w-md overflow-hidden rounded-full bg-white/10 p-0.5">
                <div
                  className="animate-gradient-sweep h-full rounded-full bg-gradient-to-r from-[#60A5FA] via-[#34D399] to-[#A78BFA] transition-all duration-700"
                  style={{ width: `${xpPct}%` }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Right: Mode Controls */}
        <div className="flex flex-col items-start gap-2 lg:items-end">
          <div
            className="inline-flex items-center rounded-xl border border-white/15 bg-[#090e1a]/75 p-1 text-[11px] backdrop-blur-md"
            role="group"
            aria-label="Dashboard preview mode"
          >
            {(
              [
                { id: 'sample', label: isLive ? 'Live Workspace' : 'Sample Data' },
                { id: 'empty', label: 'Empty State' },
                { id: 'loading', label: 'Skeleton' },
              ] as const
            ).map((mode) => (
              <button
                key={mode.id}
                type="button"
                onClick={() => onChangeViewMode(mode.id)}
                className={`rounded-lg px-3 py-1.5 font-medium transition-all ${
                  viewMode === mode.id
                    ? 'bg-gradient-to-r from-[#34D399] to-[#60A5FA] text-[#081018] shadow-sm'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                {mode.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
