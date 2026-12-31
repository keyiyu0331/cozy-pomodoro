// Small original pixel-art sprites, written as text so they are easy to edit:
// each string is one row, each letter is one pixel, '.' is see-through.
// A "palette" says which colour each letter stands for.
//
// All sprites face RIGHT; drawSprite can mirror them to face left.

import { rect, type Ctx } from './draw';

export type Sprite = string[];
export type Palette = Record<string, string>;

export function drawSprite(
  ctx: Ctx,
  sprite: Sprite,
  x: number,
  y: number,
  palette: Palette,
  faceLeft = false,
): void {
  const width = sprite[0].length;
  sprite.forEach((row, rowIndex) => {
    for (let col = 0; col < width; col++) {
      const color = palette[row[col]];
      if (!color) continue; // '.' or an unknown letter: leave see-through
      rect(ctx, Math.round(x) + (faceLeft ? width - 1 - col : col), Math.round(y) + rowIndex, 1, 1, color);
    }
  });
}

// The original 17 × 11 tabby walk, in cool greys with yellow eyes.
export const CAT_PALETTE: Palette = {
  k: '#332c3e', f: '#87909f', s: '#5c6375', w: '#cdd3dc', e: '#ffdc49',
};
const back = [
  '.........k.....k.',
  '.........kk...kk.',
  '.........kfkkkfk.',
  '.....kkkkkfsfsfk.',
  '....kffsfkfffffkk',
  '...kffssffkeffefk',
  '...kfsfffffwwwwwk',
  '....kfffffwwwwwk.',
  '....kfsfwwwwffk..',
];

// Each frame pairs the curling tail with two rows of moving paws.
const gait = [
  [
    '.kk..', 'kffk.', 'ksk..', 'kfk..', '.ksk.', '..kfk', '...k.',
    '....kfkkksk.kskk.',
    '...kwk..kwk..kwk.',
  ],
  [
    '.....', '.kk..', 'kffk.', 'ksk..', '.kfk.', '..ksk', '...k.',
    '.....kfkksk.kfk..',
    '.....kwkkwk.kwk..',
  ],
  [
    '.....', '.....', '.....', 'kk...', 'kfkk.', '.ksfk', '...k.',
    '.....kskkfk.kfk..',
    '....kwkkwk.kwk...',
  ],
  [
    '.....', '.kk..', 'kffk.', 'ksk..', '.kfk.', '..ksk', '...k.',
    '....kskkkfk.kfk..',
    '....kwk..kwk.kwk.',
  ],
];
export const CAT_WALK: Sprite[] = gait.map(frame => [
  ...back.map((row, y) => row.split('').map((cell, x) =>
    cell === '.' && y < 7 ? frame[y][x] ?? '.' : cell).join('')),
  ...frame.slice(-2),
]);

export const CAT_SIT: Sprite = [
  '.....k.....k.',
  '.....kk...kk.',
  '.....kfkkkfk.',
  '.....kfsfsfk.',
  '....kfffffffk',
  '....kfefffefk',
  '....kfwwwwwfk',
  '.....kwwwwwk.',
  '.....kffwwfk.',
  '....ksffwwfk.',
  '.kk.ksffwwfk.',
  'kffkkffkfkkk.',
  '.ksffkwwkwwk.',
  '..kkkkkkkkkk.',
];

export const CAT_BLINK = CAT_SIT.map(row => row.replace('efffe', 'kkfkk'));

// ---------- bird in flight (b = body), two wing positions ----------

export const BIRD_PALETTE: Palette = { b: '#3a3a4a' };

export const BIRD_FLAP: Sprite[] = [
  ['b...b', '.b.b.', '..b..'],
  ['.....', 'bb.bb', '..b..'],
];
