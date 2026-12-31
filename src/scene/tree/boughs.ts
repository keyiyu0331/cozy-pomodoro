import { disc, rand, rect, spriteCache, type Ctx, type Layer } from '../draw';
import { drawSprite } from '../sprites';
import { rustlePose } from './rustle';

// A branch follows a line of knots, each with its own thickness. The
// sun-facing side gets long warm streaks, with shorter breaks in the bark.
type Knot = [x: number, y: number, radius: number];
const limbs: Knot[][] = [
  [[331,32,9],[311,54,9],[296,77,9]],
  [[304,59,11],[310,31,8],[303,13,4],[282,-6,1]],
  [[332,154,24],[306,138,17],[296,118,14],[301,96,11],[307,78,11],[305,65,11],[293,48,9],[274,41,7],[258,27,5],[230,26,3],[201,9,1]],
  [[309,130,15],[285,143,8],[259,147,2],[245,151,0]],
  [[301,129,10],[292,148,6],[277,155,2],[270,155,0]],
  [[315,134,11],[311,151,5],[304,157,0]],
  [[278,42,5],[253,41,4],[235,49,2],[216,48,1],[204,55,0]],
  [[240,46,2],[231,59,1],[213,68,0]],
  [[255,26,4],[238,13,3],[207,11,2],[185,20,1],[171,19,0]],
  [[204,12,2],[197,21,1],[192,25,0]],
  [[251,41,2],[258,52,1],[262,57,0]],
  [[282,46,5],[276,29,4],[282,9,2],[267,-4,1]],
  [[301,103,3],[283,90,2],[277,79,0]],
  [[-6,3,6],[12,11,4],[30,10,3],[45,16,2],[67,17,0]],
  [[14,10,3],[24,24,2],[46,34,0]],
  [[33,12,2],[52,5,1],[70,1,0]],
];
const bark = ['#42283c','#62364a','#84505a','#a56a55','#d58b65'];
function paintBranch(c: Ctx, knots: Knot[], snow: boolean, detail: boolean) {
  for (let k = 1; k < knots.length; k++) {
    const [x, y, r] = knots[k - 1];
    const [u, v, s] = knots[k];
    const steps = Math.ceil(Math.hypot(u - x, v - y));
    for (let i = 0; i <= steps; i++) {
      const f = i / steps;
      const cx = Math.round(x + f * (u - x));
      const cy = Math.round(y + f * (v - y));
      const radius = Math.round(r + f * (s - r));
      if (!detail) {
        disc(c, cx, cy, radius, bark[0]);
        if (radius > 1) disc(c, cx - 1, cy - 1, radius - 1, bark[1]);
        continue;
      }
      if (radius < 2) continue;
      for (let j = 1; j < radius * 1.7; j++) {
        const grain = rand(j * 37 + Math.floor(i / 6));
        const light = 3 - j * 2.2 / radius + grain * 2 - 1;
        const offset = radius - j - 1 + Math.sin(f * 4 + j * 0.5);
        const sign = v < y ? 1 : -1;
        rect(c, cx + sign * (v - y) / steps * offset, cy - sign * (u - x) / steps * offset,
          2, 2, bark[Math.min(4, Math.max(0, Math.round(light)))]);
      }
      if (snow && Math.abs(u - x) > Math.abs(v - y)) rect(c, cx, cy - radius, 2, 2, '#fffdfa');
    }
  }
}

const leafColors = {
  spring: ['#823e69','#ba5078','#ed7297','#ff9eb6','#ffbfcb','#ffe0dc','#fff7df'],
  summer: ['#163e4c','#1e6152','#388147','#65a83e','#9cca42','#cce95e','#fff596'],
  autumn: ['#6a2d45','#9f3442','#c84831','#ed6d27','#ff9f32','#ffca51','#ffe98a'],
  winter: ['#4f618a','#6c84af','#98b0df','#b8cff0','#d6ebff','#f5faff','#ffffff'],
};
const leaves = spriteCache(40, 36);
const wood = spriteCache(320, 160);
// [anchor x, anchor y, scale, shade]. Independent sprites at the tips move
// more than those beside the trunk. Gaps reveal the forked branches.
const canopy = [
  [300,10,16,1],[276,5,17,1],[259,19,15,1],[232,10,17,0],
  [203,5,15,0],[187,9,11,0],[175,15,6,0],[219,16,10,0],[193,24,6,0],
  [244,25,12,1],[233,29,9,0],[224,36,5,0],[278,30,12,1],[290,39,9,1],
  [316,25,15,1],[314,42,12,0],[321,59,8,1],
  [254,41,10,1],[240,45,8,0],[231,53,6,0],[227,61,4,0],[217,65,4,0],
  [216,46,7,0],[206,51,6,0],[200,58,3,0],[265,48,8,1],[261,55,4,0],
  [276,80,7,0],[285,86,5,1],
  [4,6,15,1],[18,1,14,0],[39,4,10,1],[56,4,8,0],[68,1,5,0],
  [19,20,9,0],[5,25,9,1],[30,26,7,0],[43,32,5,0],[49,18,8,0],[61,19,5,0],
];
const sprig = ['...h..', '.hhhl.', 'hhl.ll', '.lsll.', 's.s..s'];
function paintLeaves(c: Ctx, radius: number, colors: string[], seed: number, shade: number, snow: boolean) {
  // Build in clumps from back to front, with occasional bright tips.
  const count = Math.ceil(radius * radius * (snow ? 0.23 : 0.54));
  const points = Array.from({ length: count }, (_, i) => {
    const angle = 6.28 * rand(i + seed);
    const d = Math.sqrt(rand(i + 123 + seed)) * radius;
    const x = Math.cos(angle) * d;
    const y = Math.sin(angle) * d * (snow ? 0.36 : 0.77);
    return { x, y, tone: rand(i + seed + 24) };
  });
  points.sort((a, b) => b.y - a.y);
  for (const { x, y, tone } of points) {
    const lighting = 2.6 - (x * 0.65 + y * 2) / radius + (tone - 0.5) * 2.4;
    const n = Math.min(5, Math.max(1, Math.round(lighting) - shade + (snow ? 1 : 0)));
    drawSprite(c, sprig, 17 + x, 16 + y, { h: colors[n + 1], l: colors[n], s: colors[n - 1] }, tone < 0.5);
  }
}

export const drawBoughs: Layer = (ctx, { state, season, wind, animated, weather }, t) => {
  wood(ctx, String(season.snow), 0, 0, (c) => {
    for (const limb of limbs) {
      paintBranch(c, limb, season.snow, false);
      paintBranch(c, limb, season.snow, true);
    }
  });
  const colors = leafColors[state.season];
  canopy.forEach(([x, y, radius, shade], i) => {
    const tip = radius <= 8;
    const sway = animated && wind.strength && tip ? Math.sin(t * 1.5 + x / 7) * (0.5 + wind.strength) : 0;
    const pose = animated && weather.treesRustle ? rustlePose(t, wind.strength, i) : 0;
    const dx = sway + (pose === 1 ? 1 : 0);
    const dy = pose === 2 ? 1 : 0;
    leaves(ctx, state.season + i, x - 20 + dx, y - 18 + dy, (c) =>
      paintLeaves(c, radius, colors, i * 389, shade, season.snow));
  });
};
