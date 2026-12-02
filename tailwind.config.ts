import type { Config } from 'tailwindcss';

import { Colors, Fonts, TextStyles } from './src/constants/theme';

// cocoaSoft -> cocoa-soft
const kebab = <T extends object>(o: T) =>
  Object.fromEntries(
    Object.entries(o).map(([k, v]) => [k.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`), v])
  );

export default {
  content: ['./src/**/*.{ts,tsx}'],
  // Light-only app. 'class' stops NativeWind's web runtime throwing when the color scheme is set.
  darkMode: 'class',
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: kebab(Colors),
      fontFamily: kebab(Object.fromEntries(Object.entries(Fonts).map(([k, v]) => [k, [v]]))),
      fontSize: kebab(
        Object.fromEntries(
          Object.entries(TextStyles).map(([k, [size, lineHeight, letterSpacing = 0]]) => [
            k,
            [`${size}px`, { lineHeight: `${lineHeight}px`, letterSpacing: `${letterSpacing}px` }],
          ])
        )
      ),
    },
  },
} satisfies Config;
