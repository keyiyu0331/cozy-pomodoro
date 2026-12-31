import { GROUND_Y, rect, type Layer } from '../draw';
import { houseFrame } from './house/layout';

export const drawProps: Layer = (ctx, { season, state }) => {
  for (const [start, end] of [[0, houseFrame(state).fenceEnd], [232, 280]]) {
    for (const y of [GROUND_Y - 8, GROUND_Y - 3]) {
      rect(ctx, start, y, end - start, 3, '#6f4141');
      rect(ctx, start, y, end - start, 1, season.snow ? '#ffffff' : '#f8c076');
      rect(ctx, start, y + 1, end - start, 1, '#ae6a48');
    }
    for (let x = start + 2; x < end; x += 18) {
      rect(ctx, x, GROUND_Y - 11, 4, 15, '#633947');
      rect(ctx, x, GROUND_Y - 11, 3, 14, '#a85c3f');
      rect(ctx, x, GROUND_Y - 11, 1, 13, '#e59859');
      rect(ctx, x, GROUND_Y - 11, 4, 2, season.snow ? '#ffffff' : '#ffd88d');
      rect(ctx, x + 1, GROUND_Y - 7, 1, 1, '#683845');
    }
  }
};
