import { Image } from 'expo-image';
import { View } from 'react-native';

// Figma icons: [svg, glyph width, glyph height, box size]. The glyph renders at the SVG's own size,
// centered in the Figma icon box, so layout gaps match the design.
const ICONS = {
  'arrow-right-18': [require('@/assets/images/icons/arrow-right-18.svg'), 12.3, 10.8, 18],
  'arrow-right-26': [require('@/assets/images/icons/arrow-right-26.svg'), 16.97, 14.8, 26],
  'bell-20': [require('@/assets/images/icons/bell-20.svg'), 16.8, 18.47, 20],
  'bolt-18': [require('@/assets/images/icons/bolt-18.svg'), 12.6, 15.6, 18],
  'calendar-15': [require('@/assets/images/icons/calendar-15.svg'), 13.05, 13.05, 15],
  'calendar-20': [require('@/assets/images/icons/calendar-20.svg'), 18, 18, 20],
  'camera-18': [require('@/assets/images/icons/camera-18.svg'), 13.8, 12.3, 18],
  'camera-24': [require('@/assets/images/icons/camera-24.svg'), 20, 18, 24],
  'card-20': [require('@/assets/images/icons/card-20.svg'), 20, 16, 20],
  'chat-24': [require('@/assets/images/icons/chat-24.svg'), 20, 20, 24],
  'check-14': [require('@/assets/images/icons/check-14.svg'), 10.55, 7.63, 14],
  'check-16': [require('@/assets/images/icons/check-16.svg'), 11.8, 8.47, 16],
  'check-40': [require('@/assets/images/icons/check-40.svg'), 28, 20, 40],
  'chevron-down': [require('@/assets/images/icons/chevron-down.svg'), 11.8, 6.8, 20],
  'chevron-left': [require('@/assets/images/icons/chevron-left.svg'), 6.8, 11.8, 20],
  'chevron-right': [require('@/assets/images/icons/chevron-right.svg'), 6.8, 11.8, 20],
  'clock-18': [require('@/assets/images/icons/clock-18.svg'), 15.3, 15.3, 18],
  'dots-20': [require('@/assets/images/icons/dots-20.svg'), 16, 16, 20],
  'flag-20': [require('@/assets/images/icons/flag-20.svg'), 14, 18, 20],
  'gift-20': [require('@/assets/images/icons/gift-20.svg'), 18, 18, 20],
  'gift-24': [require('@/assets/images/icons/gift-24.svg'), 20, 20, 24],
  'globe-16': [require('@/assets/images/icons/globe-16.svg'), 13.8, 13.8, 16],
  'globe-18': [require('@/assets/images/icons/globe-18.svg'), 15.3, 15.3, 18],
  'heart-16': [require('@/assets/images/icons/heart-16.svg'), 14.91, 12.96, 16],
  'heart-16-filled': [require('@/assets/images/icons/heart-16-filled.svg'), 14.91, 12.96, 16],
  'heart-18': [require('@/assets/images/icons/heart-18.svg'), 16.55, 14.35, 18],
  'heart-18-filled': [require('@/assets/images/icons/heart-18-filled.svg'), 16.55, 14.35, 18],
  'home-15': [require('@/assets/images/icons/home-15.svg'), 13.05, 13.05, 15],
  'home-18': [require('@/assets/images/icons/home-18.svg'), 15.3, 15.3, 18],
  'home2-15': [require('@/assets/images/icons/home2-15.svg'), 13.05, 13.05, 15],
  'info-16': [require('@/assets/images/icons/info-16.svg'), 14, 14, 16],
  'kid-18': [require('@/assets/images/icons/kid-18.svg'), 10.8, 15.3, 18],
  'kid-24': [require('@/assets/images/icons/kid-24.svg'), 13.8, 19.8, 24],
  'list-14': [require('@/assets/images/icons/list-14.svg'), 12.3, 8.8, 14],
  'logo-mark': [require('@/assets/images/icons/logo-mark.svg'), 67.2, 67.2, 67.2],
  'map-14': [require('@/assets/images/icons/map-14.svg'), 12.3, 11.13, 14],
  'map-24': [require('@/assets/images/icons/map-24.svg'), 20, 20, 24],
  'minus-16': [require('@/assets/images/icons/minus-16.svg'), 12, 12, 16],
  'phone-18': [require('@/assets/images/icons/phone-18.svg'), 10.8, 16.8, 18],
  'phone-20': [require('@/assets/images/icons/phone-20.svg'), 11.8, 18.47, 20],
  'pin-20': [require('@/assets/images/icons/pin-20.svg'), 13.47, 17.63, 20],
  'plus-16': [require('@/assets/images/icons/plus-16.svg'), 11.13, 11.13, 16],
  'qr-22': [require('@/assets/images/icons/qr-22.svg'), 18, 18, 22],
  'qr-40': [require('@/assets/images/icons/qr-40.svg'), 32, 32, 40],
  'ring-18': [require('@/assets/images/icons/ring-18.svg'), 10.8, 16.05, 18],
  'ring-24': [require('@/assets/images/icons/ring-24.svg'), 13.8, 20.8, 24],
  'scissors-18': [require('@/assets/images/icons/scissors-18.svg'), 14.55, 15.3, 18],
  'scissors-24': [require('@/assets/images/icons/scissors-24.svg'), 18.8, 19.8, 24],
  'search-18': [require('@/assets/images/icons/search-18.svg'), 13.8, 13.8, 18],
  'search-20': [require('@/assets/images/icons/search-20.svg'), 15.13, 15.13, 20],
  'share-24': [require('@/assets/images/icons/share-24.svg'), 18, 20, 24],
  'shield-12': [require('@/assets/images/icons/shield-12.svg'), 9.8, 10.8, 12],
  'shield-18': [require('@/assets/images/icons/shield-18.svg'), 13.8, 15.3, 18],
  'shield-20': [require('@/assets/images/icons/shield-20.svg'), 15.13, 16.8, 20],
  'sliders-15': [require('@/assets/images/icons/sliders-15.svg'), 11.8, 11.8, 15],
  'sliders-20': [require('@/assets/images/icons/sliders-20.svg'), 15.13, 15.13, 20],
  'sparkle-18': [require('@/assets/images/icons/sparkle-18.svg'), 14.33, 15.6, 18],
  'sparkle-24': [require('@/assets/images/icons/sparkle-24.svg'), 18.5, 20.2, 24],
  'star-13': [require('@/assets/images/icons/star-13.svg'), 11.55, 11.12, 13],
  'star-15': [require('@/assets/images/icons/star-15.svg'), 13.05, 12.55, 15],
  'star-18-fill': [require('@/assets/images/icons/star-18-fill.svg'), 15.6, 15.02, 18],
  'star-20': [require('@/assets/images/icons/star-20.svg'), 17, 16.4, 20],
  'sun-20': [require('@/assets/images/icons/sun-20.svg'), 16, 16, 20],
  'star-28': [require('@/assets/images/icons/star-28.svg'), 24, 23.1, 28],
  'tag-18': [require('@/assets/images/icons/tag-18.svg'), 15.3, 15.3, 18],
  'upload-20': [require('@/assets/images/icons/upload-20.svg'), 16, 16, 20],
  'user-20': [require('@/assets/images/icons/user-20.svg'), 14, 16, 20],
  'users-20': [require('@/assets/images/icons/users-20.svg'), 20, 16, 20],
  'users-24': [require('@/assets/images/icons/users-24.svg'), 22, 18, 24],
  'x-16': [require('@/assets/images/icons/x-16.svg'), 9.8, 9.8, 16],
} as const;

export type IconName = keyof typeof ICONS;

/** `color` recolors the stroke; omit it to keep the SVG's own Figma color. */
export function Icon({ name, color }: { name: IconName; color?: string }) {
  const [source, width, height, box] = ICONS[name];

  return (
    <View className="items-center justify-center" style={{ width: box, height: box }}>
      <Image source={source} tintColor={color} style={{ width, height }} />
    </View>
  );
}
