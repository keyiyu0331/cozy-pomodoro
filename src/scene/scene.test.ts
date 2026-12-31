import { describe, expect, it, vi } from 'vitest';
import type { Ctx } from './draw';
import { GROUND_Y, HOUSE_DOOR_X, mix, rand, SCENE_W } from './draw';
import { drawScene } from './drawScene';
import { houseFrame, houseFraming, L, R } from './layers/house/layout';
import { chickenPose, drawChickens, flock } from './layers/chickens';
import { catPlacement, catPose } from './layers/critters';
import { drawBoughs } from './tree/boughs';
import { coverLayout } from './scale';
import { getSceneTheme, SEASON_ORDER, SEASONS, TIME_ORDER, WEATHER_ORDER, WEATHERS } from './themeConfig';
import * as sprites from './sprites';
import { PARTICLES } from './weather';
import { flashStrength, strikeTime, STRIKE_PERIOD } from './weather/lightning';

/** A stand-in canvas context that accepts any drawing call and counts fillRects. */
function fakeContext(): { ctx: Ctx; rects: () => number } {
  let count = 0;
  const target: Record<string, unknown> = {
    fillRect: (x: number, y: number, w: number, h: number) => {
      if (![x, y, w, h].every(Number.isFinite)) throw new Error(`bad fillRect ${x},${y},${w},${h}`);
      count++;
    },
  };
  const ctx = new Proxy(target, {
    get: (obj, key: string) => obj[key] ?? (() => {}),
    set: () => true,
  }) as unknown as Ctx;
  return { ctx, rects: () => count };
}

// The leafy trees are painted onto small hidden canvases, which only exist in
// a browser. Give the tests stand-ins for the two browser features they use.
vi.stubGlobal('document', { createElement: () => ({ width: 0, height: 0, getContext: () => fakeContext().ctx }) });
vi.stubGlobal('Image', class {});

describe('drawScene', () => {
  it('draws every season × weather × time of day without errors', () => {
    for (const season of SEASON_ORDER) {
      for (const weather of WEATHER_ORDER) {
        for (const timeOfDay of TIME_ORDER) {
          for (const t of [0, 12.34, 9999.5]) {
            const { ctx, rects } = fakeContext();
            expect(() => drawScene(ctx, { season, weather, timeOfDay }, t)).not.toThrow();
            expect(rects()).toBeGreaterThan(500);
          }
        }
      }
    }
  });

  it('draws fewer things with reduced motion (moving particles are skipped)', () => {
    const state = { season: 'autumn', weather: 'rain', timeOfDay: 'afternoon' } as const;
    const moving = fakeContext();
    const still = fakeContext();
    drawScene(moving.ctx, state, 5, true);
    drawScene(still.ctx, state, 0, false);
    expect(still.rects()).toBeLessThan(moving.rects());
  });
});

describe('weather config', () => {
  it('keeps the trees still in Clear and Rain, and rustling in Windy and Storm', () => {
    expect(WEATHERS.clear.treesRustle).toBe(false);
    expect(WEATHERS.rain.treesRustle).toBe(false);
    expect(WEATHERS.windy.treesRustle).toBe(true);
    expect(WEATHERS.storm.treesRustle).toBe(true);
  });

  it('every particle name used by a weather exists in the PARTICLES table', () => {
    for (const weather of WEATHER_ORDER) {
      for (const name of WEATHERS[weather].particles) {
        expect(PARTICLES[name], `${weather} → ${name}`).toBeDefined();
      }
    }
  });

  it('every season suggests at least two weathers', () => {
    for (const season of SEASON_ORDER) {
      expect(SEASONS[season].suggestedWeather.length).toBeGreaterThanOrEqual(2);
    }
  });
});

describe('lightning', () => {
  it('strikes once per period, inside that period', () => {
    for (let cycle = 0; cycle < 50; cycle++) {
      const at = strikeTime(cycle);
      expect(at).toBeGreaterThanOrEqual(cycle * STRIKE_PERIOD);
      expect(at).toBeLessThan((cycle + 1) * STRIKE_PERIOD - 1);
    }
  });

  it('leaves 30 to 60 seconds between strikes', () => {
    for (let cycle = 0; cycle < 200; cycle++) {
      const gap = strikeTime(cycle + 1) - strikeTime(cycle);
      expect(gap).toBeGreaterThanOrEqual(30);
      expect(gap).toBeLessThanOrEqual(60);
    }
  });

  it('flashes right at the strike and is dark just before and well after', () => {
    const at = strikeTime(3);
    expect(flashStrength(at + 0.01)).toBeGreaterThan(0);
    expect(flashStrength(at - 0.05)).toBe(0);
    expect(flashStrength(at + 1)).toBe(0);
  });
});

