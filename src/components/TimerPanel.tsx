// The wooden sign with the clock and the Start / Reset / Skip buttons.
// A "dumb" component: it only shows the values it is given and reports
// clicks back through the on... callbacks. It knows nothing about stores.

import type { TimerStatus } from '../timer/timerEngine';
import type { Season } from '../types';
import { ClockDigits } from './ClockDigits';
import { PixelIcon } from './PixelIcon';
import { SeasonMarker } from './SeasonMarker';
import styles from './TimerPanel.module.css';

interface Props {
  season: Season;
  phaseLabel: string;
  status: TimerStatus;
  timeText: string; // already formatted, e.g. "24:59"
  rangeText: string; // clock times from → to, e.g. "11:45 AM → 12:10 PM"
  cycleDone: number; // focus sessions finished in this cycle
  cycleLength: number; // sessions per cycle (long break after the last)
  holdCompletion?: boolean; // wait for the reflection dialog to uncover the timer
  onToggle: () => void;
  onReset: () => void;
  onSkip: () => void;
}

const TOGGLE_LABEL: Record<TimerStatus, string> = {
  idle: 'Start',
  running: 'Pause',
  paused: 'Resume',
};

export function TimerPanel(props: Props) {
  const dots = Array.from({ length: props.cycleLength }, (_, i) => i < props.cycleDone);

  return (
    <section className={styles.sign} aria-label="Timer">
      <div className={styles.phase}>
        <Sprig />{props.phaseLabel}<Sprig />
      </div>
      <div className={styles.time}>
        <ClockDigits time={props.timeText} />
      </div>
      <div className={styles.range} aria-label={`Runs from ${props.rangeText.replace('→', 'to')}`}>
        {props.rangeText}
      </div>
      <div
        className={styles.dots}
        role="img"
        aria-label={`${props.cycleDone} of ${props.cycleLength} focus sessions until a long break`}
        title={`${props.cycleDone} / ${props.cycleLength} focus sessions until a long break`}
      >
        {dots.map((done, i) => (
          <SeasonMarker
            key={i}
            season={props.season}
            done={done}
            waiting={props.holdCompletion && i === props.cycleDone - 1}
          />
        ))}
      </div>
      <div className={styles.controls}>
        <button onClick={props.onReset} title="Reset (R)" aria-label="Reset" aria-keyshortcuts="R">
          <PixelIcon name="reset" />
        </button>
        <button className={styles.primary} onClick={props.onToggle} title="Start / pause (Space)" aria-keyshortcuts="Space">
          <PixelIcon name={props.status === 'running' ? 'pause' : 'play'} size={20} />
          {TOGGLE_LABEL[props.status]}
        </button>
        <button onClick={props.onSkip} title="Skip (S)" aria-label="Skip" aria-keyshortcuts="S">
          <PixelIcon name="skip" />
        </button>
      </div>
    </section>
  );
}

function Sprig() {
  return (
    <svg viewBox="0 0 23 11" width="46" height="22" aria-hidden="true" shapeRendering="crispEdges">
      <path fill="#70864b" d="M8 3h3v1h2v2h2v1h3V5h1V3h3v3h-1v1h-2v1h-4v1h-3v1H7V8h2V7h3V6h-2V5H8z" />
      <path fill="#a6b85a" d="M8 2h3v1h2v2h-3V4H8zm11 1h2v2h-2zM8 8h4v1H8z" />
      <path fill="#e7a041" d="M2 3h1v2h2v1H3v2H2V6H0V5h2z" />
    </svg>
  );
}
