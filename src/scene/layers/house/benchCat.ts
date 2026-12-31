// A blue-point Siamese on the tea house bench. The mask, ears, paws and
// tail share cool greys, with a warm ivory coat catching the window light.
import { rect, type Ctx } from '../../draw';
import { drawSprite, type Palette, type Sprite } from '../../sprites';
import { BASE, SHOP_WINDOW } from './layout';

const PALETTE: Palette = {
  k: '#342938', w: '#fff6da', c: '#edcfac', s: '#c69883',
  t: '#b2b5c3', g: '#838798', d: '#50536b',
  p: '#e99a9c', b: '#6ce0ff', e: '#202339',
};

// Front paws stay put as the tail tip curls and uncurls to the right.
const head = [
  '.k.......k.....',
  '.kgk...kgk.....',
  '.kgpkkkpgk.....',
  '.kdgwwwgdk.....',
  '.kcttcttck.....',
  'kwtgdgdgtwk....',
  'kcdbedebdck....',
  '.kcgdpdgck.....',
  '..kctgtck......',
];
const sit = [
  '...kwwwcck.....',
  '...kwwwcwwk....',
  '...kcwccwck..kk',
  '...ktwtkcsk.kgk',
  '..kggkggkskkgdk',
  '..kddkddkddgdk.',
  '...kkkkkkkkkk..',
];
const tailUp = [
  '...kwwwcck.....',
  '...kwwwcwwk..k.',
  '...kcwccwck.kgk',
  '...ktwtkcsk.kdk',
  '..kggkggkskkgk.',
  '..kddkddkddgdk.',
  '...kkkkkkkkkk..',
];
const loaf = [
  ...head.slice(0, 5),
  'kwtgdgdgtwkkk..',
  'kcdbedebdcwwwk.',
  '.kcgdpdgcwwwwck',
  '..kctgtcwwwwcck',
  '..kcwwwcccscsgk',
  '..kgtktgkddggdk',
  '...kkkkkkkkkkk.',
];

// Only the crest of the back rises one pixel. The head rests on the tail.
const curl = [
  '........k....k.',
  '...kkkkkgk..kgk',
  '..kwwwckgpkkpgk',
  '.kwwwwckcwwwcdk',
  'kwwwwwctgggggtk',
  'kcwwwccgkkgkkgk',
  'kscccttgddpddk.',
  '.kdgggdddgggk..',
  '..kkkkkkkkkk...',
];
const inhale = [
  '....kkk.k....k.',
  '...kwwwkgk..kgk',
  ...curl.slice(2),
];

function blink(sprite: Sprite): Sprite {
  return sprite.map(row => row.replace('bedeb', 'kkdkk'));
}
const sitting = [...head, ...sit];
const flick = [...head, ...tailUp];
const sitFrames = [sitting, blink(sitting)];
const flickFrames = [flick, blink(flick)];
const loafFrames = [loaf, blink(loaf)];
const sleepFrames = [curl, inhale];
export const BENCH_CAT_SPRITES = [...sitFrames, ...flickFrames, ...loafFrames, ...sleepFrames];

const SIT_SECONDS = 150;
const LOAF_SECONDS = 180;
const CURL_SECONDS = 180;
export const BENCH_CAT_ROUTINE_SECONDS = SIT_SECONDS + LOAF_SECONDS + CURL_SECONDS;

export function benchCatSprite(t: number, animated: boolean): Sprite {
  if (!animated) return loaf;
  const time = t % BENCH_CAT_ROUTINE_SECONDS;
  const blinkFrame = t % 4 < 0.2 ? 1 : 0;
  if (time < SIT_SECONDS) return (t % 6 < 0.65 ? flickFrames : sitFrames)[blinkFrame];
  if (time < SIT_SECONDS + LOAF_SECONDS) return loafFrames[blinkFrame];
  return sleepFrames[Math.floor(t / 2) % 2];
}

export function drawBenchCat(ctx: Ctx, t: number, animated: boolean): void {
  const sprite = benchCatSprite(t, animated);
  const x = SHOP_WINDOW.x + Math.floor((SHOP_WINDOW.w - sprite[0].length) / 2);
  const seat = BASE - 7;
  rect(ctx, x + 2, seat, 12, 1, '#61364980');
  drawSprite(ctx, sprite, x, seat - sprite.length, PALETTE);
}
