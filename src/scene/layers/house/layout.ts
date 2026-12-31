// All parts share the same pixel grid, including the separate light pass.
import type { SceneState } from '../../themeConfig';
import { GROUND_Y, HOUSE_X, HOUSE_DOOR_X } from '../../draw';

export const L = HOUSE_X;
export const R = L + 70;
export const BASE = GROUND_Y;
export const ROOF_TOP = BASE - 78;
export const UPPER_TOP = BASE - 56;
export const EAVE_TOP = BASE - 34;
export const LOWER_TOP = BASE - 26;

export const ROUND_WINDOW = { x: L + 19, y: UPPER_TOP - 13, radius: 6 };
export const UPPER_WINDOWS = [
  { x: L + 9, y: UPPER_TOP + 5, w: 21, h: 11 },
  { x: L + 42, y: UPPER_TOP + 5, w: 16, h: 11 },
];
export const LATTICE_WINDOW = { x: L + 5, y: LOWER_TOP + 5, w: 11, h: 12 };
export const DOOR = { x: HOUSE_DOOR_X - 10, y: LOWER_TOP + 2, w: 20, h: 21 };
export const SHOP_WINDOW = { x: L + 48, y: LOWER_TOP + 5, w: 17, h: 13 };
export const LANTERN = { x: L + 44, y: LOWER_TOP + 2 };
export const STONE_LANTERN = { x: R + 11, y: BASE + 3 };
export const PIPE = { x: R - 26, top: ROOF_TOP - 10 };

// Plum shadows echo the bark on the opposite shore. Terracotta and
// sunlit peach pick up the distant village's roof colours.
export const COLORS = {
  tile: ['#542d42', '#823748', '#ad4145', '#d85a47', '#ef7853', '#ff9b68', '#ffd394'],
  snow: '#fffdf5',
  snowShade: '#c4d6ef',
  ink: '#482737',
  timber: '#703b3a',
  plank: ['#915042', '#bb6d4a', '#de965b', '#ffcb82'],
  plaster: '#ffe6b2',
  plasterShade: '#eab28b',
  plasterDeep: '#bf7c68',
  stone: ['#524152', '#8a7480', '#bea79a', '#f7d3a4'],
  glow: '#ffd262',
};

// Fit the house between the left crop edge and the clock. A few fixed
// sizes keep the number of cached paths and garden shadows bounded.
const frames = {
  full: { x: 0, scale: 1, density: 1 },
  medium: { x: 29, scale: 0.8, density: 3 },
  narrow: { x: 53, scale: 2 / 3, density: 3 },
  portrait: { x: 114, scale: 0.5, density: 2 },
};

type Framing = Pick<SceneState, 'compact' | 'inset'>;

export function houseFraming(columns: number): Framing {
  if (columns < 189) return { compact: true };
  if (columns < 233) return { inset: 'narrow' };
  if (columns < 278) return { inset: 'medium' };
  return {};
}

export function houseFrame(state: Framing) {
  const { x, scale, density } = frames[state.compact ? 'portrait' : state.inset ?? 'full'];
  return {
    x, scale, density, y: BASE * (1 - scale),
    doorX: Math.round(x + HOUSE_DOOR_X * scale),
    fenceEnd: Math.round(x + (L - 5) * scale),
  };
}
