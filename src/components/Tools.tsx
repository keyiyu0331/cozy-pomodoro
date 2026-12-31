import { useEffect, useRef, useState } from 'react';
import { useSettingsStore } from '../state/settingsStore';
import { useUiStore } from '../state/uiStore';
import { HistoryView } from './HistoryView';
import { Mixer } from './Mixer';
import { PixelIcon } from './PixelIcon';
import { SettingsView } from './SettingsView';
import { SpaceTitle } from './SpaceTitle';
import { ThemePicker } from './ThemePicker';
import { TodayPanel } from './TodayPanel';
import styles from './Tools.module.css';

const panels = { scene: ThemePicker, sound: Mixer, today: TodayPanel, history: HistoryView, settings: SettingsView };
type Tool = keyof typeof panels;
const dock = ['scene', 'sound', 'today', 'history'] as const;

export function Tools() {
  const [active, setActive] = useState<Tool | null>(null);
  const [fullscreen, setFullscreen] = useState(!!document.fullscreenElement);
  const muted = useSettingsStore((s) => s.muted);
  const dialog = useUiStore((s) => s.dialog);
  const panel = useRef<HTMLDivElement>(null);
  const Panel = active && panels[active];

  useEffect(() => {
    const sync = () => setFullscreen(!!document.fullscreenElement);
    document.addEventListener('fullscreenchange', sync);
    return () => document.removeEventListener('fullscreenchange', sync);
  }, []);

  useEffect(() => {
    if (!active || dialog) return;
    const opener = document.activeElement;
    panel.current?.focus({ preventScroll: true });
    function dismiss(e: Event) {
      if (e.target instanceof Element && !e.target.closest('[data-tool], [data-panel]')) setActive(null);
    }
    function escape(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        setActive(null);
        if (opener instanceof HTMLElement) opener.focus();
      }
    }
    document.addEventListener('pointerdown', dismiss);
    document.addEventListener('focusin', dismiss);
    document.addEventListener('keydown', escape);
    return () => {
      document.removeEventListener('pointerdown', dismiss);
      document.removeEventListener('focusin', dismiss);
      document.removeEventListener('keydown', escape);
    };
  }, [active, dialog]);

  const toolProps = (name: Tool) => ({
    'data-tool': name,
    'aria-expanded': active === name,
    onClick: () => setActive(active === name ? null : name),
  });
  const volume = muted ? 'Unmute' : 'Mute';
  const screen = fullscreen ? 'Exit fullscreen' : 'Fullscreen';
  return (
    <>
      <header className={styles.header}>
        <h1><SpaceTitle /></h1>
        <div className={styles.utilities}>
          <button data-tool="mute" title={volume} aria-label={volume} onClick={() => useSettingsStore.getState().update({ muted: !muted })}>
            <PixelIcon name={muted ? 'muted' : 'speaker'} />
          </button>
          {document.fullscreenEnabled && (
            <button data-tool="fullscreen" title={screen} aria-label={screen} onClick={() => fullscreen ? document.exitFullscreen() : document.documentElement.requestFullscreen()}>
              <PixelIcon name={fullscreen ? 'shrink' : 'expand'} />
            </button>
          )}
          <button {...toolProps('settings')} title="Settings" aria-label="Settings">
            <PixelIcon name="settings" />
          </button>
        </div>
      </header>

      <nav className={styles.dock} aria-label="Tools">
        {dock.map((name) => (
          <button key={name} {...toolProps(name)}>
            <PixelIcon name={name} size={28} />
            {name[0].toUpperCase() + name.slice(1)}
          </button>
        ))}
      </nav>
      {Panel && (
        <div key={active} data-panel={active} ref={panel} tabIndex={-1} className={styles.popover}>
          <button aria-label="Close panel" className={styles.close} onClick={() => setActive(null)}>
            <PixelIcon name="close" size={18} />
          </button>
          <Panel />
        </div>
      )}
    </>
  );
}
