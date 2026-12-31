// The settings form. Reads values straight from the settings store and writes
// each change back with update(); the store saves them to localStorage.

import { CHIMES, playChime } from '../audio/chime';
import { CLICK_SOUNDS, CLICK_SOUND_OFF, playClick } from '../audio/clickSound';
import { isDesktopApp } from '../desktop/desktop';
import { POP_UP_OPTIONS } from '../desktop/popUp';
import { requestNotificationPermission } from '../lib/notifications';
import { SPACE_PRESETS } from '../lib/spaceTitle';
import { useSettingsStore } from '../state/settingsStore';
import { DataSection } from './DataSection';
import { NumberField } from './NumberField';
import { SpacePreview } from './SpaceTitle';
import { TagEditor } from './TagEditor';
import styles from './SettingsView.module.css';

export function SettingsView() {
  const s = useSettingsStore();
  const blocked = 'Notification' in window && Notification.permission === 'denied';

  return (
    <section className={styles.panel} aria-label="Settings">
      <h2 className={styles.heading}>Personalization</h2>
      <SpacePreview />
      <div className={styles.names}>
        <label>
          Your name
          <input type="text" className={styles.select} value={s.displayName}
            placeholder="Enter your name" maxLength={32} autoComplete="nickname"
            onChange={e => s.update({ displayName: e.target.value })} />
        </label>
        <label>
          Space name
          <select className={styles.select} value={s.spacePreset}
            onChange={e => s.update({ spacePreset: e.target.value })}>
            {SPACE_PRESETS.map(name => <option key={name}>{name}</option>)}
            <option>Custom</option>
          </select>
        </label>
        {s.spacePreset === 'Custom' && (
          <label className={styles.customName}>
            Custom space name
            <input type="text" className={styles.select} value={s.customSpaceName}
              placeholder={SPACE_PRESETS[0]} maxLength={40}
              onChange={e => s.update({ customSpaceName: e.target.value })} />
          </label>
        )}
      </div>
      {(typeof s.displayName !== 'string' || !s.displayName.trim()) && (
        <p className={styles.nameHint}>Add your name to show your space in the title.</p>
      )}

      <h2 className={styles.heading}>Durations (minutes)</h2>
      <NumberField label="Focus" value={s.focusMin} min={0.1} max={180}
        onChange={(focusMin) => s.update({ focusMin })} />
      <NumberField label="Short break" value={s.shortBreakMin} min={0.1} max={180}
        onChange={(shortBreakMin) => s.update({ shortBreakMin })} />
      <NumberField label="Long break" value={s.longBreakMin} min={0.1} max={180}
        onChange={(longBreakMin) => s.update({ longBreakMin })} />
      <NumberField label="Long break every … sessions" value={s.longBreakEvery} min={1} max={12}
        onChange={(n) => s.update({ longBreakEvery: Math.round(n) })} />

      <h2 className={styles.heading}>Behaviour</h2>
      <label className={styles.row}>
        <span>Auto-start next phase</span>
        <input type="checkbox" checked={s.autoStart}
          onChange={(e) => s.update({ autoStart: e.target.checked })} />
      </label>
      <label className={styles.row}>
        <span>Notifications</span>
        <input type="checkbox" checked={s.notifications}
          onChange={(e) => {
            s.update({ notifications: e.target.checked });
            if (e.target.checked) requestNotificationPermission();
          }} />
      </label>
      {s.notifications && blocked && (
        <p className={styles.note}>
          Notifications are blocked for this site in your browser settings.
        </p>
      )}

      {isDesktopApp && (
        <label className={styles.row}>
          <span>Bring window to front</span>
          <select className={styles.select} value={s.popUpWindow}
            onChange={(e) => s.update({ popUpWindow: e.target.value as typeof s.popUpWindow })}>
            {POP_UP_OPTIONS.map((option) => (
              <option key={option.id} value={option.id}>{option.label}</option>
            ))}
          </select>
        </label>
      )}
      {isDesktopApp && (
        <label className={styles.row}>
          <span>Show timer in menu bar</span>
          <input type="checkbox" checked={s.menuBarTimer}
            onChange={(e) => s.update({ menuBarTimer: e.target.checked })} />
        </label>
      )}
      <label className={styles.row}>
        <span>End-of-day review prompt</span>
        <input type="checkbox" checked={s.reviewTime !== undefined}
          onChange={(e) => s.update({ reviewTime: e.target.checked ? '21:00' : undefined })} />
      </label>
      {s.reviewTime !== undefined && (
        <label className={styles.row}>
          <span>Ask at</span>
          <input type="time" className={styles.select} value={s.reviewTime}
            onChange={(e) => { if (e.target.value) s.update({ reviewTime: e.target.value }); }} />
        </label>
      )}
      <label className={styles.row}>
        <span>Reduced motion</span>
        <input type="checkbox" checked={s.reducedMotion}
          onChange={(e) => s.update({ reducedMotion: e.target.checked })} />
      </label>

      <h2 className={styles.heading}>Sounds</h2>
      <label className={styles.row}>
        <span>Chime</span>
        <select className={styles.select} value={s.chime}
          onChange={(e) => {
            s.update({ chime: e.target.value });
            playChime(e.target.value, s.chimeVolume);
          }}>
          {Object.entries(CHIMES).map(([id, chime]) => (
            <option key={id} value={id}>{chime.label}</option>
          ))}
        </select>
      </label>
      <label className={styles.row}>
        <span>Button sound</span>
        <select className={styles.select} value={s.clickSound}
          onChange={(e) => {
            s.update({ clickSound: e.target.value });
            playClick(e.target.value, s.chimeVolume);
          }}>
          {Object.entries(CLICK_SOUNDS).map(([id, sound]) => (
            <option key={id} value={id}>{sound.label}</option>
          ))}
          <option value={CLICK_SOUND_OFF}>Off</option>
        </select>
      </label>
      <label className={styles.row}>
        <span>Volume</span>
        <input type="range" min={0} max={1} step={0.05} value={s.chimeVolume}
          onChange={(e) => s.update({ chimeVolume: Number(e.target.value) })} />
      </label>

      <div className={styles.actions}>
        <button className={styles.button} onClick={() => playChime(s.chime, s.chimeVolume)}>
          Test chime
        </button>
        <button className={styles.button} onClick={s.resetToDefaults}>
          Restore defaults
        </button>
      </div>

      <h2 className={styles.heading}>Tags</h2>
      <TagEditor />

      <h2 className={styles.heading}>Data</h2>
      <DataSection />
    </section>
  );
}
