import { rand, rect, type Ctx } from '../../draw';
import { drawSprite } from '../../sprites';
import {
  BASE, COLORS as C, DOOR, EAVE_TOP, L, LANTERN, LATTICE_WINDOW,
  LOWER_TOP, R, ROUND_WINDOW, SHOP_WINDOW, UPPER_TOP, UPPER_WINDOWS,
} from './layout';

interface WindowBox { x: number; y: number; w: number; h: number }

function frame(c: Ctx, { x, y, w, h }: WindowBox) {
  rect(c, x - 2, y - 2, w + 4, h + 4, C.ink);
  rect(c, x - 1, y - 1, w + 2, h + 2, C.plank[0]);
  rect(c, x - 2, y - 2, w + 4, 1, C.timber);
  rect(c, x - 2, y, 1, h, C.plank[2]);
  rect(c, x - 3, y + h, w + 6, 1, C.plank[3]);
}

function post(c: Ctx, x: number, y: number, h: number) {
  rect(c, x, y, 3, h, C.ink);
  rect(c, x, y + 1, 2, h - 2, C.timber);
  rect(c, x, y + 3, 1, h - 5, C.plank[1]);
  rect(c, x - 1, y + 2, 5, 2, C.timber);
}

export function drawWalls(c: Ctx) {
  rect(c, L + 2, UPPER_TOP, R - L - 4, EAVE_TOP - UPPER_TOP, C.plaster);
  rect(c, L + 2, UPPER_TOP, R - L - 4, 5, C.plasterDeep);
  rect(c, L + 2, UPPER_TOP + 5, R - L - 4, 2, C.plasterShade);
  for (const x of [L + 2, L + 34, R - 6]) post(c, x, UPPER_TOP, EAVE_TOP - UPPER_TOP);
  for (const w of UPPER_WINDOWS) {
    frame(c, w);
    // Side shutters and iron fittings.
    for (const x of [w.x - 5, w.x + w.w + 2]) {
      rect(c, x, w.y, 3, w.h, C.plank[0]);
      for (let i = 1; i < w.h; i += 3) rect(c, x, w.y + i, 3, 1, C.plank[2]);
      rect(c, x + 1, w.y + 2, 2, 1, C.ink);
    }
  }

  // Lower storey. Recessed cedar boards and a deep shadow under the awning.
  rect(c, L, LOWER_TOP, R - L, BASE - LOWER_TOP, C.timber);
  for (let y = LOWER_TOP + 2; y < BASE - 3; y += 3) {
    for (let x = L; x < R; x += 5) {
      const tone = rand(x + y * 11) < 0.7 ? 1 : 0;
      rect(c, x, y, 5, 2, C.plank[tone]);
      rect(c, x, y, 3, 1, C.plank[tone + 1]);
    }
  }
  for (const x of [L, DOOR.x - 3, DOOR.x + DOOR.w, R - 3]) post(c, x, LOWER_TOP, BASE - LOWER_TOP);
  rect(c, L, LOWER_TOP, R - L, 5, '#43253c99');
  frame(c, LATTICE_WINDOW);
  frame(c, SHOP_WINDOW);

  // Entrance and two sliding door panels.
  rect(c, DOOR.x, DOOR.y, DOOR.w, DOOR.h, C.ink);
  for (const x of [DOOR.x + 1, DOOR.x + 11]) {
    rect(c, x, DOOR.y + 6, 8, 15, C.plank[0]);
    rect(c, x + 1, BASE - 7, 6, 3, C.timber);
    rect(c, x + 1, BASE - 7, 6, 1, C.plank[1]);
  }
  for (const x of [DOOR.x + 8, DOOR.x + 11]) rect(c, x, BASE - 10, 1, 2, C.plank[3]);

  // Raised veranda, with dark gaps between its supports.
  rect(c, L - 1, BASE - 3, R - L + 2, 3, C.ink);
  rect(c, L - 2, BASE - 3, R - L + 4, 1, C.plank[2]);
  for (let x = L; x < R; x += 8) rect(c, x, BASE - 2, 6, 1, C.plank[0]);
  const bench = SHOP_WINDOW.x - 2;
  rect(c, bench, BASE - 7, 21, 2, C.timber);
  rect(c, bench, BASE - 7, 21, 1, C.plank[3]);
  for (const x of [bench + 1, bench + 18]) rect(c, x, BASE - 5, 2, 2, C.ink);
}

