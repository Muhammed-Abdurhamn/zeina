import { Platform, Pressable, Text, View } from 'react-native';

import { Header } from '@/components/header';
import { Icon } from '@/components/icon';
import { Screen } from '@/components/screen';
import { Colors } from '@/constants/theme';
import { type Locale, setLocale, useT } from '@/i18n';

const OPTIONS: { id: Locale; key: 'lang.en' | 'lang.ar' }[] = [
  { id: 'en', key: 'lang.en' },
  { id: 'ar', key: 'lang.ar' },
];

// Language picker: two radio rows. Web flips direction at once; native needs a restart (ponytail).
export default function LanguageScreen() {
  const { t, locale } = useT();

  return (
    <Screen>
      <Header title={t('lang.title')} />
      <View className="gap-3 px-5 pt-2">
        {OPTIONS.map((o) => {
          const active = locale === o.id;
          return (
            <Pressable
              key={o.id}
              onPress={() => setLocale(o.id)}
              accessibilityRole="radio"
              accessibilityState={{ checked: active }}
              className={`flex-row items-center gap-3 rounded-[28px] px-5 py-[18px] active:opacity-70 ${active ? 'bg-nude' : 'bg-cream'}`}>
              <Icon name="globe-18" />
              <Text className="flex-1 font-outfit-medium text-label-l text-cocoa">{t(o.key)}</Text>
              <View
                className={`h-[22px] w-[22px] items-center justify-center rounded-full border-2 ${active ? 'border-caramel bg-caramel' : 'border-sand bg-white'}`}>
                {active && <Icon name="check-14" color={Colors.white} />}
              </View>
            </Pressable>
          );
        })}
        {Platform.OS !== 'web' && (
          <View className="flex-row items-center gap-2 px-2 pt-2">
            <Icon name="info-16" />
            <Text className="flex-1 font-outfit text-body-s text-cocoa-soft">{t('lang.note')}</Text>
          </View>
        )}
      </View>
    </Screen>
  );
}
