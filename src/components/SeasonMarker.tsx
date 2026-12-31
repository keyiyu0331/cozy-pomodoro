import { useEffect, useState } from 'react';
import type { Season } from '../types';
import styles from './TimerPanel.module.css';

// Each row is 22 pixels. k = outline, s = detail, h = bevel, . = transparent.
// Compile each shade into one path once, keeping timer ticks cheap.
function marker(rows: string[]) {
  const path = (runs: RegExp) => rows.flatMap((row, y) =>
    Array.from(row.matchAll(runs), m => `M${m.index} ${y}h${m[0].length}v1H${m.index}z`),
  ).join('');
  return { outline: path(/k+/g), detail: path(/s+/g), bevel: path(/h+/g) };
}

const markers = {
  // Cherry blossom
  spring: marker([
    '......................',
    '........kkkhkkk.......',
    '.......kkhkkkhkk......',
    '.......k......hk......',
    '.......k......hk......',
    '...kkkkkh.....hkkkkk..',
    '..kk..hkk....hkk..hkk.',
    '.kk.....s.....s....hkk',
    '.khh.....s...s.....hhk',
    '..kk.....hsssh....hkk.',
    '..kk...ssk..hkss..hkk.',
    '.kk.....hkhhhk.....hkk',
    '.kh......hkkk.......hk',
    '.kkhhh...s...s...hhhkk',
    '..kkkk..s.....s.hkkkk.',
    '....kk.....s....hkk...',
    '...kk.....hk.....hkk..',
    '...k......hkh.....hk..',
    '...kh.h..hkkkh..h.hk..',
    '...kkhkhhkkhkkhhkhkk..',
    '....kkkkkk..hkkkkkk...',
    '.......kk....hkk......',
  ]),
  // Leaf
  summer: marker([
    '......................',
    '...................kkk',
    '...............kkkkkkk',
    '...........kkkkk...hkk',
    '.........kkk........hk',
    '.......kkk......hs..hk',
    '......kk....s..hks..hk',
    '.....kk.....s.hks...hk',
    '....kk......shkk...hkk',
    '....k...s...skksss.hk.',
    '...kk...ss.hkk....hkk.',
    '...k.....shkk.....hk..',
    '...k.....skk.....hkk..',
    '...k....hkkssss.hkk...',
    '...k...hkk.....hkk....',
    '...kh.hkk....hhkk.....',
    '...kkhkk...hhkkk......',
    '....kkkhhhhkkk........',
    '....kkkkkkkk..........',
    '...kk.................',
    '..kk..................',
    '.kk...................',
  ]),
  // Pumpkin
  autumn: marker([
    '......................',
    '......................',
    '............kkk.......',
    '...........k.hk.......',
    '..........k.hk........',
    '..........khk.........',
    '.....kkkkhkkkhkkkk....',
    '....k...hk..hkh..hk...',
    '...k...hk....hkh..hk..',
    '..k...hk......hkh..hk.',
    '..k..hk........hk..hk.',
    '.k...hk........hkh..hk',
    '.k..hk..........hk..hk',
    '.k..hk..........hk..hk',
    '.k..hk..........hk..hk',
    '.kh.hkh.........hk..hk',
    '..k..hk........hk..hk.',
    '..kh.hkh.......hk..hk.',
    '...khhhkh.....hk.hhk..',
    '....kkhhkhhhhhkhhkk...',
    '......kkhkkkkkhkk.....',
    '......................',
  ]),
  // Snowflake
  winter: marker([
    '...........kk.........',
    '...........kk.........',
    '........k..kk..k......',
    '........kk.kk.kk......',
    '.....kk..kkkkkk..kk...',
    '.....kk...kkkk...kk...',
    '..kk.kk....kk....kk.kk',
    '...kkkkk..kkkk..kkkkk.',
    '.....kkkkk....kkkkk...',
    '...kkk..kk....kk..kkk.',
    '...k....k......k....k.',
    '...k....k......k....k.',
    '...kkk..kk....kk..kkk.',
    '.....kkkkk....kkkkk...',
    '...kkkkk..kkkk..kkkkk.',
    '..kk.kk....kk....kk.kk',
    '.....kk...kkkk...kk...',
    '.....kk..kkkkkk..kk...',
    '........kk.kk.kk......',
    '........k..kk..k......',
    '...........kk.........',
    '...........kk.........',
  ]),
};

interface Palette {
  outline: string;
  detail?: string;
  bevel?: string;
}

const pending: Palette = { outline: '#ba8863', detail: '#cd9b71', bevel: '#f4d9b3' };
const completed: Record<Season, Palette> = {
  spring: { outline: '#e35d8b', detail: '#ef83a7', bevel: '#ffbbcc' },
  summer: { outline: '#569846', detail: '#7bb34e', bevel: '#b7db87' },
  autumn: { outline: '#ed751f', bevel: '#ffb55d' },
  winter: { outline: '#61b4e5' },
};

interface MarkerProps {
  season: Season;
  done: boolean;
  waiting?: boolean;
}

export function SeasonMarker({ season, done, waiting = false }: MarkerProps) {
  const { outline, detail, bevel } = markers[season];
  const colors = done && !waiting ? completed[season] : pending;

  // Only a finished focus opens reflection. Skips and season changes just repaint.
  const [armed, setArmed] = useState(false);
  useEffect(() => {
    if (waiting || !done) setArmed(waiting);
  }, [waiting, done]);

  return (
    <svg
      width="22" height="22" viewBox="0 0 22 22" aria-hidden="true" shapeRendering="crispEdges"
      className={armed && done && !waiting ? styles.markerPop : undefined}
      onAnimationEnd={() => setArmed(false)}
    >
      <path d={outline} fill={colors.outline} />
      {detail && <path d={detail} fill={colors.detail} />}
      {bevel && <path d={bevel} fill={colors.bevel} />}
    </svg>
  );
}
