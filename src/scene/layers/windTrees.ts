import { rand, rect, SCENE_H, SCENE_W, type Layer } from '../draw';
import { TREE_LOOKS } from '../themeConfig';
import { drawBoughs } from '../tree/boughs';
import { drawLooseLeaves } from '../weather/looseLeaves';
import { drawStreaks } from '../weather/streaks';

export const drawWindTreesLayer: Layer = (ctx, theme, t) => {
  drawBoughs(ctx, theme, t);
  if (!theme.animated) return;
  const { wind, state } = theme;
  drawStreaks(ctx, { x: 0, y: 35, width: SCENE_W, height: SCENE_H - 35 }, t, wind);
  const colors = TREE_LOOKS[state.season].looseLeaves;
  if (!colors.length || wind.strength === 0) return;
  for (const x of [26, 201, 260]) {
    drawLooseLeaves(ctx, { x, y: 24, radius: 19 }, colors, t, wind, x);
  }
  // Slower tumbling petals come to rest at meadow level.
  for (let i = 0; i < 15; i++) {
    const f = (rand(i + 23) + t * (0.042 + rand(i) * 0.037)) % 1;
    const start = (i % 3 ? 178 : 0) + rand(i + 21) * 85;
    const x = start + f * wind.strength * 190 * wind.direction + Math.sin(t + i) * 5;
    const y = 12 + f * 146;
    rect(ctx, x, y, Math.sin(t * 3 + i) > 0 ? 2 : 1, 1, colors[i % colors.length]);
    rect(ctx, x + 1, y + 1, 1, 1, colors[0]);
  }
};
