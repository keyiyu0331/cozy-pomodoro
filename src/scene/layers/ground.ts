import { GROUND_Y, SCENE_H, SCENE_W, mix, rand, rect, spriteCache, type Ctx, type Layer } from '../draw';
import { houseFrame } from './house/layout';
import { drawSprite } from '../sprites';
import type { SeasonLook } from '../themeConfig';
import { grassLean } from '../wind';

const bankTop = GROUND_Y - 18;
const meadow = spriteCache(SCENE_W, SCENE_H - bankTop);
const borders = spriteCache(SCENE_W, 24);
const pathAt = (y: number, house: ReturnType<typeof houseFrame>) => {
  const down = y - GROUND_Y;
  if (house.scale === 0.5) return { x: house.doorX - down * 0.5, width: 7 + down * 0.32 };
  return { x: house.doorX + down * 0.64 - Math.sin(down / 7) * 5, width: 13 * house.scale + down * 0.42 };
};
const foliage = [
  '...h.....h.',
  'h..hh..hh..',
  'lh.ll.hlh.h',
  '.ll.l.ll.hl',
  'h.lllddlll.',
  '.lhlddllld.',
  '..lldddldd.',
];
function plants(c: Ctx, season: SeasonLook, x: number, y: number, seed: number) {
  const light = mix(season.ground, '#ffffb5', 0.56);
  const palette = { d: season.pine, l: season.snow ? season.groundDark : season.blade, h: season.snow ? '#ffffff' : light };
  drawSprite(c, foliage, x, y - 6, palette, seed % 2 === 0);
  if (season.snow || rand(seed) < 0.43) return;
  const petals = season.groundDots[seed % season.groundDots.length];
  drawSprite(c, ['.p.', 'pyp', '.p.', '.d.'], x + 3, y - 7, { p: petals, y: '#ffb332', d: season.pine });
}

export const drawGround: Layer = (ctx, { season, state, wind }, t) => {
  const house = houseFrame(state);
  meadow(ctx, state.season + house.scale, 0, bankTop, (c) => {
    const top = GROUND_Y - bankTop;
    rect(c, 0, top, SCENE_W, SCENE_H - GROUND_Y, season.ground);
    // Low hedge, with breaks so that the water shows between plants.
    for (let i = 0; i < 128; i++) {
      const x = rand(i + 134) * SCENE_W;
      const height = Math.sin(x / 10) * 2 + rand(i) * 4;
      rect(c, x, top - height, 7, height + 1, season.pine);
      plants(c, season, x, top - height, i);
    }
    const sun = mix(season.ground, '#fff9a3', season.snow ? 0.12 : 0.58);
    const shade = mix(season.groundDark, season.pine, 0.45);
    for (let i = 0; i < 1650; i++) {
      const x = rand(i + 640) * SCENE_W;
      const y = top + rand(i + 32) * 44;
      const shadow = x > 195 + (y - top) * 1.4 + Math.sin(y / 4) * 27 || (x < 106 && y < top + 6);
      const color = shadow ? (i % 4 ? shade : season.blade) : (i % 3 ? season.groundDark : sun);
      const width = 1 + rand(i + 332) * 7;
      rect(c, x, y, width, 1, color);
      if (i % 4 === 0) rect(c, x + 3, y - 1, width * 0.6, 1, color);
    }
    rect(c, house.fenceEnd, top, 84 * house.scale, 3, shade);
    const dust = mix(season.path, '#98554a', 0.35);
    const sand = mix(season.path, '#ffefba', 0.6);
    for (let y = GROUND_Y; y < SCENE_H; y++) {
      const { x, width } = pathAt(y, house);
      const start = x - width / 2;
      rect(c, start - rand(y) * 2, y - bankTop, width + 3, 1, dust);
      rect(c, start, y - bankTop, width + rand(y + 1) * 2, 1, season.path);
      rect(c, start + rand(y) * width, y - bankTop, rand(y + 8) * 5, 1, y % 3 ? sand : dust);
      rect(c, start + width + rand(y) * 4, y - bankTop, 2, 1, season.path);
    }
  });

  for (let i = 0; i < 240; i++) {
    const x = Math.round(rand(i + 600) * SCENE_W);
    const y = Math.round(GROUND_Y + 4 + rand(i + 650) * 39);
    const path = pathAt(y, house);
    if (Math.abs(x - path.x) < path.width / 2 + 2) continue;
    const lean = grassLean(t, i, wind);
    rect(ctx, x, y, 2, 1, season.blade);
    rect(ctx, x + lean, y - 1, 1, 1, season.blade);
    rect(ctx, x + 2 + lean, y - 1, 1, 1, season.blade);
    if (!season.snow && i % 4 === 0) {
      rect(ctx, x + lean, y - 2, 2, 1, season.groundDots[i % season.groundDots.length]);
    }
  }
};

export const drawBorders: Layer = (ctx, { season, state }) => {
  const house = houseFrame(state);
  borders(ctx, state.season + house.scale, 0, SCENE_H - 24, (c) => {
    for (let i = 0; i < 94; i++) {
      const x = rand(i + 521) * SCENE_W;
      const side = Math.min(x, SCENE_W - x);
      const y = 15 + Math.min(11, side / 4) + rand(i + 901) * 6;
      if (Math.abs(x - pathAt(SCENE_H, house).x) > 18) plants(c, season, x - 6, y, i);
    }
  });
};
