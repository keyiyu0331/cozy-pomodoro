// The feet share a baseline across frames. Both bills touch down at
// column 13 in the last pose, even as the tails lift.
import type { Palette, Sprite } from './sprites';

const ivory: Palette = {
  k: '#58323b', e: '#302136', p: '#ff9a86', // outline, eye, cheek
  r: '#dc3943', h: '#ff7660',              // comb
  w: '#fffbed', c: '#ffdfa8', s: '#cc8969', // down, wing and shade
  y: '#ffb231', o: '#ba542a',              // bill and feet
};
const honey: Palette = {
  ...ivory, w: '#fff087', c: '#ffc34d', s: '#dc753a', p: '#fc8160',
};

const feet = ['.....o..o.......', '.....oy.oy......'];
const steps = [
  ['....o....o......', '...oy....oy.....'],
  ['.....oy.o.......', '........oy......'],
  ['.....o...o......', '....oy...oy.....'],
  ['......o.oy......', '......oy........'],
];

function poses(up: Sprite, stride: Sprite, lean: Sprite, peck: Sprite) {
  const stand = [...up, ...feet];
  const eye = up.findIndex(row => row.includes('e'));
  return {
    stand,
    blink: stand.map((row, i) => i === eye ? row.replace('e', 'w') : row.replace('we', 'ee')),
    walk: steps.map((step, i) => [...(i % 2 ? stride : up), ...step]),
    lean: [...lean, ...feet],
    peck,
  };
}

export const HEN = {
  palette: ivory,
  ...poses(
    [
      '.........kk.k...',
      '........khrkrk..',
      '........krrrrk..',
      '........kwwwwk..',
      '.kk....kwwwwwwk.',
      'kwwk...kwwwewwk.',
      'kcwwkkkwwwwewyyk',
      '.kscwwwwwwppwok.',
      '..kwwwcswwwcrk..',
      '..kccsswwwcck...',
      '...kswwwccsk....',
      '....kkkkkkk.....',
    ],
    [
      '..........kk.k..',
      '.........khrkrk.',
      '.........krrrrk.',
      '.........kwwwwk.',
      '.kk..kkkwwwwewk.',
      'kwwkkwwwwwwweyyk',
      'kccwwwwcwwwppok.',
      '.kscwwcswwwcrk..',
      '..kccsswwwcck...',
      '...kswwwccsk....',
      '....kkkkkkk.....',
    ],
    [
      '.kk.............',
      'kwwk......kk.k..',
      'kcwkk....khrkrk.',
      '.kwwwkkkkkrrrrk.',
      '.kscwwwwwwwwwwk.',
      '..kcwwwcwwwwwwk.',
      '..kscccswwwwewk.',
      '...kswwwcwwweyyk',
      '...kswwwccwppok.',
      '....kscccswwrk..',
      '.....kkkkkkk....',
    ],
    [
      '.kk.............',
      'kwwk............',
      'kcwkk...........',
      '.kwwwkkkkk......',
      '.kscwwwwwwkk.k..',
      '..kcwwwcwwwkhrk.',
      '..kscccswwwkrrrk',
      '...kswwwcwwwwwk.',
      '....kscckwwwwwk.',
      '.....kkkkwwppek.',
      '.....o..okcwweok',
      '.....oy.oykkryk.',
    ],
  ),
};

export const CHICK = {
  palette: honey,
  ...poses(
    [
      '........kk......',
      '.......khkkkk...',
      '.......krrhrk...',
      '......kwwwwwk...',
      '..kk.kwwwwwwwk..',
      '.kwwkwwwwwewwk..',
      '..kcwwwwcwewyyk.',
      '..kcwwcswppcok..',
      '...ksscwwwcck...',
      '....kkkkkkkk....',
    ],
    [
      '.........kk.....',
      '........khkkk...',
      '........krrhrk..',
      '.......kwwwwwk..',
      '..kkkkwwwwwewk..',
      '.kwwwwwwcwwewyok',
      '..kcwwccwwppok..',
      '...ksscwwwcck...',
      '....kkkkkkkk....',
    ],
    [
      '...........kk...',
      '..kk......khkk..',
      '.kwwkkkkkkrrhrk.',
      '..kcwwwwwwwwwwk.',
      '..kcwwwwcwwwwwk.',
      '...kscccwwwwewk.',
      '...kscwwwwppeyyk',
      '....kscccswwcok.',
      '.....kkkkkkkk...',
    ],
    [
      '..kk............',
      '.kwwk.kkk.......',
      '.kcwwwwwwkk.....',
      '..kccwwwwwkk.k..',
      '..kcwwwwcwwkhrk.',
      '...ksccswwwkrrrk',
      '....kscwwwwwwwk.',
      '....kscccwwwwwk.',
      '.....kkkkkwppek.',
      '.....o..okcwweok',
      '.....oy.oykkkyk.',
    ],
  ),
};
