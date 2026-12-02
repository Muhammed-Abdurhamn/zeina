import { Redirect, Stack } from 'expo-router';

import { Colors } from '@/constants/theme';
import { useSession } from '@/hooks/use-session';

// Flow 05: wedding planner, beauty team, kids & family, style assistant. No tab bar.
export default function ExperiencesLayout() {
  if (!useSession().user) return <Redirect href="/welcome" />;
  return <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: Colors.white } }} />;
}
