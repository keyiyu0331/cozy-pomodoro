import { useEffect, useRef } from 'react';
import { spaceTitle } from '../lib/spaceTitle';
import { drawHills } from '../scene/layers/hills';
import { drawSky } from '../scene/layers/sky';
import { useTimeOfDay } from '../scene/sceneHooks';
import { getSceneTheme } from '../scene/themeConfig';
import { useSettingsStore } from '../state/settingsStore';
import { PixelIcon } from './PixelIcon';
import styles from './SpaceTitle.module.css';

export function SpaceTitle() {
  const title = useSettingsStore(spaceTitle);
  return (
    <span className={styles.title} title={title}>
      <PixelIcon name="tomato" size={40} />
      <span className={styles.text} dir="auto">{title}</span>
    </span>
  );
}

// Render the same sky and hills once per theme change, without another animation loop.
export function SpacePreview() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const theme = useSettingsStore(s => s.theme);
  const timeOfDay = useTimeOfDay();
  useEffect(() => {
    const ctx = canvas.current!.getContext('2d');
    if (!ctx) return;
    const scene = getSceneTheme({ ...theme, timeOfDay }, false);
    ctx.setTransform(1, 0, 0, 1, -48, -17);
    drawSky(ctx, scene, 0);
    drawHills(ctx, scene, 0);
  }, [theme, timeOfDay]);

  return (
    <output className={styles.preview} aria-label="Title preview">
      <canvas ref={canvas} width={228} height={58} aria-hidden="true" />
      <SpaceTitle />
    </output>
  );
}
