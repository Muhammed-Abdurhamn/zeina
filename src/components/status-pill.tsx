import { Text, View } from 'react-native';

type Props = {
  label: string;
  /** nude = Paid/Pending, white = Confirmed, caramel = call to action (Pay deposit). */
  tone?: 'nude' | 'white' | 'caramel';
};

const FILL = { nude: 'bg-nude', white: 'bg-white', caramel: 'bg-caramel' };
const DOT = { nude: 'bg-caramel-dark', white: 'bg-caramel', caramel: 'bg-white' };
const TEXT = { nude: 'text-caramel-dark', white: 'text-caramel', caramel: 'text-white' };

// Figma "V3 / Status pill": 6pt dot + label on a 32pt pill.
export function StatusPill({ label, tone = 'nude' }: Props) {
  return (
    <View className={`flex-row items-center gap-[6px] rounded-full px-3 py-[7px] ${FILL[tone]}`}>
      <View className={`h-[6px] w-[6px] rounded-full ${DOT[tone]}`} />
      <Text className={`font-outfit-medium text-label-s ${TEXT[tone]}`}>{label}</Text>
    </View>
  );
}
