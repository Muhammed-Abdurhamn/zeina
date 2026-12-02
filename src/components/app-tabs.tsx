import { Image } from 'expo-image';
import { TabList, TabSlot, TabTrigger, Tabs } from 'expo-router/ui';
import type { ComponentProps } from 'react';
import { Pressable, Text, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Colors } from '@/constants/theme';
import { useT } from '@/i18n';

// Figma "V3 / Bottom Bar". Icon sizes = each SVG's own size inside a 22pt box.
// `active` = same glyph, caramel, stroke 2.4 (vs 1.8), viewBox padded 0.3pt so the thicker stroke isn't clipped.
const TABS = [
  { name: 'home', href: '/home', label: 'tab.home', icon: require('@/assets/images/tabIcons/home.svg'), active: require('@/assets/images/tabIcons/home-active.svg'), w: 18.3, h: 18.3 },
  { name: 'explore', href: '/explore', label: 'tab.explore', icon: require('@/assets/images/tabIcons/explore.svg'), active: require('@/assets/images/tabIcons/explore-active.svg'), w: 16.47, h: 16.47 },
  { name: 'bookings', href: '/bookings', label: 'tab.bookings', icon: require('@/assets/images/tabIcons/bookings.svg'), active: require('@/assets/images/tabIcons/bookings-active.svg'), w: 18.3, h: 18.3 },
  { name: 'saved', href: '/saved', label: 'tab.saved', icon: require('@/assets/images/tabIcons/saved.svg'), active: require('@/assets/images/tabIcons/saved-active.svg'), w: 19.83, h: 17.14 },
  { name: 'profile', href: '/profile', label: 'tab.profile', icon: require('@/assets/images/tabIcons/profile.svg'), active: require('@/assets/images/tabIcons/profile-active.svg'), w: 16.47, h: 17.38 },
] as const;

type Tab = (typeof TABS)[number];

// Motion: quiet. The white disc fades in behind the active icon and rises 4pt, the bold caramel
// glyph crosses over the cream one, labels brighten. Pressing squishes the tab a touch.
const DISC = 40;
const LIFT = -4;
const EASE = { transitionDuration: 220, transitionTimingFunction: 'ease-out' } as const;

export function AppTabs() {
  const insets = useSafeAreaInsets();

  return (
    <Tabs>
      <TabSlot style={{ flex: 1 }} />
      <TabList asChild>
        <View
          className="flex-row rounded-t-[32px] bg-caramel px-3 pt-[10px]"
          style={{ paddingBottom: Math.max(insets.bottom, 10) }}>
          {TABS.map((tab) => (
            <TabTrigger key={tab.name} name={tab.name} href={tab.href} asChild>
              <TabButton tab={tab} />
            </TabTrigger>
          ))}
        </View>
      </TabList>
    </Tabs>
  );
}

// TabTrigger (asChild) injects isFocused, press handlers and style={{ flexDirection: 'row' }},
// so the column layout lives on the inner view where that style can't override it.
function TabButton({
  tab,
  isFocused = false,
  onPressIn,
  onPressOut,
  ...props
}: ComponentProps<typeof Pressable> & { tab: Tab; isFocused?: boolean }) {
  const { t } = useT();
  const press = useSharedValue(1);
  const pressStyle = useAnimatedStyle(() => ({ transform: [{ scale: press.get() }] }));

  return (
    <Pressable
      {...props}
      accessibilityRole="tab"
      accessibilityState={{ selected: isFocused }}
      onPressIn={(e) => {
        press.set(withTiming(0.94, { duration: 90 }));
        onPressIn?.(e);
      }}
      onPressOut={(e) => {
        press.set(withTiming(1, { duration: 160 }));
        onPressOut?.(e);
      }}
      className="flex-1">
      <Animated.View style={[styles.column, pressStyle]}>
        <Animated.View
          style={[
            styles.box,
            EASE,
            { transitionProperty: 'transform', transform: [{ translateY: isFocused ? LIFT : 0 }] },
          ]}>
          <Animated.View
            style={[styles.disc, EASE, { transitionProperty: 'opacity', opacity: isFocused ? 1 : 0 }]}
          />
          {/* Cream glyph underneath; bold caramel copy fades in on top. */}
          <View style={{ width: tab.w, height: tab.h }}>
            <Image source={tab.icon} tintColor={Colors.cream} style={styles.fill} />
            <Animated.View style={[styles.fill, EASE, { transitionProperty: 'opacity', opacity: isFocused ? 1 : 0 }]}>
              <Image source={tab.active} style={styles.bold} />
            </Animated.View>
          </View>
        </Animated.View>
        <Animated.View style={[EASE, { transitionProperty: 'opacity', opacity: isFocused ? 1 : 0.7 }]}>
          <Text className={`font-outfit-medium text-label-s ${isFocused ? 'text-white' : 'text-cream'}`}>
            {t(tab.label)}
          </Text>
        </Animated.View>
      </Animated.View>
    </Pressable>
  );
}

// Plain style objects: className isn't applied to Reanimated's Animated.View.
const styles = {
  column: { flex: 1, alignItems: 'center', gap: 4 },
  box: { width: DISC, height: DISC, alignItems: 'center', justifyContent: 'center' },
  disc: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, borderRadius: DISC / 2, backgroundColor: Colors.white },
  fill: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 },
  bold: { position: 'absolute', top: -0.3, left: -0.3, right: -0.3, bottom: -0.3 },
} as const;
