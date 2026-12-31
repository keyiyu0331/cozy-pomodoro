import type { Settings } from '../types';

export const SPACE_PRESETS = [
  'Cozy Corner', 'Cozy Space', 'Little World', 'Happy Place', 'Hideaway',
  'Cottage', 'Cozy Cabin', 'Lakeside', 'Garden', 'Little Haven',
  'Focus Space', 'Study Nook', 'Focus Garden', 'Cozy Desk',
];

type TitleSettings = Pick<Settings, 'displayName' | 'spacePreset' | 'customSpaceName'>;

export function spaceTitle({ displayName, spacePreset, customSpaceName }: TitleSettings): string {
  const name = typeof displayName === 'string' ? displayName.trim() : '';
  if (!name) return 'Cozy Pomodoro';

  const custom = spacePreset === 'Custom' && typeof customSpaceName === 'string' ? customSpaceName.trim() : '';
  const space = custom || (SPACE_PRESETS.includes(spacePreset) ? spacePreset : SPACE_PRESETS[0]);
  return /\p{Script=Han}/u.test(space) ? `${name}的${space}` : `${name}'s ${space}`;
}
