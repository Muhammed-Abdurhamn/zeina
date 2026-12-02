import { Text, View } from 'react-native';

import { Icon } from '@/components/icon';

export type TimelineStep = { title: string; sub: string; state: 'done' | 'now' | 'todo' };

// Figma vertical status timeline (Request sent / Booking detail): 44pt discs joined by a nude rail.
export function Timeline({ steps }: { steps: TimelineStep[] }) {
  return (
    <View className="w-full rounded-[28px] bg-cream p-6">
      {steps.map((s, i) => (
        <View key={s.title} className="flex-row gap-4">
          <View className="items-center">
            <View
              className={`h-11 w-11 items-center justify-center rounded-full ${
                s.state === 'done' ? 'bg-caramel' : s.state === 'now' ? 'bg-sand' : 'bg-nude'
              }`}>
              {s.state === 'done' && <Icon name="check-14" />}
            </View>
            {i < steps.length - 1 && <View className="w-[2px] flex-1 bg-nude" />}
          </View>
          <View className={i < steps.length - 1 ? 'pb-6' : ''}>
            <Text className={`font-outfit-medium text-heading ${s.state === 'todo' ? 'text-cocoa-soft' : 'text-cocoa'}`}>
              {s.title}
            </Text>
            <Text className="font-outfit text-body text-cocoa-soft">{s.sub}</Text>
          </View>
        </View>
      ))}
    </View>
  );
}
