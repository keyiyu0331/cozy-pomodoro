import type { Season } from '../../../types';
import { rect, type Ctx } from '../../draw';
import { drawSprite } from '../../sprites';
import { BASE, COLORS as C, DOOR, L, R, STONE_LANTERN } from './layout';
import { foliage } from './vine';

const pot = ['hhhhhhh', 'mbbbbbs', '.sbbbs.', '.shbbs.', '..sss..'];
export function drawGarden(c: Ctx, season: Season, snow: boolean) {
  // Split stone steps. Keep the centre of the path clear.
  for (let i = 0; i < 3; i++) {
    const left = DOOR.x - 1 - i;
    const width = DOOR.w + 2 + i * 2;
    const y = BASE - 3 + i * 2;
    rect(c, left, y, width, 2, C.stone[i === 2 ? 0 : 1]);
    rect(c, left, y, width - 1, 1, C.stone[2]);
    rect(c, left + 2, y, 5, 1, snow ? C.snow : C.stone[3]);
    rect(c, left + 9 + i * 4, y, 1, 2, C.stone[1]);
  }
  for (const x of [DOOR.x - 9, DOOR.x + DOOR.w + 1]) {
    drawSprite(c, pot, x, BASE - 4, { h: C.tile[5], b: C.tile[3], m: C.tile[2], s: C.tile[0] });
    foliage(c, season, x + 3, BASE - 6);
  }

  for (const [x, y] of [
    [L - 5, -8], [L - 9, -4], [L - 5, -2], [L, -4], [L + 5, -3],
    [L + 9, 0], [L + 2, 1], [L - 4, 1], [L - 11, 1],
    [R + 1, -16], [R, -11], [R + 4, -8], [R, -6], [R + 8, -4],
    [R - 3, -2], [R + 2, 0], [R + 5, 1], [R - 8, 1],
  ]) foliage(c, season, x, BASE + y, y > -12 && x % 3 !== 0);

  drawStoneLantern(c, false, snow);
}

export function drawStoneLantern(c: Ctx, lit: boolean, snow: boolean) {
  const { x, y } = STONE_LANTERN;
  if (lit) {
    rect(c, x - 1, y - 12, 3, 3, C.glow);
    rect(c, x, y - 11, 1, 2, '#fff4bb');
    return;
  }
  drawSprite(c, [
    '....hh....', '...hlls...', '....ms....', '...hhll...',
    '..hhlllm..', 'hhlllllmms', '.ssmmmsss.', '..mhddds..',
    '..mhddds..', '..mhddds..', '.hlllllls.', '..mmssss..',
    '...hlms...', '...hlms...', '...hlms...', '..hlllms..',
    '.hllllmms.', '.mmssssss.',
  ], x - 5, y - 18, {
    h: snow ? C.snow : C.stone[3], l: snow ? C.snowShade : C.stone[2],
    m: C.stone[1], s: C.stone[0], d: C.timber,
  });
}
