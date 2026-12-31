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

// A blue shorthair. Silver along the back and cheeks, slate in the
// shade, copper irises, and a raised tail with a gently hooked tip.
export const CAT_PALETTE: Palette = {
  k: '#30283c', d: '#454461', s: '#616783', f: '#8494b5',
  h: '#adbcd2', l: '#d0d8e2', p: '#ed9a98', a: '#ffcb55', e: '#242137',
};
const back = [
  '.............k.....k.',
  '.............kfk.kfk.',
  '.............kfpkpfk.',
  '........kkkkkkhfffhk.',
  '.......khhhhfsfffffsk',
  '......khffffffaefeafk',
  '......sffhfffshhphhsk',
  '.....kkffffffsfhllhk.',
  '......ksffssssfshkk..',
];

// Near and far paws alternate. The tail follows the stride with a delay.
const gait = [
  [
    '.kk...', 'khfk..', 'kfk...', '.kfk..', '.ksk..', '..kffk', '...kks',
    '......kffkkkkkdfk....',
    '.....kfkdk...kskfk...',
    '....kfk.kdk.kdk.kfk..',
    '....khk.kdk.kdk.khhk.',
  ],
  [
    '......', '.kk...', 'khfk..', 'kfk...', '.ksk..', '..kffk', '...kks',
    '......ksfkkkkkdfk....',
    '......kdfk..kdkfk....',
    '......kdkhk.kk.kfk...',
    '......kdk......khk...',
  ],
  [
    '......', '......', '......', 'kkk...', 'khfk..', '.ksffk', '..kkds',
    '......kdfkkkkkfdk....',
    '.....kdkfk...kfkdk...',
    '....kdk.kfk.kfk.kdk..',
    '....kdk.khk.khk.kddk.',
  ],
  [
    '......', '......', '.kk...', 'khfk..', '.kfk..', '..ksfk', '...kks',
    '......ksfkkkkkdfk....',
    '......kffk...kdfk....',
    '......kfkkk.khkdk....',
    '......khk.....kdk....',
  ],
];
export const CAT_WALK: Sprite[] = gait.map(frame => [
  ...back.map((row, y) => y < 7 ? frame[y] + row.slice(6) : row),
  ...frame.slice(-4),
]);

export const CAT_SIT: Sprite = [
  '.....k.....k..',
  '.....kfk.kfk..',
  '.....kfpkpfk..',
  '.....khhhhfk..',
  '....khffffffk.',
  '....kfaeseafk.',
  '....kshhphhsk.',
  '.....kshlhsk..',
  '....khfhllfk..',
  '....kfffhhfsk.',
  '...khffffsfsk.',
  'k..kffssfksk..',
  'khkkffksfksk..',
  '.kfkssksfksk..',
  '.ksffskhhkhhk.',
  '..kkkkkkkkkk..',
];

export const CAT_BLINK = CAT_SIT.map(row => row.replace('aesea', 'kkfkk'));

// ---------- bird in flight (b = body), two wing positions ----------

export const BIRD_PALETTE: Palette = { b: '#3a3a4a' };

export const BIRD_FLAP: Sprite[] = [
  ['b...b', '.b.b.', '..b..'],
  ['.....', 'bb.bb', '..b..'],
];