describe('sprites', () => {
  it('every sprite is a rectangle (all rows the same length)', () => {
    const all = [
      ...sprites.CAT_WALK,
      sprites.CAT_SIT,
      sprites.CAT_BLINK,
      ...flock.flatMap(({ art }) => [art.stand, art.blink, ...art.walk, art.lean, art.peck]),
      ...sprites.BIRD_FLAP,
    ];
    for (const sprite of all) {
      expect(new Set(sprite.map((row) => row.length)).size).toBe(1);
    }
  });

  it('drawSprite paints one pixel per letter and skips dots', () => {
    const { ctx, rects } = fakeContext();
    sprites.drawSprite(ctx, ['a.a', '.a.'], 0, 0, { a: '#000000' });
    expect(rects()).toBe(3);
  });
});

describe('themeConfig', () => {
  it('gives every season the same set of UI colours', () => {
    const keys = Object.keys(SEASONS.spring.ui).sort();
    for (const season of SEASON_ORDER) {
      expect(Object.keys(SEASONS[season].ui).sort()).toEqual(keys);
    }
  });
});

describe('coverLayout', () => {
  it('uses a whole-number scale that covers the window', () => {
    expect(coverLayout(1280, 720)).toEqual({ scale: 4, width: 1280, height: 720, left: 0, top: 0 });
    for (const [w, h] of [[1440, 900], [390, 844], [1000, 300], [200, 100]]) {
      const layout = coverLayout(w, h);
      expect(Number.isInteger(layout.scale)).toBe(true);
      expect(layout.width).toBeGreaterThanOrEqual(w);
      expect(layout.height).toBeGreaterThanOrEqual(h);
    }
  });

  it('centres the overflow', () => {
    // 1440×900 needs 5× (1600×900): 160px too wide, split evenly.
    expect(coverLayout(1440, 900)).toMatchObject({ scale: 5, left: -80, top: 0 });
  });

  it('never goes below 1×', () => {
    expect(coverLayout(0, 0).scale).toBe(1);
  });
});

describe('draw helpers', () => {
  it('mix blends hex colours', () => {
    expect(mix('#000000', '#ffffff', 0)).toBe('rgb(0, 0, 0)');
    expect(mix('#000000', '#ffffff', 1)).toBe('rgb(255, 255, 255)');
    expect(mix('#ff0000', '#0000ff', 0.5)).toBe('rgb(128, 0, 128)');
  });

  it('rand is repeatable and within 0..1', () => {
    expect(rand(42)).toBe(rand(42));
    for (let i = 0; i < 100; i++) {
      expect(rand(i)).toBeGreaterThanOrEqual(0);
      expect(rand(i)).toBeLessThan(1);
    }
  });
});

describe('bench cat', () => {
  it('has rectangular sprites and keeps still with reduced motion', async () => {
    const { BENCH_CAT_SPRITES, BENCH_CAT_ROUTINE_SECONDS, benchCatSprite } = await import('./layers/house/benchCat');
    for (const sprite of BENCH_CAT_SPRITES) {
      expect(new Set(sprite.map((row) => row.length)).size).toBe(1);
    }
    expect(benchCatSprite(3, false)).toBe(benchCatSprite(30, false));
    // Include both tail positions, blinks and the two breathing frames.
    const poses = new Set<unknown>();
    for (let tick = 0; tick < BENCH_CAT_ROUTINE_SECONDS * 10; tick++) {
      poses.add(benchCatSprite(tick / 10, true));
    }
    expect(poses).toEqual(new Set(BENCH_CAT_SPRITES));
  });
});

