// Ziena design tokens (Figma "V3 · Caramel/Gold"). Single source of truth:
// tailwind.config.ts turns these into classes (bg-caramel, font-outfit-medium, text-label-s).
// Import from here only where a prop needs a raw value (e.g. expo-image tintColor).

export const Colors = {
  cocoa: '#3b2a1f',
  cocoaSoft: '#8a7465',
  caramel: '#b9845a',
  caramelDark: '#9a6a43',
  sand: '#e7c9af',
  nude: '#f4e2d4',
  cream: '#fbf4ee',
  white: '#ffffff',
  line: '#eedccd',
  gold: '#e8ab62', // stylist avatar gradient end
} as const;

// Keys = names registered with useFonts in src/app/_layout.tsx.
export const Fonts = {
  outfit: 'Outfit_400Regular',
  outfitMedium: 'Outfit_500Medium',
  outfitSemibold: 'Outfit_600SemiBold',
  jakartaSemibold: 'PlusJakartaSans_600SemiBold',
} as const;

// [fontSize, lineHeight, letterSpacing?] — Figma text styles.
export const TextStyles = {
  display: [32, 38, -0.5],
  title: [24, 30, -0.3],
  heading: [18, 24],
  price: [18, 22],
  body: [14, 20],
  bodyS: [12, 17],
  label: [14, 18],
  labelS: [12, 16],
  labelL: [15, 20],
} as const;
