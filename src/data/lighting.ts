import type { LightingPreset } from '../types';

export const LIGHTING_PRESETS: LightingPreset[] = [
  {
    id: 'day',
    labelFa: 'روز طبیعی',
    descriptionFa: 'نور متعادل از پنجره، مناسب بررسی رنگ‌ها',
    ambientIntensity: 0.75,
    ambientColor: '#fff4e0',
    sunIntensity: 2.4,
    sunColor: '#ffedd0',
    sunPosition: [5, 8, 4],
    background: '#eaf0f2',
    windowColor: '#cfe8f5',
    exposure: 1.05,
    lampGlow: false,
  },
  {
    id: 'bright',
    labelFa: 'روز روشن',
    descriptionFa: 'نور زیاد و شفاف برای فضاهای کاری',
    ambientIntensity: 1.05,
    ambientColor: '#ffffff',
    sunIntensity: 3.2,
    sunColor: '#fff6e5',
    sunPosition: [3, 9, 6],
    background: '#f2f4f1',
    windowColor: '#e2f2fb',
    exposure: 1.18,
    lampGlow: false,
  },
  {
    id: 'evening',
    labelFa: 'غروب گرم',
    descriptionFa: 'نور طلایی ملایم، حس مهمان‌نوازی بیشتر',
    ambientIntensity: 0.5,
    ambientColor: '#ffd9b0',
    sunIntensity: 1.5,
    sunColor: '#ffb877',
    sunPosition: [-6, 4, 2],
    background: '#e8d5c3',
    windowColor: '#f7b879',
    exposure: 1.0,
    lampGlow: true,
  },
  {
    id: 'night',
    labelFa: 'شب',
    descriptionFa: 'نور کم و گرم چراغ‌ها برای استراحت',
    ambientIntensity: 0.22,
    ambientColor: '#8fa3c7',
    sunIntensity: 0.35,
    sunColor: '#9db4dd',
    sunPosition: [-4, 7, -2],
    background: '#232b3a',
    windowColor: '#2e3d5c',
    exposure: 0.92,
    lampGlow: true,
  },
];

export function getLightingPreset(id: LightingPreset['id']): LightingPreset {
  return LIGHTING_PRESETS.find((p) => p.id === id) ?? LIGHTING_PRESETS[0]!;
}