describe('lakeside sprites', () => {
  const state = { season: 'spring', weather: 'windy', timeOfDay: 'morning' } as const;

  it('plays four walking frames, sits at either end, and mirrors the return trip', () => {
    const frames = Array.from({ length: 4 }, (_, i) => catPose(i / 6, true).sprite);
    expect(new Set(frames).size).toBe(4);
    expect(catPose(10, true)).toMatchObject({ position: 1, sprite: sprites.CAT_SIT });
    expect(catPose(11, true).sprite).toBe(sprites.CAT_BLINK);
    expect(catPose(14, true).returning).toBe(true);
    expect(catPose(23, true)).toMatchObject({ position: 0, sprite: sprites.CAT_SIT });
    expect(catPose(24, true).sprite).toBe(sprites.CAT_BLINK);
    expect(catPose(1, false)).toEqual(catPose(14, false));
  });

  it.each([[1280, 720], [1366, 768], [1178, 932], [390, 844]])(
    'keeps the walking cat in frame at %i × %i',
    (width, height) => {
      const columns = width / coverLayout(width, height).scale;
      const frame = houseFraming(columns);
      const halfWidth = sprites.CAT_WALK[0][0].length / 2;
      expect(catPlacement(0, frame).cx - halfWidth).toBeGreaterThanOrEqual((SCENE_W - columns) / 2);
      expect(catPlacement(1, frame).cx + halfWidth).toBeLessThanOrEqual((SCENE_W + columns) / 2);
    },
  );

  it('walks, dips twice at a standstill and turns back, with distinct timing for each chicken', () => {
    for (const bird of flock) {
      const { art } = bird;
      const route = Array.from({ length: 12 * 15 }, (_, i) => chickenPose(bird, i / 15, true));
      expect(new Set(route.map(pose => pose.sprite))).toEqual(new Set([
        ...art.walk, art.stand, art.lean, art.peck, art.blink,
      ]));
      expect(new Set(route.map(pose => pose.faceLeft)).size).toBe(2);
      const dips = route.filter((pose, i) => pose.sprite === art.peck && route[i - 1]?.sprite === art.lean);
      expect(dips.length).toBeGreaterThanOrEqual(4);
      expect(dips[0].x).toBe(dips[1].x);
      expect(dips[0].faceLeft).toBe(dips[1].faceLeft);
      expect(chickenPose(bird, 0, false)).toEqual(chickenPose(bird, 9, false));
    }
    expect(chickenPose(flock[0], 0, true).sprite).toBe(flock[0].art.walk[0]);
    expect(chickenPose(flock[1], 0, true).sprite).toBe(flock[1].art.lean);
  });

  it('keeps chickens indoors after dark and during bad weather', () => {
    const { ctx, rects } = fakeContext();
    drawChickens(ctx, getSceneTheme({ ...state, timeOfDay: 'night' }, true), 1);
    drawChickens(ctx, getSceneTheme({ ...state, weather: 'rain' }, true), 1);
    expect(rects()).toBe(0);
    drawChickens(ctx, getSceneTheme(state, false), 1);
    expect(rects()).toBeGreaterThan(0);
  });

  it('leaves space between the two chickens even at their closest approach', () => {
    const routes = flock.map(bird => Array.from({ length: 180 }, (_, i) => chickenPose(bird, i / 15, true)));
    const rightEdge = Math.max(...routes[0].map(({ x, sprite }) => x + sprite[0].length / 2));
    const leftEdge = Math.min(...routes[1].map(({ x, sprite }) => x - sprite[0].length / 2));
    expect(rightEdge).toBeLessThan(leftEdge);
  });

  it('keeps the trunk anchored while the leaf clusters move, and freezes both with reduced motion', () => {
    function offsets(t: number, animate: boolean) {
      const { ctx } = fakeContext();
      const positions: number[][] = [];
      drawBoughs({ ...ctx, drawImage: (_sprite: unknown, x: number, y: number) => positions.push([x, y]) } as Ctx,
        getSceneTheme(state, animate), t);
      return positions;
    }
    const a = offsets(0, true);
    const b = offsets(1, true);
    expect(a[0]).toEqual(b[0]);
    expect(a.slice(1)).not.toEqual(b.slice(1));
    expect(offsets(0, false)).toEqual(offsets(1, false));
  });

  it('draws a compact scene in every season, including the lights after dark', () => {
    for (const season of SEASON_ORDER) {
      const { ctx, rects } = fakeContext();
      drawScene(ctx, { ...state, season, compact: true, timeOfDay: 'night' }, 3);
      expect(rects()).toBeGreaterThan(500);
    }
  });
});

describe('tea house framing', () => {
  it.each([[1280, 720], [1366, 768], [1178, 932], [390, 844]])(
    'keeps the facade visible and aligns the steps with the path at %i × %i',
    (width, height) => {
      const layout = coverLayout(width, height);
      const columns = width / layout.scale;
      const { x, y, scale, doorX } = houseFrame(houseFraming(columns));
      const cropLeft = (SCENE_W - columns) / 2;
      expect(x + L * scale).toBeGreaterThanOrEqual(cropLeft);
      expect(x + R * scale).toBeLessThanOrEqual(cropLeft + columns);
      expect(Math.abs(doorX - (x + HOUSE_DOOR_X * scale))).toBeLessThanOrEqual(0.5);
      expect(y + GROUND_Y * scale).toBeCloseTo(GROUND_Y);
    },
  );

  it('uses the same placement for the building, garden and illuminated windows', () => {
    const { ctx } = fakeContext();
    const translates: number[][] = [];
    const scales: number[][] = [];
    const record = {
      translate: (x: number, y: number) => translates.push([x, y]),
      scale: (x: number, y: number) => scales.push([x, y]),
    };
    const trace = new Proxy(ctx, {
      get: (target, key) => Reflect.get(record, key) ?? Reflect.get(target, key),
    });
    const frame = houseFraming(196);
    const { x, y, scale } = houseFrame(frame);
    drawScene(trace, { ...frame, season: 'winter', timeOfDay: 'night', weather: 'snow' }, 1);
    expect(translates).toEqual(Array(3).fill([x, y]));
    expect(scales).toEqual(Array(3).fill([scale, scale]));
  });
});
