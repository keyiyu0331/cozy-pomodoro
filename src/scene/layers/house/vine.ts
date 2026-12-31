import type { Season } from '../../../types';
import { rand, rect, type Ctx } from '../../draw';
import { drawSprite } from '../../sprites';
import { COLORS as C, EAVE_TOP, L, R, UPPER_WINDOWS } from './layout';

const palettes = {
  spring: ['#245354', '#478055', '#82b64e', '#cce272', '#c4436d', '#ff859a', '#fff2ce'],
  summer: ['#183f4a', '#21664e', '#56a249', '#a8d650', '#c26228', '#ffac30', '#fff5b1'],
  autumn: ['#623345', '#a34832', '#da702a', '#ffb234', '#ad3631', '#ffbd3c', '#fff0b2'],
  winter: ['#36496a', '#517199', '#a8c6e6', '#e7f6ff', '#98b3df', '#deefff', '#ffffff'],
};

const leaves = [
  '..h...h..',
  'h.hh.hl.h',
  'lh.lll.hl',
  '.llmlllm.',
  'hmlmmlmd.',
  '.mdmmdd..',
  '...dd.d..',
];
const bloom = ['.hh.', 'hlhl', 'dll.', '.d..'];

/** Layered leafy fans with sunlit tips and little clusters of petals. */
export function foliage(c: Ctx, season: Season, x: number, y: number, flowers = true) {
  const [d, m, l, h, shade, petals, tip] = palettes[season];
  drawSprite(c, leaves, x - 4, y - 3, { d, m, l, h }, x % 2 === 0);
  if (flowers) drawSprite(c, bloom, x - 2, y - 3, { d: shade, l: petals, h: tip });
}

function cascade(c: Ctx, season: Season, x: number, y: number, length: number) {
  const colors = season === 'spring' || season === 'summer'
    ? ['#594488', '#9269c7', '#c9a2ed', '#f4d7ff']
    : palettes[season].slice(3);
  for (let i = 0; i < length; i++) {
    const width = i >= length - 2 ? 1 : 2 + i % 2;
    const left = x - Math.floor(width / 2);
    rect(c, left, y + i, width, 1, colors[i % 2]);
    rect(c, left, y + i, 1, 1, colors[2 + (i % 3 === 0 ? 1 : 0)]);
  }
}

export function drawVine(c: Ctx, season: Season) {
  // Wooden flower boxes cast a shadow on the facade. Each has its own
  // arrangement, leaving the clear central part of the window visible.
  for (const { x, y, w, h } of UPPER_WINDOWS) {
    rect(c, x - 2, y + h + 1, w + 4, 4, C.ink);
    rect(c, x - 1, y + h + 1, w + 2, 2, C.plank[1]);
    rect(c, x - 2, y + h + 1, w + 4, 1, C.plank[3]);
    for (let dx = 2; dx < w; dx += 5) foliage(c, season, x + dx, y + h - 1, dx !== 7);
  }

  // The vine climbs the left post, then spills over the lower roof.
  for (let i = 0; i < 11; i++) {
    const x = L + Math.round(Math.sin(i * 1.7) * 2);
    foliage(c, season, x, EAVE_TOP + 30 - i * 4, false);
  }
  for (const [start, count] of [[L - 6, 6], [R - 10, 4]]) {
    for (let i = 0; i < count; i++) {
      const x = start + i * 3;
      const y = EAVE_TOP + 4 - Math.round(rand(x) * 3);
      cascade(c, season, x, y + 1, 6 + Math.floor(rand(x + 6) * 6));
      foliage(c, season, x, y, false);
    }
  }
  for (const [x, y] of [[R - 2, 86], [R - 4, 90], [R - 3, 94], [R, 98], [R + 1, 103]]) {
    foliage(c, season, x, y, false);
  }
}
