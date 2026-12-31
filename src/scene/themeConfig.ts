// DATA, not logic: what each season, weather and time of day looks like.
// The layer files read colours from here; the UI reads its palette from here.
// To restyle a season, edit its entry — no drawing code needs to change.

import type { Season, TimeOfDay, Weather } from '../types';
import type { Wind } from './wind';

/** Everything that depends on the season. */
export interface SeasonLook {
  label: string;
  /** The little colour square shown next to the season's name in the Scene panel. */
  swatch: string;
  /** Weathers that feel right for this season (others are still allowed). */
  suggestedWeather: Weather[];
  hillFar: string;
  hillNear: string;
  ground: string;
  groundDark: string; // speckles / texture on the ground
  path: string;
  blade: string; // grass tufts
  trunk: string;
  /** Small dots on the ground: flowers, fallen leaves... Empty = none. */
  groundDots: string[];
  pine: string;
  roof: string;
  snow: boolean; // snow on roof, trees and hilltops
  fireflies: boolean; // shown at night
  /**
   * CSS variables for buttons and panels, so the UI matches the season.
   * '--accent' colours the Start button and phase label during focus; the two
   * break accents replace it during breaks. They are neighbours of the focus
   * colour on the colour wheel, at a similar depth, so the three look like a set.
   */
  ui: Record<string, string>;
}

/** Everything that depends on the time of day. */
export interface SkyLook {
  label: string;
  top: string; // sky colour at the top...
  bottom: string; // ...blending to this at the horizon
  orb: { x: number; y: number; radius: number; color: string; moon: boolean };
  starAmount: number; // 0 = none, 1 = all
  cloud: string;
  /** Colour wash over the whole scene (e.g. dark blue at night), or null. */
  tint: string | null;
  windowsLit: boolean;
}

/** Everything that depends on the weather. */
export interface WeatherLook {
  label: string;
  /**
   * Which particle effects to draw, by name. Each name must have an entry in
   * the PARTICLES table in scene/weather/index.ts.
   */
  particles: string[];
  /** How heavy the effect is (1 = normal). */
  intensity: number;
  /** Grey wash for cloudy weather, or null for a clear sky (sun/moon/stars show). */
  overcast: string | null;
  lightning: boolean;
  /** Are the cat, chickens and birds out in this weather? */
  critters: boolean;
  /** How windy it is: 0 = dead calm, 1 = storm. scene/wind.ts turns this into rates. */
  wind: number;
  /** Do the tree canopies rustle in this weather? false = the trees stand still. */
  treesRustle: boolean;
}

export const WEATHER_ORDER: Weather[] = ['clear', 'rain', 'storm', 'snow', 'windy', 'fog'];

export const WEATHERS: Record<Weather, WeatherLook> = {
  clear: { label: 'Clear', particles: [], intensity: 1, overcast: null, lightning: false, critters: true, wind: 0.15, treesRustle: false },
  rain: { label: 'Rain', particles: ['rain'], intensity: 1, overcast: 'rgba(70, 80, 100, 0.35)', lightning: false, critters: false, wind: 0.35, treesRustle: false },
  storm: { label: 'Storm', particles: ['rain'], intensity: 1.8, overcast: 'rgba(38, 42, 68, 0.55)', lightning: true, critters: false, wind: 1, treesRustle: true },
  snow: { label: 'Snow', particles: ['snow'], intensity: 1, overcast: 'rgba(200, 210, 225, 0.30)', lightning: false, critters: false, wind: 0.2, treesRustle: true },
  windy: { label: 'Windy', particles: [], intensity: 1, overcast: null, lightning: false, critters: true, wind: 0.7, treesRustle: true },
  fog: { label: 'Fog', particles: ['fog'], intensity: 1, overcast: 'rgba(214, 218, 222, 0.28)', lightning: false, critters: true, wind: 0, treesRustle: false },
};

/** Colours of the leafy trees for one season. */
export interface TreeLook {
  /** Canopy colours, darkest first — exactly 5. */
  tones: [string, string, string, string, string];
  /** Trunk: [shaded side, middle, lit side]. */
  trunk: [string, string, string];
  /** Blossom dots on the canopy, or null for none. */
  blossom: string | null;
  /** Colours of the leaves the wind carries off. Empty = no loose leaves. */
  looseLeaves: string[];
}

