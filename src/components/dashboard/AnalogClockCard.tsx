import { useEffect, useState } from 'react';
import { Play, Sparkles } from 'lucide-react';
import { Card } from '@/components/ui/Card';

interface AnalogClockCardProps {
  onOpenFocusMode?: () => void;
}

export function AnalogClockCard({ onOpenFocusMode }: AnalogClockCardProps) {
  const [now, setNow] = useState<Date>(() => new Date());

  useEffect(() => {
    const id = window.setInterval(() => {
      setNow(new Date());
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  const seconds = now.getSeconds();
  const minutes = now.getMinutes();
  const hours = now.getHours() % 12;

  const secondDeg = seconds * 6;
  const minuteDeg = minutes * 6 + seconds * 0.1;
  const hourDeg = hours * 30 + minutes * 0.5;

  const formattedTime = now.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
  const formattedDate = now.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });

  const ticks = Array.from({ length: 12 }, (_, idx) => idx * 30);

  return (
    <Card className="animate-fade-up relative flex min-h-[290px] flex-col items-center justify-between overflow-hidden bg-gradient-to-br from-[#60A5FA]/[0.08] via-[var(--bg-card)] to-[#A78BFA]/[0.08] p-5 sm:p-6">
      {/* Header */}
      <div className="flex w-full items-center justify-between">
        <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold tracking-wider text-[var(--accent-blue)] uppercase">
          <Sparkles className="h-3 w-3" />
          <span>Live Clock</span>
        </span>
        <span className="rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)]/80 px-2 py-0.5 text-[10px] font-medium text-[var(--text-muted)]">
          {formattedDate}
        </span>
      </div>

      {/* Animated SVG Analog Clock */}
      <div className="relative my-2 flex items-center justify-center">
        <div
          aria-hidden="true"
          className="animate-pulse-glow pointer-events-none absolute -inset-2 rounded-full bg-gradient-to-tr from-[#34D399]/20 via-[#60A5FA]/20 to-[#A78BFA]/20 blur-md"
        />
        <svg
          viewBox="0 0 160 160"
          className="relative h-36 w-36 drop-shadow-[0_6px_18px_rgba(0,0,0,0.35)]"
          aria-label={`Analog clock showing ${formattedTime}`}
        >
          <defs>
            <linearGradient id="clockRimGrad" x1="0" y1="0" x2="160" y2="160" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#34D399" stopOpacity="0.65" />
              <stop offset="50%" stopColor="#60A5FA" stopOpacity="0.5" />
              <stop offset="100%" stopColor="#A78BFA" stopOpacity="0.65" />
            </linearGradient>
            <radialGradient id="clockFaceGrad" cx="50%" cy="45%" r="60%">
              <stop offset="0%" stopColor="#16213a" />
              <stop offset="100%" stopColor="#0b1120" />
            </radialGradient>
          </defs>

          {/* Outer gradient ring & dark dial */}
          <circle
            cx="80"
            cy="80"
            r="74"
            fill="url(#clockFaceGrad)"
            stroke="url(#clockRimGrad)"
            strokeWidth="2.5"
          />
          <circle
            cx="80"
            cy="80"
            r="67"
            fill="none"
            stroke="rgba(255,255,255,0.06)"
            strokeWidth="1"
          />

          {/* 12 Hour Markers */}
          {ticks.map((deg, idx) => {
            const isCardinal = idx % 3 === 0;
            return (
              <line
                key={deg}
                x1="80"
                y1={isCardinal ? 14 : 16}
                x2="80"
                y2={isCardinal ? 23 : 21}
                stroke={isCardinal ? '#34D399' : 'rgba(180,192,212,0.45)'}
                strokeWidth={isCardinal ? '2.4' : '1.4'}
                strokeLinecap="round"
                transform={`rotate(${deg} 80 80)`}
              />
            );
          })}

          {/* Hour Hand */}
          <line
            x1="80"
            y1="86"
            x2="80"
            y2="46"
            stroke="#F8FAFC"
            strokeWidth="3.6"
            strokeLinecap="round"
            transform={`rotate(${hourDeg} 80 80)`}
          />

          {/* Minute Hand */}
          <line
            x1="80"
            y1="88"
            x2="80"
            y2="31"
            stroke="#93C5FD"
            strokeWidth="2.4"
            strokeLinecap="round"
            transform={`rotate(${minuteDeg} 80 80)`}
          />

          {/* Second Hand */}
          <line
            x1="80"
            y1="93"
            x2="80"
            y2="24"
            stroke="#34D399"
            strokeWidth="1.5"
            strokeLinecap="round"
            transform={`rotate(${secondDeg} 80 80)`}
          />

          {/* Center Pivot */}
          <circle cx="80" cy="80" r="4.5" fill="#34D399" />
          <circle cx="80" cy="80" r="2" fill="#0B1120" />
        </svg>
      </div>

      {/* Digital Readout + Focus Mode Launcher */}
      <div className="flex w-full items-center justify-between gap-2 border-t border-[var(--border-subtle)] pt-3">
        <span className="font-mono text-sm font-semibold tracking-tight text-[var(--text-primary)]">
          {formattedTime}
        </span>
        {onOpenFocusMode && (
          <button
            type="button"
            onClick={onOpenFocusMode}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#34D399]/35 bg-[#34D399]/12 px-2.5 py-1 text-[11px] font-semibold text-[#34D399] transition-all hover:bg-[#34D399]/22"
          >
            <Play className="h-3 w-3 fill-current" />
            <span>Focus Mode</span>
          </button>
        )}
      </div>
    </Card>
  );
}