// Cool sky reflections at noon, lamplight falling across the paper at dusk.
const daylight = ['#35415b', '#45617b', '#628da1', '#91c5ca', '#c9e5d3'];
const lamplight = ['#b54732', '#eb7436', '#ffa944', '#ffd876', '#fff1b0'];
function panes(c: Ctx, box: WindowBox, lit: boolean, spacing: number) {
  const { x, y, w, h } = box;
  const colors = lit ? lamplight : daylight;
  for (let row = 0; row < h; row++) {
    rect(c, x, y + row, w, 1, colors[Math.floor(row * 5 / h)]);
    if (!lit && row > 1 && row < 7) {
      rect(c, x + 6 - row, y + row, 2, 1, '#cef4ed8a');
    }
  }
  for (let dx = spacing - 1; dx < w - 1; dx += spacing) {
    rect(c, x + dx, y, 1, h, C.timber);
  }
  rect(c, x, y + 3, w, 1, C.timber);
}

export function drawGlass(c: Ctx, lit: boolean) {
  const { x, y, radius } = ROUND_WINDOW;
  const r = radius - 1;
  for (let dy = -r; dy <= r; dy++) {
    const half = Math.floor(Math.sqrt(r * r - dy * dy));
    const color = (lit ? lamplight : daylight)[Math.floor((dy + r) * 5 / (2 * r + 1))];
    rect(c, x - half, y + dy, half * 2 + 1, 1, color);
  }
  rect(c, x - r, y, 2 * r + 1, 1, C.timber);
  rect(c, x, y - r, 1, 2 * r + 1, C.timber);
  if (!lit) rect(c, x - 3, y - 2, 2, 1, '#fffadb');

  for (const w of UPPER_WINDOWS) panes(c, w, lit, w.w === 21 ? 7 : 8);
  panes(c, LATTICE_WINDOW, lit, 3);
  panes(c, SHOP_WINDOW, lit, 9);
  for (const dx of [DOOR.x + 2, DOOR.x + 12]) {
    rect(c, dx, BASE - 16, 6, 8, lit ? C.glow : '#ffdda0');
    rect(c, dx, BASE - 16, 6, 2, lit ? '#f89b42' : C.plasterShade);
    rect(c, dx + 3, BASE - 16, 1, 8, C.timber);
    rect(c, dx, BASE - 13, 6, 1, C.timber);
  }
}

export function drawNoren(c: Ctx) {
  const x = DOOR.x - 1;
  const y = DOOR.y;
  rect(c, x - 1, y, 24, 1, C.ink);
  // A pair of indigo cloth panels with a split, embroidered blossom.
  for (const dx of [0, 11]) {
    rect(c, x + dx, y + 1, 11, 8, '#293a54');
    rect(c, x + dx, y + 2, 10, 6, '#355976');
    rect(c, x + dx + 1, y + 2, 2, 6, '#4e8393');
    rect(c, x + dx + 1, y + 7, 9, 1, '#81bcb9');
  }
  drawSprite(c, ['..ww.ww..','.wwwwwww.','wwww.wwww','.wwwwwww.','..ww.ww..'], x + 6, y + 2, { w: '#ffedba' });
}

// The cord stays attached to the eave when the shade shifts in a breeze.
const lantern = [
  '..kkk..', '.ksssk.', '.saabs.', 'ksaabsk', 'ksaaaak',
  'ksssssk', 'ksaabsk', 'ksaaask', '.ssssS.', '..kkk..', '...d...', '...s...',
];
export function drawLantern(c: Ctx, lit: boolean, offset: number) {
  const { x, y } = LANTERN;
  rect(c, x, y - 2, 1, 3, C.ink);
  drawSprite(c, lantern, x - 3 + offset, y, {
    k: C.ink, s: lit ? '#f5782b' : '#aa3542', S: C.tile[1],
    a: lit ? '#ffd354' : '#f95740', b: lit ? '#fff5a8' : '#ffb25d', d: C.plank[3],
  });
}
