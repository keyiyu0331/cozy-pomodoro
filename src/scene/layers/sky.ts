import { disc, mix, rand, rect, SCENE_W, spriteCache, type Ctx, type Layer } from '../draw';

// Cumulus sprites are built from overlapping banks of sunlit lobes. Their
// undersides share a flat cloud base, broken up with streaks of reflected light.
const cloud = spriteCache(116, 52);
function paintCloud(ctx: Ctx, seed: number, light: string, shade: string, rim: string) {
  const puffs = Array.from({ length: 34 }, (_, i) => {
    const x = 12 + rand(i + seed) * 90;
    const height = Math.sin((x - 10) / 96 * Math.PI);
    const r = 3 + Math.round(rand(i + seed + 50) * 6 + 5 * height);
    const y = Math.round(42 - height * (7 + rand(i + seed + 90) * 19));
    return { x: Math.round(x), y, r };
  });
  for (const { x, y, r } of puffs) {
    disc(ctx, x, y, r, rim);
    rect(ctx, x - r, y, r * 2, 45 - y, rim);
  }
  for (const { x, y, r } of puffs) {
    disc(ctx, x + 1, y + 2, r - 1, light);
    rect(ctx, x - r + 2, y + 2, r * 2 - 2, 43 - y, light);
  }
  for (const { x, y, r } of puffs) {
    disc(ctx, x + 2, y + 5, r - 3, shade);
    if (y < 40) rect(ctx, x - r + 5, y + 5, r * 2 - 6, 40 - y, shade);
  }
  ctx.clearRect(0, 45, 116, 7);
  for (let i = 0; i < 36; i++) {
    rect(ctx, rand(seed + i) * 96, 41 + rand(i + 7) * 8, 3 + rand(7 - i) * 16, 1, i % 3 ? light : rim);
  }
}

export const drawSky: Layer = (ctx, { sky, weather, state }, t) => {
  const cloudy = !!weather.overcast;
  const top = cloudy && !sky.windowsLit ? '#8198bc' : sky.top;
  for (let y = 0; y < 108; y++) {
    rect(ctx, 0, y, SCENE_W, 1, mix(top, sky.bottom, Math.min(1, y / 91)));
  }
  if (!cloudy) {
    for (let i = 0; i < 115; i++) {
      if (rand(i * 3 + 1) >= sky.starAmount) continue;
      const x = rand(i) * SCENE_W;
      const y = rand(i + 100) * 85;
      ctx.globalAlpha = 0.65 + 0.35 * Math.sin(t * 1.6 + i);
      if (i % 9 === 0) {
        rect(ctx, x - 1, y, 3, 1, '#ffeaba');
        rect(ctx, x, y - 1, 1, 3, '#ffeaba');
      } else rect(ctx, x, y, 1, 1, '#fffdf4');
    }
    const { x, y, radius, color, moon } = sky.orb;
    ctx.globalAlpha = 0.09;
    for (const size of [30, 21, 14, 10]) disc(ctx, x, y, size, color);
    ctx.globalAlpha = 1;
    disc(ctx, x, y, radius, color);
    if (moon) disc(ctx, x + 3, y - 2, radius - 1, mix(top, sky.bottom, y / 91));
  }

  const light = cloudy && !sky.windowsLit ? '#cedaea' : sky.cloud;
  const shade = mix(light, sky.windowsLit ? '#555295' : '#949cd8', cloudy ? 0.56 : 0.32);
  const rim = sky.windowsLit ? mix(light, '#ffb898', 0.27) : cloudy ? '#dce6ed' : '#fff9d8';
  for (let i = 0; i < (cloudy ? 7 : 3); i++) {
    const x = ((i * 155 + t * (0.35 + i * 0.08) + 70) % 465) - 125;
    const y = [32, 49, 27, 13, -14, 0, 25][i];
    cloud(ctx, [state.timeOfDay, cloudy, i].join(), x, y, (c) => paintCloud(c, 67 * i, light, shade, rim));
  }
  for (let i = 0; i < 12; i++) {
    const x = ((i * 137 + t * 1.1) % 370) - 40;
    const y = 25 + rand(i + 193) * 50;
    rect(ctx, x, y, 7 + rand(i) * 14, 1, light);
    rect(ctx, x + 4, y - 1, 5, 1, light);
    rect(ctx, x + 21, y, 3, 1, light);
  }
};
