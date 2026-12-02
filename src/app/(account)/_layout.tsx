import { Redirect, Stack } from 'expo-router';

import { Colors } from '@/constants/theme';
import { useSession } from '@/hooks/use-session';

// Flow 06: wallet → qr, notifications, help, language. Pushed over the tabs, no tab bar.
export default function AccountLayout() {
  if (!useSession().user) return <Redirect href="/welcome" />;
  return (
    <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: Colors.white } }}>
      <Stack.Screen name="qr" options={{ animation: 'fade' }} />
    </Stack>
  );
}