export const TREE_SHADOW = 'rgba(0, 0, 0, 0.22)';

export const TREE_LOOKS: Record<Season, TreeLook> = {
  spring: {
    tones: ['#236357', '#34865a', '#4fa856', '#7cc75a', '#bfe36a'],
    trunk: ['#5a2e22', '#8a4a34', '#a8623f'],
    blossom: '#f7b6d2',
    looseLeaves: ['#f7b6d2', '#ffd9e8'],
  },
  summer: {
    tones: ['#1f5c57', '#2c7a52', '#3f9a4c', '#62b84e', '#a6d655'],
    trunk: ['#5a2e22', '#8a4a34', '#a8623f'],
    blossom: null,
    looseLeaves: ['#2c7a52', '#3f9a4c'],
  },
  autumn: {
    tones: ['#7a2f1e', '#a8432a', '#d9642b', '#f0a030', '#f7cf5a'],
    trunk: ['#4f2a20', '#7a4430', '#9a5a3a'],
    blossom: null,
    looseLeaves: ['#d9642b', '#a8432a', '#8a5a2a'],
  },
  winter: {
    tones: ['#4a6a72', '#6a8c8f', '#9ab5b5', '#cfe0e2', '#ffffff'],
    trunk: ['#4a3530', '#6a4c44', '#86655a'],
    blossom: null,
    looseLeaves: [],
  },
};

export const SEASON_ORDER: Season[] = ['spring', 'summer', 'autumn', 'winter'];
export const TIME_ORDER: TimeOfDay[] = ['morning', 'afternoon', 'evening', 'night'];

export const SEASONS: Record<Season, SeasonLook> = {
  spring: {
    label: 'Spring',
    swatch: '#f4a6c6',
    suggestedWeather: ['clear', 'rain', 'windy', 'fog'],
    hillFar: '#80afd5',
    hillNear: '#478f95',
    ground: '#a9d763',
    groundDark: '#88bf50',
    path: '#ebc282',
    blade: '#5e9b48',
    trunk: '#7a5230',
    groundDots: ['#f7b6d2', '#ffffff', '#ffe27a'],
    pine: '#366f6b',
    roof: '#b5533c',
    snow: false,
    fireflies: false,
    ui: {
      // Spring: a light pink board with rose frames and a pink Start button.
      '--wood': '#f2bfd0',
      '--wood-dark': '#7a4658',
      '--wood-light': '#fbdde6',
      '--paper': '#fff6f2',
      '--ink': '#3a2630',
      '--ink-soft': '#7f6470',
      '--accent': '#eb6358',
      '--accent-short-break': '#b0689e',
      '--accent-long-break': '#8a62ac',
    },
  },
  summer: {
    label: 'Summer',
    swatch: '#8fcb52',
    suggestedWeather: ['clear', 'rain', 'storm', 'windy'],
    hillFar: '#689fce',
    hillNear: '#318883',
    ground: '#8fcb52',
    groundDark: '#6bb34b',
    path: '#d8b27c',
    blade: '#368450',
    trunk: '#6f4a2a',
    groundDots: ['#ffe27a', '#ff9d5c'],
    pine: '#2f7a4a',
    roof: '#b5533c',
    snow: false,
    fireflies: true,
    ui: {
      // Summer: a green and blue-green board with a green Start button.
      '--wood': '#5f9482',
      '--wood-dark': '#2c564d',
      '--wood-light': '#9cc4b0',
      '--paper': '#f4f7e4',
      '--ink': '#22332e',
      '--ink-soft': '#5f7a70',
      '--accent': '#348564',
      '--accent-short-break': '#2f8a80',
      '--accent-long-break': '#2f7396',
    },
  },
  autumn: {
    label: 'Autumn',
    swatch: '#ecb956',
    suggestedWeather: ['clear', 'rain', 'storm', 'windy', 'fog'],
    hillFar: '#a1abcc',
    hillNear: '#b58259',
    ground: '#ecb956',
    groundDark: '#d1963d',
    path: '#f0cd8e',
    blade: '#9a7430',
    trunk: '#6a4426',
    groundDots: ['#d9642b', '#f0a030', '#ce5734'],
    pine: '#4a7a4a',
    roof: '#9c4632',
    snow: false,
    fireflies: false,
    ui: {
      '--wood': '#a8683a',
      '--wood-dark': '#5a3018',
      '--wood-light': '#c98a58',
      '--paper': '#f8ecd2',
      '--ink': '#38241a',
      '--ink-soft': '#7a5f4c',
      '--accent': '#ce5734',
      '--accent-short-break': '#c47a22',
      '--accent-long-break': '#8c6b28',
    },
  },
  winter: {
    label: 'Winter',
    swatch: '#eef7ff',
    suggestedWeather: ['clear', 'snow', 'windy', 'fog'],
    hillFar: '#92acd3',
    hillNear: '#7297be',
    ground: '#eef7ff',
    groundDark: '#c5daef',
    path: '#cfc8be',
    blade: '#b9c6d6',
    trunk: '#5e4a3e',
    groundDots: [],
    pine: '#516b8d',
    roof: '#8f4a3c',
    snow: true,
    fireflies: false,
    ui: {
      '--wood': '#8a93a8',
      '--wood-dark': '#3f4a63',
      '--wood-light': '#b4bdd0',
      '--paper': '#f4f7fb',
      '--ink': '#27304a',
      '--ink-soft': '#66708a',
      '--accent': '#3d76a6',
      '--accent-short-break': '#3d8f9a',
      '--accent-long-break': '#5a66a8',
    },
  },
};

