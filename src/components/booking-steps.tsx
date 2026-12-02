import { Text, View } from 'react-native';

const STEPS = ['Services', 'Time', 'Details', 'Pay'];

// Figma 4-step progress under the booking headers. `current` = index of the active step.
export function BookingSteps({ current }: { current: number }) {
  return (
    <View className="flex-row gap-[10px] px-5 pb-4">
      {STEPS.map((s, i) => (
        <View key={s} className="flex-1 gap-[10px]">
          <View className={`h-[7px] rounded-full ${i <= current ? 'bg-caramel' : 'bg-nude'}`} />
          <Text
            className={`font-outfit text-label ${i === current ? 'text-caramel' : i < current ? 'text-cocoa' : 'text-cocoa-soft'}`}>
            {s}
          </Text>
        </View>
      ))}
    </View>
  );
}
