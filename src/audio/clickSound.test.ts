import { describe, expect, it } from 'vitest';
import { CLICK_SOUNDS, CLICK_SOUND_OFF, clickSoundToPlay } from './clickSound';

describe('clickSoundToPlay', () => {
  it('plays the chosen sound', () => {
    expect(clickSoundToPlay('tap', false)).toBe('tap');
    expect(clickSoundToPlay('key', false)).toBe('key');
  });

  it('is silent when off, muted, or the saved choice no longer exists', () => {
    expect(clickSoundToPlay(CLICK_SOUND_OFF, false)).toBeNull();
    expect(clickSoundToPlay('pop', true)).toBeNull();
    expect(clickSoundToPlay('something-old', false)).toBeNull();
  });
});

describe('CLICK_SOUNDS', () => {
  it('every sound has a label and at least one short, audible part', () => {
    for (const sound of Object.values(CLICK_SOUNDS)) {
      expect(sound.label).not.toBe('');
      const parts = [sound.tone, sound.noise].filter((part) => part !== undefined);
      expect(parts.length).toBeGreaterThan(0);
      for (const part of parts) {
        expect(part.seconds).toBeGreaterThan(0);
        expect(part.seconds).toBeLessThan(0.3);
        expect(part.level).toBeGreaterThan(0);
      }
    }
  });
});
