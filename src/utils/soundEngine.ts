import { RingtoneName } from '@/types/levelup';

let sharedAudioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext;
  if (!Ctx) return null;
  if (!sharedAudioCtx) {
    sharedAudioCtx = new Ctx();
  }
  if (sharedAudioCtx.state === 'suspended') {
    sharedAudioCtx.resume().catch(() => {});
  }
  return sharedAudioCtx;
}

function playNote(
  ctx: AudioContext,
  freq: number,
  startOffsetSec: number,
  durationSec: number,
  type: OscillatorType = 'sine',
  peakGain = 0.14
) {
  const now = ctx.currentTime + startOffsetSec;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(peakGain, now + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(now);
  osc.stop(now + durationSec + 0.02);
}

/**
 * Plays one of the 6 built-in LevelUp ringtones / notification sounds
 * using the browser Web Audio API without external audio dependencies.
 */
export function playTonePreview(
  tone: RingtoneName,
  withVibration = false
): boolean {
  if (withVibration && typeof navigator !== 'undefined' && 'vibrate' in navigator) {
    navigator.vibrate(tone === 'Motivational' ? [120, 60, 120] : [140]);
  }

  const ctx = getAudioContext();
  if (!ctx) return false;

  switch (tone) {
    case 'Gentle':
      playNote(ctx, 440, 0, 0.35, 'sine', 0.08);
      playNote(ctx, 554.37, 0.18, 0.45, 'sine', 0.08);
      break;
    case 'Chime':
      playNote(ctx, 587.33, 0, 0.3, 'triangle', 0.12);
      playNote(ctx, 880, 0.12, 0.4, 'triangle', 0.12);
      playNote(ctx, 1174.66, 0.24, 0.55, 'sine', 0.1);
      break;
    case 'Digital':
      playNote(ctx, 784, 0, 0.1, 'square', 0.05);
      playNote(ctx, 784, 0.14, 0.1, 'square', 0.05);
      playNote(ctx, 1046.5, 0.28, 0.18, 'square', 0.06);
      break;
    case 'Bell':
      playNote(ctx, 659.25, 0, 0.7, 'sine', 0.16);
      playNote(ctx, 1318.5, 0, 0.45, 'sine', 0.06);
      break;
    case 'Motivational':
      playNote(ctx, 523.25, 0, 0.18, 'triangle', 0.12);
      playNote(ctx, 659.25, 0.12, 0.18, 'triangle', 0.12);
      playNote(ctx, 783.99, 0.24, 0.22, 'triangle', 0.13);
      playNote(ctx, 1046.5, 0.38, 0.45, 'sine', 0.14);
      break;
    case 'Default':
    default:
      playNote(ctx, 523.25, 0, 0.22, 'sine', 0.12);
      playNote(ctx, 659.25, 0.14, 0.32, 'sine', 0.12);
      break;
  }

  return true;
}

export function isVibrationSupported(): boolean {
  return typeof navigator !== 'undefined' && 'vibrate' in navigator;
}
