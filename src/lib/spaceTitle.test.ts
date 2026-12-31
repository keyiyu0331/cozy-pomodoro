import { describe, expect, it, vi } from 'vitest';
import { DEFAULT_SETTINGS } from '../state/settingsStore';
import { spaceTitle } from './spaceTitle';
import { buildExport, parseImport } from './storage';

describe('personalized space title', () => {
  const keyi = { ...DEFAULT_SETTINGS, displayName: ' Keyi ' };
  const custom = { ...keyi, spacePreset: 'Custom', customSpaceName: 'Reading Room' };

  it('keeps the original title until a name is entered', () => {
    expect(spaceTitle(DEFAULT_SETTINGS)).toBe('Cozy Pomodoro');
    expect(spaceTitle({ ...custom, displayName: '   ' })).toBe('Cozy Pomodoro');
    expect(spaceTitle(keyi)).toBe("Keyi's Cozy Corner");
  });

  it('only uses the custom name when selected, falling back for blank input', () => {
    expect(spaceTitle(custom)).toBe("Keyi's Reading Room");
    expect(spaceTitle({ ...custom, spacePreset: 'Little World' })).toBe("Keyi's Little World");
    expect(spaceTitle({ ...custom, customSpaceName: '  ' })).toBe("Keyi's Cozy Corner");
    expect(spaceTitle({ ...custom, customSpaceName: ' 湖畔小屋 ' })).toBe('Keyi的湖畔小屋');
  });

  it('upgrades v1 settings without losing the timer or scene', async () => {
    const theme = { season: 'winter', weather: 'clear', timeOfDay: 'auto' };
    const oldSave = { version: 1, state: { focusMin: 45, theme } };
    const storage = { getItem: () => JSON.stringify(oldSave), setItem: vi.fn() };
    vi.stubGlobal('window', { localStorage: storage });
    vi.resetModules();
    try {
      const { useSettingsStore } = await import('../state/settingsStore');
      const saved = useSettingsStore.getState();
      expect(saved).toMatchObject({ focusMin: 45, theme, displayName: '', spacePreset: 'Cozy Corner' });
      saved.update({ displayName: 'Keyi' });
      expect(spaceTitle(useSettingsStore.getState())).toBe("Keyi's Cozy Corner");
      saved.resetToDefaults();
      expect(spaceTitle(useSettingsStore.getState())).toBe('Cozy Pomodoro');
    } finally {
      vi.unstubAllGlobals();
      vi.resetModules();
    }
  });

  it('restores titles from backups and accepts older backups without names', () => {
    const file = buildExport({ settings: custom, tags: [], sessions: [], reviews: [] }, 0);
    const restored = parseImport(JSON.stringify(file), DEFAULT_SETTINGS);
    expect(spaceTitle(restored.settings)).toBe("Keyi's Reading Room");
    const old = parseImport(JSON.stringify({ ...file, settings: { focusMin: 40 } }), DEFAULT_SETTINGS);
    expect(spaceTitle(old.settings)).toBe('Cozy Pomodoro');
    expect(old.settings.focusMin).toBe(40);
  });
});
