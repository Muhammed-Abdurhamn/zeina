import { Redirect, Stack } from 'expo-router';

import { Colors } from '@/constants/theme';
import { useSession } from '@/hooks/use-session';

// Flow 03: provider → service → book → details → review → sent. No tab bar.
export default function BookingLayout() {
  if (!useSession().user) return <Redirect href="/welcome" />;
  return (
    <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: Colors.white } }}>
      <Stack.Screen name="sent" options={{ animation: 'fade', gestureEnabled: false }} />
    </Stack>
  );
}
