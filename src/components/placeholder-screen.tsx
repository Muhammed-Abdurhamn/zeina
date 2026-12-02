import { Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

// ponytail: stand-in for tab screens until their Figma flows are built.
export function PlaceholderScreen({ title }: { title: string }) {
  const { top } = useSafeAreaInsets();

  return (
    <View className="flex-1 gap-2 bg-white px-4" style={{ paddingTop: top + 16 }}>
      <Text className="font-outfit-semibold text-title text-cocoa">{title}</Text>
      <Text className="font-outfit text-body text-cocoa-soft">Coming soon</Text>
    </View>
  );
}