export const SKIES: Record<TimeOfDay, SkyLook> = {
  morning: {
    label: 'Morning',
    top: '#69bdef',
    bottom: '#ffe7c0',
    orb: { x: 85, y: 38, radius: 7, color: '#fff2b0', moon: false },
    starAmount: 0,
    cloud: '#ffffff',
    tint: 'rgba(255, 214, 150, 0.10)',
    windowsLit: false,
  },
  afternoon: {
    label: 'Afternoon',
    top: '#4198ed',
    bottom: '#c0efff',
    orb: { x: 83, y: 34, radius: 7, color: '#fff7c8', moon: false },
    starAmount: 0,
    cloud: '#ffffff',
    tint: null,
    windowsLit: false,
  },
  evening: {
    label: 'Evening',
    top: '#635dba',
    bottom: '#ffb275',
    orb: { x: 225, y: 69, radius: 8, color: '#ffd27a', moon: false },
    starAmount: 0.3,
    cloud: '#f7c4a8',
    tint: 'rgba(255, 110, 60, 0.16)',
    windowsLit: true,
  },
  night: {
    label: 'Night',
    top: '#151641',
    bottom: '#4a65ac',
    orb: { x: 84, y: 36, radius: 7, color: '#e9edf5', moon: true },
    starAmount: 1,
    cloud: '#3a4676',
    tint: 'rgba(18, 19, 68, 0.61)',
    windowsLit: true,
  },
};

/** Which scene to show. */
export interface SceneState {
  compact?: boolean;
  inset?: 'medium' | 'narrow';
  season: Season;
  weather: Weather;
  timeOfDay: TimeOfDay;
}

/** A SceneState with its looks already looked up — what the layers receive. */
export interface SceneTheme {
  state: SceneState;
  season: SeasonLook;
  weather: WeatherLook;
  sky: SkyLook;
  /** false when reduced motion is on: moving particles and flashes are skipped. */
  animated: boolean;
  /** How hard, and which way, the wind is blowing right now (see wind.ts). */
  wind: Wind;
}

/**
 * @param wind the current (easing) wind; left out, it is the weather's own steady strength
 */
export function getSceneTheme(state: SceneState, animated: boolean, wind?: Wind): SceneTheme {
  return {
    state,
    season: SEASONS[state.season],
    weather: WEATHERS[state.weather],
    sky: SKIES[state.timeOfDay],
    animated,
    wind: wind ?? { strength: WEATHERS[state.weather].wind, direction: 1 },
  };
}
