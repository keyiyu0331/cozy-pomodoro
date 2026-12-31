import { GROUND_Y, mix, rand, rect, SCENE_W, type Layer } from '../draw';
import { drawSprite } from '../sprites';
import { SHORE } from './hills';

const water = {
  morning: ['#528fbc', '#83dbd9'],
  afternoon: ['#398aca', '#58d6d7'],
  evening: ['#87679b', '#faac89'],
  night: ['#273574', '#5071aa'],
};
const sailboat = [
  '.....m....',
  '....wm....',
  '....wms...',
  '...wwms...',
  '...wwmss..',
  '..wwwmss..',
  '.wwwwmsss.',
  '.....m....',
  'hhhhhhhhhh',
  '.bbbbbbbb.',
];

export const drawLake: Layer = (ctx, { sky, state, weather }, t) => {
  const [deep, shallow] = water[state.timeOfDay];
  const depth = GROUND_Y - SHORE;
  for (let y = 0; y < depth; y++) {
    rect(ctx, 0, SHORE + y, SCENE_W, 1, mix(deep, shallow, y / depth));
  }
  for (let i = 0; i < 320; i++) {
    const x = rand(i * 7) * SCENE_W;
    const y = rand(i + 18) * depth;
    const wave = Math.sin(i * 13 + t * 1.5);
    const glint = !weather.overcast && Math.abs(x - sky.orb.x) < 5 + y * 0.6;
    ctx.globalAlpha = (glint ? 0.75 : 0.23) * (0.6 + wave * 0.4);
    rect(ctx, x + wave * 3, SHORE + y, 1 + rand(i + 71) * 7, 1, i % 4 ? sky.orb.color : '#2446a8');
  }
  ctx.globalAlpha = 1;
  if (weather.lightning) return;
  const x = state.compact ? 172 + 7 * Math.sin(t / 38) : 210 + 16 * Math.sin(t / 38 + 1);
  const y = SHORE + 4 + Math.sin(t * 1.2) * 0.6;
  drawSprite(ctx, sailboat, x, y, { w: '#fffbea', s: '#c9eaff', m: '#80635b', h: '#b05042', b: '#5a4960' });
  rect(ctx, x - 2, y + 10, 13, 1, '#ffffffa8');
  for (let i = 0; i < 4; i++) rect(ctx, x + i + Math.sin(t * 2 + i), y + 12 + i * 2, 7 - i, 1, '#fff9db73');
};
