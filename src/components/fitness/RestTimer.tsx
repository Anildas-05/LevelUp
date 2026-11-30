import { useEffect, useState } from 'react';
import { Pause, Play, RotateCcw, Timer } from 'lucide-react';
import { Card } from '@/components/ui/Card';

interface RestTimerProps {
  initialSeconds?: number;
  resetSignal?: number;
}

const PRESETS = [30, 60, 90, 120, 180];

function formatTimer(totalSec: number): string {
  const m = Math.floor(totalSec / 60);
  const s = totalSec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function RestTimer({
  initialSeconds = 90,
  resetSignal = 0,
}: RestTimerProps) {
  const [configuredSeconds, setConfiguredSeconds] = useState(
    Math.max(10, initialSeconds || 90)
  );
  const [remaining, setRemaining] = useState(Math.max(10, initialSeconds || 90));
  const [running, setRunning] = useState(false);

  useEffect(() => {
    const safe = Math.max(10, initialSeconds || 90);
    setConfiguredSeconds(safe);
    setRemaining(safe);
    setRunning(false);
  }, [initialSeconds, resetSignal]);

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      setRemaining((prev) => {
        if (prev <= 1) {
          setRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [running]);

  const progress =
    configuredSeconds > 0
      ? Math.max(0, Math.min(1, remaining / configuredSeconds))
      : 0;
  const size = 128;
  const stroke = 8;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference * (1 - progress);
  const finished = remaining === 0;

  const applyDuration = (sec: number) => {
    const clamped = Math.max(5, Math.min(600, Math.round(sec)));
    setConfiguredSeconds(clamped);
    setRemaining(clamped);
    setRunning(false);
  };

  return (
    <Card className="flex flex-col items-center p-4 sm:p-5">
      <div className="flex w-full items-center justify-between">
        <div className="flex items-center gap-1.5 text-xs font-semibold text-[var(--text-primary)]">
          <Timer className="h-4 w-4 text-[#FB7185]" />
          <span>Rest Timer</span>
        </div>
        <span className="text-[11px] text-[var(--text-muted)]">
          {finished ? 'Rest complete' : running ? 'Counting down' : 'Ready'}
        </span>
      </div>

      {/* Circular Visual Timer */}
      <div className="relative my-4 flex items-center justify-center">
        <svg width={size} height={size} className="-rotate-90">
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="var(--bg-elevated)"
            strokeWidth={stroke}
          />
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke={finished ? '#34D399' : '#FB7185'}
            strokeWidth={stroke}
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            strokeLinecap="round"
            className="transition-all duration-300"
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span
            className={`font-mono text-2xl font-semibold tracking-tight ${
              finished ? 'text-[#34D399]' : 'text-[var(--text-primary)]'
            }`}
          >
            {formatTimer(remaining)}
          </span>
          <span className="text-[10px] text-[var(--text-muted)]">
            of {formatTimer(configuredSeconds)}
          </span>
        </div>
      </div>

      {/* Controls: Start / Pause / Reset */}
      <div className="flex w-full items-center justify-center gap-2">
        <button
          type="button"
          onClick={() => {
            if (remaining === 0) setRemaining(configuredSeconds);
            setRunning((prev) => !prev);
          }}
          className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-[#FB7185] px-3 py-2 text-xs font-semibold text-[#0B0D10] transition-opacity hover:opacity-90"
        >
          {running ? (
            <>
              <Pause className="h-3.5 w-3.5" />
              <span>Pause</span>
            </>
          ) : (
            <>
              <Play className="h-3.5 w-3.5" />
              <span>{remaining === 0 ? 'Restart' : 'Start'}</span>
            </>
          )}
        </button>

        <button
          type="button"
          onClick={() => {
            setRunning(false);
            setRemaining(configuredSeconds);
          }}
          className="inline-flex items-center justify-center gap-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-xs font-medium text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
          title="Reset timer"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span>Reset</span>
        </button>
      </div>

      {/* Presets + Custom input */}
      <div className="mt-3 flex w-full flex-wrap items-center justify-between gap-1.5">
        <div className="flex flex-wrap gap-1">
          {PRESETS.map((sec) => (
            <button
              key={sec}
              type="button"
              onClick={() => applyDuration(sec)}
              className={`rounded-md border px-2 py-1 text-[10px] font-medium transition-colors ${
                configuredSeconds === sec
                  ? 'border-[#FB7185]/50 bg-[#FB7185]/15 text-[#FB7185]'
                  : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-muted)] hover:text-[var(--text-primary)]'
              }`}
            >
              {sec}s
            </button>
          ))}
        </div>

        <input
          type="number"
          min={5}
          max={600}
          aria-label="Custom rest duration in seconds"
          value={configuredSeconds}
          onChange={(e) => applyDuration(Number(e.target.value) || 30)}
          className="w-16 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 py-1 text-center text-[11px] text-[var(--text-primary)] focus:outline-none"
        />
      </div>
    </Card>
  );
}
