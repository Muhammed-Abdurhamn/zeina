import { I18nManager, Platform } from 'react-native';

import { set as dbSet } from '@/data/db';
import { createStore } from '@/hooks/create-store';
import { ar, arNames } from '@/i18n/ar';
import { en } from '@/i18n/en';

// Two locales, persisted in db.session. Only Home, tabs, Profile and Language are translated.
export type Locale = 'en' | 'ar';
export type TKey = keyof typeof en;

const dict = { en, ar };
const locale = createStore({ locale: 'en' as Locale });

// Named `useX` so React Compiler treats it as a hook.
export const useLocale = locale.use;
export const getLocale = () => locale.get().locale;

export function setLocale(l: Locale) {
  locale.set({ locale: l });
  dbSet('session', { locale: l });
  const isAr = l === 'ar';
  if (Platform.OS === 'web') {
    document.documentElement.dir = isAr ? 'rtl' : 'ltr';
  } else {
    // ponytail: native direction only flips after a restart (I18nManager caches it).
    I18nManager.allowRTL(true);
    I18nManager.forceRTL(isAr);
  }
}

/** t('home.hi', 'Nour') → "Hi Nour" / "يا نور". `{n}` is the single placeholder. */
export const t = (key: TKey, n?: string | number) =>
  (dict[getLocale()][key] ?? en[key]).replace('{n}', n === undefined ? '' : String(n));

/** 1340 → "1,340" / "١٬٣٤٠". */
export const num = (n: number) => n.toLocaleString(getLocale() === 'ar' ? 'ar-EG' : 'en-US');

/** Price in the active locale: "EGP 700" / "٧٠٠ ج.م". */
export const egp = (n: number) => (getLocale() === 'ar' ? `${num(n)} ج.م` : `EGP ${num(n)}`);

/** Proper nouns / db values with an Arabic form in ar.ts; English otherwise. */
export const name = (key: string, fallback = key) => (getLocale() === 'ar' ? (arNames[key] ?? fallback) : fallback);

/** Subscribes the component to locale changes and hands back the helpers. */
export function useT() {
  const { locale: current } = useLocale();
  return { t, num, egp, name, locale: current, isAr: current === 'ar' };
}
