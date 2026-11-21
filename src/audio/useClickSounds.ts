// Makes every button in the app play the button sound, with one listener on
// the whole page instead of a change to each button. A click anywhere is
// checked: did it land on (or inside) a <button> that is not disabled?
// Tick boxes, sliders, dropdowns and text boxes are not buttons, so they
// stay silent. Buttons added later get the sound without any extra code.

import { useEffect } from 'react';
import { useSettingsStore } from '../state/settingsStore';
import { clickSoundToPlay, playClick } from './clickSound';

/** Button sounds are quieter than the chime, which shares their volume slider. */
const CLICK_LEVEL = 0.6;

export function useClickSounds(): void {
  useEffect(() => {
    function onClick(event: MouseEvent): void {
      const target = event.target instanceof Element ? event.target : null;
      const button = target?.closest('button');
      if (!button || button.disabled) return;
      const settings = useSettingsStore.getState();
      const sound = clickSoundToPlay(settings.clickSound, settings.muted);
      if (sound) playClick(sound, settings.chimeVolume * CLICK_LEVEL);
    }
    document.addEventListener('click', onClick);
    return () => document.removeEventListener('click', onClick);
  }, []);
}
