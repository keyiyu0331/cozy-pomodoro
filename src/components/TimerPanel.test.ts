import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { SEASON_ORDER } from '../scene/themeConfig';
import type { Season } from '../types';
import { SeasonMarker } from './SeasonMarker';
import { TimerPanel } from './TimerPanel';

describe('seasonal focus markers', () => {
  it('uses a distinct outline for each season', () => {
    const outlines = SEASON_ORDER.map(season =>
      renderToStaticMarkup(createElement(SeasonMarker, { season, done: false })),
    );
    expect(new Set(outlines).size).toBe(4);
  });

  it.each([
    ['spring', ['#e35d8b', '#ef83a7', '#ffbbcc'], ['#ba8863', '#cd9b71', '#f4d9b3']],
    ['summer', ['#569846', '#7bb34e', '#b7db87'], ['#ba8863', '#cd9b71', '#f4d9b3']],
    ['autumn', ['#ed751f', '#ffb55d'], ['#ba8863', '#f4d9b3']],
    ['winter', ['#61b4e5'], ['#ba8863']],
  ] as const)('uses the seasonal %s colors only for completed markers', (season, complete, pending) => {
    const fills = (done: boolean) => {
      const svg = renderToStaticMarkup(createElement(SeasonMarker, { season, done }));
      return Array.from(svg.matchAll(/fill="([^"]+)"/g), match => match[1]);
    };
    expect(fills(true)).toEqual(complete);
    expect(fills(false)).toEqual(pending);
  });

  it.each(SEASON_ORDER)('keeps progress and cycle length in %s', (season: Season) => {
    const marker = (done: boolean) => renderToStaticMarkup(createElement(SeasonMarker, { season, done }));
    const panel = (holdCompletion: boolean) => renderToStaticMarkup(createElement(TimerPanel, {
      season, phaseLabel: 'Focus', status: 'idle', timeText: '25:00', rangeText: '8:42 PM → 9:07 PM',
      cycleDone: 2, cycleLength: 5, holdCompletion, onToggle() {}, onReset() {}, onSkip() {},
    }));
    expect(panel(true)).toContain(marker(true) + marker(false).repeat(4));
    expect(panel(false)).toContain(marker(true).repeat(2) + marker(false).repeat(3));
    expect(panel(false)).toContain('2 of 5 focus sessions until a long break');
  });
});
