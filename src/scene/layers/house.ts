// Lakeside tea house. Cache the painted surfaces and animate the smoke,
// hanging lantern and resident cat separately.
import { disc, rand, rect, spriteCache, type Layer } from '../draw';
import { drawBenchCat } from './house/benchCat';
import { drawGarden, drawStoneLantern } from './house/garden';
import { BASE, COLORS as C, DOOR, LANTERN, PIPE, ROUND_WINDOW, STONE_LANTERN, UPPER_WINDOWS } from './house/layout';
import { drawChimney, drawRoof } from './house/roof';
import { drawVine } from './house/vine';
import { drawGlass, drawLantern, drawNoren, drawWalls } from './house/walls';

const building = spriteCache(120, BASE);
const garden = spriteCache(120, BASE + 6);
const light = spriteCache(120, BASE + 12);

function sway(t: number, wind: number) {
  return Math.round(Math.sin(t * 2.3) * wind);
}

export const drawHouse: Layer = (ctx, { season, state, animated, wind }, t) => {
  for (let i = 0; i < 7; i++) {
    const life = (t * 0.16 + i / 7) % 1;
    const drift = life * (6 + wind.strength * 20) * wind.direction;
    const x = PIPE.x + Math.sin(life * 8 - t * 0.8) * 2 + drift;
    const y = PIPE.top - 3 - life * 24;
    ctx.globalAlpha = (1 - life) * 0.54;
    disc(ctx, x, y, 1 + life * 3, '#fff6e4');
    disc(ctx, x - 2, y - 1, 1 + life * 2, '#fff6e4');
  }
  ctx.globalAlpha = 1;
  building(ctx, state.season, 0, 0, (c) => {
    drawChimney(c, season.snow);
    drawWalls(c);
    drawRoof(c, season.snow);
    drawGlass(c, false);
    drawNoren(c);
    drawVine(c, state.season);
  });
  drawLantern(ctx, false, sway(t, wind.strength));
  drawBenchCat(ctx, t, animated);
};

export const drawHouseGarden: Layer = (ctx, { season, state }) => {
  garden(ctx, state.season, 0, 0, (c) => drawGarden(c, state.season, season.snow));
};

export const drawLights: Layer = (ctx, { sky, season, animated, wind, state }, t) => {
  if (sky.windowsLit) {
    light(ctx, state.season, 0, 0, (c) => {
      drawGlass(c, true);
      // Preserve the silhouettes of the leaves in front of the warm panes.
      c.globalCompositeOperation = 'destination-out';
      drawVine(c, state.season);
      drawGarden(c, state.season, season.snow);
      c.globalCompositeOperation = 'source-over';
      drawStoneLantern(c, true, season.snow);
      c.globalAlpha = 0.08;
      for (const r of [6, 9, 13]) {
        disc(c, LANTERN.x, LANTERN.y + 6, r, C.glow);
        disc(c, ROUND_WINDOW.x, ROUND_WINDOW.y, r, C.glow);
        disc(c, STONE_LANTERN.x, STONE_LANTERN.y - 11, r / 2, C.glow);
      }
      // Catch the edge of the flower boxes and the timber below the glass.
      c.globalAlpha = 0.18;
      for (const w of UPPER_WINDOWS) {
        rect(c, w.x, w.y + w.h - 2, w.w, 3, C.glow);
        rect(c, w.x, w.y + w.h + 1, w.w, 1, '#ffb149');
      }
      for (let i = 0; i < 13; i++) {
        c.globalAlpha = (13 - i) * 0.026;
        rect(c, DOOR.x - i / 3, BASE - 3 + i, DOOR.w + i * 0.55, 1, C.glow);
      }
    });
    drawLantern(ctx, true, sway(t, wind.strength));
    drawBenchCat(ctx, t, animated);
  }
};

export const drawFireflies: Layer = (ctx, { season, sky }, t) => {
  if (season.fireflies && sky.starAmount === 1) {
    for (let i = 0; i < 12; i++) {
      const blinkOn = Math.sin(t * 2 + i * 1.7) > -0.2;
      if (!blinkOn) continue;
      const x = 16 + rand(i + 300) * 288 + Math.sin(t * 0.5 + i) * 4;
      const y = 108 + rand(i + 320) * 56 + Math.cos(t * 0.7 + i * 2) * 3;
      rect(ctx, x, y, 1, 1, '#eaff8a');
    }
  }
};
