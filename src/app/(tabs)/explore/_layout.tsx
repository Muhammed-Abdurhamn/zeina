import { Stack } from 'expo-router';

import { Colors } from '@/constants/theme';

// Explore tab keeps its own stack so Last-minute opens with the tab bar still showing.
export default function ExploreLayout() {
  return <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: Colors.white } }} />;
}
