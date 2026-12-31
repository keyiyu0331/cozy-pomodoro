// The render loop: repaints the canvas over and over, and cross-fades when
// the scene changes. Plain TypeScript (no React) — Scene.tsx creates one of
// these and tells it what to show.
//
// Cross-fade: when the scene changes we take a "photo" of what is on screen,
// then for one second draw that photo with the new scene on top of it,
// getting gradually more solid.

import { SCENE_H, SCENE_W, type Ctx } from './draw';
import { drawScene } from './drawScene';
import { houseFrame } from './layers/house/layout';
import type { SceneState } from './themeConfig';
import { createWind, windForWeather } from './wind';

const FADE_MS = 1000;
const FRAME_MS = 66; // ~15 frames a second is plenty for pixel art, and saves battery

export interface Renderer {
  /** Show this scene, cross-fading from whatever is showing now. */
  setState: (next: SceneState) => void;
  /** false = freeze the idle animations (reduced motion). */
  setAnimated: (animated: boolean) => void;
  stop: () => void;
}

// Preserve fine sprite features when the house is scaled down. The rest
// of the scene still draws on its original integer 320 × 180 grid.
function sizeBuffer(ctx: Ctx, density: number) {
  ctx.canvas.width = SCENE_W * density;
  ctx.canvas.height = SCENE_H * density;
  ctx.imageSmoothingEnabled = false;
  ctx.scale(density, density);
}

export function createRenderer(canvas: HTMLCanvasElement): Renderer {
  const ctx = canvas.getContext('2d')!;
  const photo = document.createElement('canvas').getContext('2d')!;
  const incoming = document.createElement('canvas').getContext('2d')!;

  let state: SceneState | null = null;
  // The wind eases toward each new weather's strength instead of jumping.
  let wind: ReturnType<typeof createWind> | null = null;
  let lastFrame = 0;
  let animated = true;
  let fadeStart: number | null = null;
  let needsDraw = true;
  let lastDraw = 0;
  let frameId = 0;

  function frame(now: number): void {
    frameId = requestAnimationFrame(frame);
    const sinceLastFrame = lastFrame ? Math.min(0.5, (now - lastFrame) / 1000) : 0;
    lastFrame = now;
    wind?.update(sinceLastFrame);
    if (!state || !wind) return;

    const fading = fadeStart !== null;
    const due = animated && now - lastDraw >= FRAME_MS;
    if (!fading && !needsDraw && !due) return; // nothing new to show yet

    lastDraw = now;
    needsDraw = false;
    const t = animated ? now / 1000 : 0;

    if (fadeStart === null) {
      drawScene(ctx, state, t, animated, wind);
      return;
    }
    const progress = Math.min(1, (now - fadeStart) / FADE_MS);
    drawScene(incoming, state, t, animated, wind);
    ctx.globalAlpha = 1;
    ctx.drawImage(photo.canvas, 0, 0, SCENE_W, SCENE_H);
    ctx.globalAlpha = progress;
    ctx.drawImage(incoming.canvas, 0, 0, SCENE_W, SCENE_H);
    ctx.globalAlpha = 1;
    if (progress >= 1) fadeStart = null;
  }

  frameId = requestAnimationFrame(frame);

  return {
    setState(next) {
      const sameFrame = state !== null && state.compact === next.compact && state.inset === next.inset;
      const same =
        sameFrame &&
        state?.season === next.season &&
        state.weather === next.weather &&
        state.timeOfDay === next.timeOfDay;
      if (same) return;
      if (wind) wind.setTarget(windForWeather(next.weather));
      else wind = createWind(windForWeather(next.weather)); // first scene: no easing needed
      if (!sameFrame) {
        const { density } = houseFrame(next);
        for (const buffer of [ctx, photo, incoming]) sizeBuffer(buffer, density);
        fadeStart = null;
      } else if (animated) {
        photo.drawImage(canvas, 0, 0, SCENE_W, SCENE_H); // works mid-fade too: we photograph the blend
        fadeStart = performance.now();
      } else fadeStart = null;
      state = next;
      needsDraw = true;
    },
    setAnimated(value) {
      animated = value;
      if (!animated) fadeStart = null;
      needsDraw = true;
    },
    stop() {
      cancelAnimationFrame(frameId);
    },
  };
}
