// The far bank. A tiny hamlet tucked between evergreens.
import { mix, rand, rect, SCENE_W, spriteCache, type Layer } from '../draw';
import { drawSprite } from '../sprites';
import { SHORE } from './hills';

const bank = spriteCache(SCENE_W, 26);
const cottage = [
  '..rrrrr..',
  '.rppprrr.',
  'rrrrrrrrr',
  '.hhwbhhb.',
  '.hwwbhhb.',
  '.bbbbbbb.',
];
export const drawTrees: Layer = (ctx, { season, sky, state }) => {
  bank(ctx, state.season + sky.windowsLit, 0, SHORE - 26, (c) => {
    const pine = mix(season.pine, season.hillNear, 0.44);
    const light = mix(season.pine, season.snow ? '#ffffff' : season.ground, 0.52);
    for (let i = 0; i < 255; i++) {
      const x = Math.floor(rand(i + 78) * SCENE_W);
      const h = 1 + Math.round((4 + 7 * (1 + Math.cos(x * 0.042 + 1.7))) * rand(i + 12));
      for (let j = 0; j < h; j++) {
        const r = Math.floor(j / 5);
        rect(c, x - r, 26 - h + j, 2 * r + 1, 1, pine);
        if ((i + j) % 3) rect(c, x - r, 26 - h + j, 1, 1, light);
      }
    }
    for (const [x,y] of [[129,19],[139,18],[212,18],[222,16],[233,19],[250,14],[260,16]]) {
      drawSprite(c, cottage, x, y, {
        r: season.snow ? '#ebf7ff' : '#b96856', p: season.snow ? '#fff' : '#ffac78',
        h: '#fff2d9', w: sky.windowsLit ? '#ffdd74' : '#74677a', b: '#515c73',
      });
    }
    rect(c, 0, 25, SCENE_W, 1, '#d7eff2');
  });
};
