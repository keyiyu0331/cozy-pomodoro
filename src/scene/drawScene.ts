// Paints one complete frame of the scene by running every layer in order,
// back to front. Pure drawing: give it a canvas context, which scene to show
// and the time, and it paints — it knows nothing about React or the page.

import type { Ctx, Layer } from './draw';
import { drawFireflies, drawHouse, drawHouseGarden, drawLights } from './layers/house';
import { houseFrame } from './layers/house/layout';
import { drawChickens } from './layers/chickens';
import { drawCritters } from './layers/critters';
import { drawBorders, drawGround } from './layers/ground';
import { drawHills } from './layers/hills';
import { drawLake } from './layers/lake';
import { drawOverlay } from './layers/overlay';
import { drawProps } from './layers/props';
import { drawSky } from './layers/sky';
import { drawTrees } from './layers/trees';
import { drawWindTreesLayer } from './layers/windTrees';
import { getSceneTheme, type SceneState } from './themeConfig';
import { drawWeather } from './weather';
import type { Wind } from './wind';

// All passes share the same transform so the moonlit window frames,
// warm panes, flower boxes and resident cat stay registered.
function byTheShore(...layers: Layer[]): Layer {
  return (ctx, theme, t) => {
    const { x, y, scale } = houseFrame(theme.state);
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    for (const layer of layers) layer(ctx, theme, t);
    ctx.restore();
  };
}

// Back to front. To add a layer, write its file and add it to this list.
const LAYERS: Layer[] = [
  drawSky,
  drawHills,
  drawTrees,
  drawLake,
  drawGround,
  byTheShore(drawHouse),
  drawWindTreesLayer, // leafy trees, wind streaks, loose leaves
  drawProps, // fence
  byTheShore(drawHouseGarden, drawChickens),
  drawCritters, // cat, birds
  drawBorders,
  drawWeather, // rain, snow, leaves, fog...
  drawOverlay,
  byTheShore(drawLights), // after the overlay, so lights aren't dimmed by the night tint
  drawFireflies,
];

export function drawScene(ctx: Ctx, state: SceneState, t: number, animated = true, wind?: Wind): void {
  const theme = getSceneTheme(state, animated, wind);
  for (const layer of LAYERS) layer(ctx, theme, animated ? t : 0);
}
