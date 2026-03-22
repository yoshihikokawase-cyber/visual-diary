import { MoodColor } from './types';

export const moodPalette: { key: MoodColor; label: string; hex: string }[] = [
  { key: 'blush', label: 'Blush', hex: '#F5C7D3' },
  { key: 'cream', label: 'Cream', hex: '#F4E8C1' },
  { key: 'mint', label: 'Mint', hex: '#D7EEDF' },
  { key: 'sky', label: 'Sky', hex: '#D8E7F7' },
  { key: 'lavender', label: 'Lavender', hex: '#E4DDF4' },
  { key: 'bluegray', label: 'Blue Gray', hex: '#C7D1DB' },
  { key: 'peach', label: 'Peach', hex: '#F8D7C4' }
];

export const colorMap = Object.fromEntries(moodPalette.map((c) => [c.key, c.hex]));
