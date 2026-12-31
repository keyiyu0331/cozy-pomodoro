// Idle life: a cat that wanders and sits, and birds
// that sometimes cross the sky. They stay in during bad weather (the
// `critters` flag in themeConfig), and the chickens and birds sleep at night.
//
// As everywhere in the scene, positions are worked out from the time alone.

import { rect, type Ctx, type Layer } from '../draw';
import type { SceneState } from '../themeConfig';
import {
  BIRD_FLAP,
  BIRD_PALETTE,
  CAT_BLINK,
  CAT_PALETTE,
  CAT_SIT,
  CAT_WALK,
  drawSprite,
} from '../sprites';

// The cat's routine, repeated: walk right, sit, walk left, sit.
const WALK_SECONDS = 9;
const SIT_SECONDS = 4;

export function catPose(t: number, animated: boolean) {
  const half = WALK_SECONDS + SIT_SECONDS;
  const time = animated ? t % (2 * half) : 0;
  const returning = time >= half;
  const elapsed = time % half;
  const progress = Math.min(1, elapsed / WALK_SECONDS);
  const walking = animated && progress < 1;
  const blink = elapsed >= WALK_SECONDS + 2 && elapsed < WALK_SECONDS + 2.2;
  let sprite = blink ? CAT_BLINK : CAT_SIT;
  if (walking) sprite = CAT_WALK[Math.floor(elapsed * 6) % CAT_WALK.length];
  return { position: returning ? 1 - progress : progress, sprite, returning };
}

// Anchor the paws under the body as the long-tailed walk folds into a sit.
// Turn a little sooner when the window crops the right edge of the meadow.
export function catPlacement(position: number, state: Pick<SceneState, 'compact' | 'inset'>) {
  if (state.compact) return { cx: 161 + Math.round(position * 24), y: 145 };
  const distance = state.inset === 'narrow' ? 22 : 42;
  return { cx: 220 + Math.round(position * distance), y: 152 };
}

const drawCat: Layer = (ctx, { animated, state }, t) => {
  const { position, sprite, returning } = catPose(t, animated);
  const { cx, y } = catPlacement(position, state);
  const width = sprite[0].length;
  const x = cx - Math.floor(width / 2);
  rect(ctx, cx - 7, y, 15, 1, '#3b293f66');
  drawSprite(ctx, sprite, x, y - sprite.length, CAT_PALETTE, returning);
};

function drawBirds(ctx: Ctx, t: number): void {
  // The flock takes ~9 s to cross, then stays off-screen for the rest of 40 s.
  const lead = ((t * 46) % 1840) - 60;
  for (let i = 0; i < 3; i++) {
    const x = lead - i * 9;
    const y = 30 + Math.sin(t * 0.5) * 4 + (i % 2) * 5;
    drawSprite(ctx, BIRD_FLAP[Math.floor(t * 5 + i) % 2], x, y, BIRD_PALETTE);
  }
}

export const drawCritters: Layer = (ctx, theme, t) => {
  const { weather, sky, animated } = theme;
  if (!weather.critters) return;
  const night = sky.starAmount === 1;

  drawCat(ctx, theme, t);
  if (!night && animated) drawBirds(ctx, t);
};
