// Short foraging routes in the house's coordinate system. Each footfall
// advances one pixel. The chick walks faster and starts mid-routine.
import { CHICK, HEN } from '../chickenSprites';
import { rect, type Layer } from '../draw';
import { drawSprite } from '../sprites';

export const flock = [
  { art: HEN, left: 30, y: 153, tempo: 1, offset: 0, startsLeft: false },
  { art: CHICK, left: 58, y: 157, tempo: 1.16, offset: 2.3, startsLeft: true },
];
const WALK = 1.8;
const TRIP = WALK + 3.4;
const DISTANCE = 10;
const FIRST_TAP = 0.52;
const SECOND_TAP = 1.02;
const TAP_DURATION = 0.2;

export function chickenPose(bird: typeof flock[number], t: number, animated: boolean) {
  const { art, left, startsLeft, tempo, offset } = bird;
  const time = animated ? (t * tempo + offset) % (2 * TRIP) : WALK / 2;
  const phase = time % TRIP;
  const faceLeft = (time >= TRIP) !== startsLeft;
  const distance = Math.floor(Math.min(phase / WALK, 1) * DISTANCE);
  const x = left + (faceLeft ? DISTANCE - distance : distance);
  const rest = phase - WALK;
  let sprite = art.stand;
  if (animated) {
    if (rest < 0) sprite = art.walk[distance % art.walk.length];
    else if (rest >= 0.32 && rest < 1.44) {
      const tap = rest < SECOND_TAP ? FIRST_TAP : SECOND_TAP;
      sprite = rest >= tap && rest < tap + TAP_DURATION ? art.peck : art.lean;
    } else if (rest >= 2.35 && rest < 2.52) sprite = art.blink;
  }
  return { x, faceLeft, sprite };
}

export const drawChickens: Layer = (ctx, { weather, sky, animated, state }, t) => {
  if (!weather.critters || sky.starAmount === 1) return;
  for (const bird of flock) {
    const { x, faceLeft, sprite } = chickenPose(bird, t, animated);
    // In portrait the cat wanders closer to the path.
    const inset = state.compact ? 4 : 0;
    const cx = x - inset;
    const y = bird.y + inset;
    rect(ctx, cx - 6, y, 12, 1, '#3b293f55');
    rect(ctx, cx - 4, y + 1, 8, 1, '#3b293f28');
    drawSprite(ctx, sprite, cx - 8, y - sprite.length, bird.art.palette, faceLeft);
  }
};
