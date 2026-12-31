// Each ridge is built from a coarse silhouette, smaller folds and scree.
import { mix, rand, rect, SCENE_W, spriteCache, type Layer } from '../draw';

export const SHORE = 107;
const mountains = spriteCache(SCENE_W, SHORE);

function contour(x: number, spacing: number, seed: number) {
  const n = Math.floor(x / spacing);
  const f = x / spacing - n;
  return rand(n + seed) * (1 - f) + rand(n + seed + 1) * f;
}

export const drawHills: Layer = (ctx, { season, sky, state }) => {
  mountains(ctx, state.season + state.timeOfDay, 0, 0, (c) => {
    const colors = [
      mix(season.hillFar, sky.bottom, 0.36),
      season.hillFar,
      mix(season.hillNear, season.hillFar, 0.46),
      season.hillNear,
    ];
    colors.forEach((color, layer) => {
      const seed = 29 + 70 * layer;
      for (let x = 0; x < SCENE_W; x++) {
        const valley = 8 * Math.sin(x * 0.024 - 2.8 + layer * 0.8);
        const fold = contour(x, 21, seed) * 14 + contour(x, 7, seed + 23) * 5 + contour(x, 2, seed + 31) * 2;
        const y = Math.min(SHORE - 1, Math.round(84 + layer * 9 + valley - fold));
        rect(c, x, y, 1, SHORE - y, color);
        const snow = (season.snow ? 86 : 72) - y - contour(x, 4, seed) * 6;
        if (layer < 2 && snow > 0) rect(c, x, y, 1, snow * 0.6, mix('#ffffff', sky.bottom, 0.35));
        const slope = contour(x + 4, 21, seed) - contour(x, 21, seed);
        if (slope < -0.02) rect(c, x, y, 1, 1 + rand(x + seed) * 5, '#f4f6ff35');
        if (layer < 3) continue;
        // Broken treeline with a sunlit rim.
        const h = rand(x + seed) * 5;
        rect(c, x, y - h, 1, h + 1, color);
        if (x % 2) rect(c, x, y - h, 1, 2, '#fffde636');
        for (let j = y + 2; j < SHORE; j += 3) {
          rect(c, x, j, 2, 2, rand(x * 58 + j) > 0.5 ? '#f1ffcc20' : '#1d406c21');
        }
      }
    });
  });
};
