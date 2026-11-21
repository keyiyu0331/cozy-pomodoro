// The small sound a button makes when pressed. Like the chime, it is made in
// code with the browser's Web Audio API, so there is no sound file.
//
// A sound is built from up to two parts:
//   tone:  a note that slides from one pitch to another and fades out
//   noise: a short hiss passed through a filter (the "tick" of a key)

import { audioContext } from './chime';

interface TonePart {
  wave: OscillatorType; // 'sine' is round, 'triangle' a little woodier
  fromHz: number;
  toHz: number;
  seconds: number;
  level: number; // 0..1
}

interface NoisePart {
  /** The filter keeps the hiss around this pitch: higher sounds sharper. */
  filterHz: number;
  seconds: number;
  level: number; // 0..1
}

export interface ClickSoundDef {
  label: string;
  tone?: TonePart;
  noise?: NoisePart;
}

// Data, not logic: add a button sound by adding an entry here.
export const CLICK_SOUNDS: Record<string, ClickSoundDef> = {
  tap: {
    label: 'Wooden tap',
    tone: { wave: 'triangle', fromHz: 420, toHz: 180, seconds: 0.06, level: 0.5 },
  },
  pop: {
    label: 'Soft pop',
    tone: { wave: 'sine', fromHz: 880, toHz: 300, seconds: 0.08, level: 0.45 },
  },
  key: {
    label: 'Keyboard click',
    tone: { wave: 'sine', fromHz: 190, toHz: 110, seconds: 0.05, level: 0.3 },
    noise: { filterHz: 3200, seconds: 0.025, level: 0.5 },
  },
};

/** The value of the setting that means "no button sound". */
export const CLICK_SOUND_OFF = 'off';

/**
 * Pure rule: which sound a button press should make, or null for silence.
 * `setting` is the saved choice; `muted` is the mixer's Mute button.
 */
export function clickSoundToPlay(setting: string, muted: boolean): string | null {
  if (muted || !(setting in CLICK_SOUNDS)) return null;
  return setting;
}

/** Fade in almost instantly, then out, so the speaker never pops. */
function envelope(ctx: AudioContext, peak: number, seconds: number): GainNode {
  const gain = ctx.createGain();
  const now = ctx.currentTime;
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(Math.max(0.0002, peak), now + 0.003);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + seconds);
  gain.connect(ctx.destination);
  return gain;
}

/** Play a button sound. `volume` is 0..1. */
export function playClick(name: string, volume: number): void {
  const ctx = audioContext();
  const sound = CLICK_SOUNDS[name];
  if (!ctx || !sound || volume <= 0) return;
  const now = ctx.currentTime;

  if (sound.tone) {
    const { wave, fromHz, toHz, seconds, level } = sound.tone;
    const osc = ctx.createOscillator();
    osc.type = wave;
    osc.frequency.setValueAtTime(fromHz, now);
    osc.frequency.exponentialRampToValueAtTime(toHz, now + seconds);
    osc.connect(envelope(ctx, level * volume, seconds));
    osc.start(now);
    osc.stop(now + seconds + 0.02);
  }

  if (sound.noise) {
    const { filterHz, seconds, level } = sound.noise;
    // A tiny stretch of random numbers is what hiss is.
    const length = Math.ceil(ctx.sampleRate * (seconds + 0.02));
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const samples = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) samples[i] = Math.random() * 2 - 1;
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = filterHz;
    source.connect(filter).connect(envelope(ctx, level * volume, seconds));
    source.start(now);
  }
}
