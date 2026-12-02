import { Redirect } from 'expo-router';

import { AppTabs } from '@/components/app-tabs';
import { useSession } from '@/hooks/use-session';

export default function TabsLayout() {
  // Session is memory-only, so a reload or deep link with no user goes back to onboarding.
  if (!useSession().user) return <Redirect href="/welcome" />;
  return <AppTabs />;
}
