import { Text, TextInput, type TextInputProps, View } from 'react-native';

import { Colors } from '@/constants/theme';

// Labelled cream input used by the small CRUD forms (child, board, ticket, profile).
export function Field({ label, multiline, ...props }: TextInputProps & { label: string }) {
  return (
    <View className="gap-[6px]">
      <Text className="font-outfit-medium text-label-s text-cocoa-soft">{label}</Text>
      <TextInput
        placeholderTextColor={Colors.cocoaSoft}
        multiline={multiline}
        className={`rounded-[24px] bg-cream px-[18px] font-outfit-medium text-label text-cocoa ${multiline ? 'min-h-[110px] py-4' : 'h-14'}`}
        style={multiline ? { textAlignVertical: 'top' } : undefined}
        {...props}
      />
    </View>
  );
}
