import { disc, rand, rect, type Ctx } from '../../draw';
import { COLORS as C, EAVE_TOP, L, LOWER_TOP, PIPE, R, ROOF_TOP, ROUND_WINDOW, UPPER_TOP } from './layout';

export function drawChimney(c: Ctx, snow: boolean) {
  const { x, top } = PIPE;
  rect(c, x - 4, top, 9, 16, C.ink);
  for (let i = 0; i < 6; i++) {
    const y = top + 2 + i * 2;
    rect(c, x - 3, y, 7, 2, C.tile[1]);
    rect(c, x - 3, y, 5, 1, C.tile[i % 2 ? 4 : 3]);
    rect(c, x - 3, y + 1, 5, 1, C.plasterDeep);
    rect(c, x - 2 + (i % 2) * 2, y, 1, 1, C.timber);
  }
  rect(c, x - 5, top - 1, 11, 4, C.ink);
  rect(c, x - 5, top - 1, 10, 1, snow ? C.snow : C.plank[3]);
  rect(c, x - 4, top, 7, 2, C.tile[3]);
  rect(c, x - 4, top, 7, 1, C.tile[4]);
}

// Both roofs flare near the tips. The hip faces away from the sun. Tile
// courses step sideways by half a tile to keep seams from lining up.
function tiles(c: Ctx, top: number, bottom: number, overhang: number, snow: boolean) {
  const height = bottom - top;
  const left = L - overhang;
  const right = R + overhang;
  const rise = (x: number) => Math.floor(Math.max(0, 11 - Math.min(x - left, right - x)) ** 2 / 35);
  for (let x = left; x <= right; x++) {
    const up = rise(x);
    const end = bottom - up;
    const distance = Math.min(x - left, right - x);
    const start = top + Math.max(0, Math.floor(height - distance * 1.4)) - up;
    // A dark fascia and a sunlit lip over the exposed rafter ends.
    rect(c, x, end - 1, 1, 3, C.ink);
    rect(c, x, end - 1, 1, 1, C.tile[2]);
    if (x % 4 < 2) rect(c, x, end, 1, 1, C.plank[1]);
    if (distance > 5 && x % 6 < 3) rect(c, x, end + 2, 1, 1, C.timber);
    for (let y = start; y < end - 1; y++) {
      const row = y + up - top;
      const course = Math.floor(row / 3);
      const u = x + 2 * (course % 2);
      const patch = rand(Math.floor(u / 5) + course * 71 + top);
      const hip = distance < (height - row) * 0.7 + row * 0.64;
      let shade = hip && x > R - 16 ? 2 : 4;
      if (patch < 0.33) shade--;
      if (row % 3 === 2) shade -= 1;
      if (u % 5 === 0) shade--;
      if (row % 3 === 0 && u % 5 === 1) shade++;
      if (row === 0) shade = 1;
      const snowLine = height * 0.63 + 3 * Math.sin(x / 5) + rand(Math.floor(x / 3)) * 3;
      let color = C.tile[Math.max(0, shade)];
      if (snow && row < snowLine) color = row + 2 > snowLine ? C.snowShade : C.snow;
      if (y === start && start > top) color = C.ink;
      rect(c, x, y, 1, 1, color);
    }
  }
}

export function drawRoof(c: Ctx, snow: boolean) {
  tiles(c, ROOF_TOP, UPPER_TOP, 10, snow);
  tiles(c, EAVE_TOP, LOWER_TOP, 7, snow);
  const ridgeLeft = L + 5;
  const ridgeRight = R - 5;
  rect(c, ridgeLeft, ROOF_TOP - 3, ridgeRight - ridgeLeft, 3, C.tile[1]);
  rect(c, ridgeLeft, ROOF_TOP - 3, ridgeRight - ridgeLeft, 1, snow ? C.snow : C.tile[5]);
  for (let x = ridgeLeft; x <= ridgeRight; x += 4) {
    rect(c, x, ROOF_TOP - 2, 2, 1, snow ? C.snowShade : C.tile[3]);
  }
  // Small turned-up end caps.
  for (const x of [ridgeLeft, ridgeRight]) {
    rect(c, x - 1, ROOF_TOP - 4, 3, 4, C.tile[1]);
    rect(c, x, ROOF_TOP - 4, 1, 3, snow ? C.snow : C.tile[5]);
  }

  // Projecting gable and its shadow on the rear roof.
  const { x, y, radius } = ROUND_WINDOW;
  const peak = UPPER_TOP - 33;
  for (let i = 0; i <= 25; i++) {
    const h = Math.round(1.22 * i - Math.max(0, i - 19) * 0.55);
    const roofY = peak + h;
    const shadowY = Math.max(ROOF_TOP, roofY + 2);
    if (i < 23) rect(c, x + i + 6, shadowY, 1, UPPER_TOP - shadowY, '#58233b66');
    for (const side of [-1, 1]) {
      const col = x + i * side;
      if (i <= 21) {
        rect(c, col, roofY + 5, 1, UPPER_TOP - roofY - 5, C.plasterShade);
        if (roofY + 9 < UPPER_TOP) rect(c, col, roofY + 9, 1, UPPER_TOP - roofY - 9, C.plaster);
      }
      rect(c, col, roofY, 1, 8, C.ink);
      rect(c, col, roofY + 1, 1, 3, snow ? C.snowShade : C.tile[side < 0 ? 4 : 2]);
      rect(c, col, roofY, 1, 1, snow ? C.snow : C.tile[5]);
      rect(c, col, roofY + 5, 1, 1, C.plank[2]);
    }
  }
  rect(c, x - 1, peak + 7, 3, UPPER_TOP - peak - 7, C.timber);
  for (const dx of [-13, 12]) rect(c, x + dx, y + 3, 2, 10, C.timber);
  rect(c, x - 21, UPPER_TOP - 2, 43, 3, C.ink);
  rect(c, x - 20, UPPER_TOP - 2, 41, 1, C.plank[2]);
  disc(c, x, y + 1, radius + 2, C.plasterDeep);
  disc(c, x, y, radius + 2, C.ink);
  disc(c, x, y, radius + 1, C.plank[1]);
  disc(c, x, y, radius, C.ink);
}
