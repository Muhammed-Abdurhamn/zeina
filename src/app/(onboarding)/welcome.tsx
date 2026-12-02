import { Image } from 'expo-image';
import { router } from 'expo-router';
import { Pressable, Text, View } from 'react-native';

import { Icon } from '@/components/icon';
import { Screen } from '@/components/screen';

// Figma "V3 · Welcome". Collage keeps Figma's absolute layout (390×440 artboard).
export default function WelcomeRoute() {
  return (
    <Screen>
      <View className="h-[440px] w-[390px] self-center">
        <Image
          source={require('@/assets/images/photos/bridal.jpg')}
          contentFit="cover"
          style={{ position: 'absolute', left: 28, top: 50, width: 160, height: 300, borderRadius: 999 }}
        />
        <Image
          source={require('@/assets/images/photos/makeup.jpg')}
          contentFit="cover"
          style={{ position: 'absolute', left: 206, top: 20, width: 150, height: 150, borderRadius: 999 }}
        />
        <Image
          source={require('@/assets/images/photos/salon.jpg')}
          contentFit="cover"
          style={{ position: 'absolute', left: 222, top: 196, width: 138, height: 138, borderRadius: 999 }}
        />
        <Image
          source={require('@/assets/images/icons/dot-18.svg')}
          style={{ position: 'absolute', left: 190, top: 360, width: 18, height: 18 }}
        />
        <Image
          source={require('@/assets/images/icons/dot-10.svg')}
          style={{ position: 'absolute', left: 360, top: 150, width: 10, height: 10 }}
        />
      </View>

      <View className="flex-1 items-center gap-3 px-[30px] pt-4">
        <Text className="text-center font-outfit-semibold text-display text-cocoa">
          Welcome to <Text className="text-caramel">Ziena</Text>
        </Text>
        <Text className="text-center font-outfit text-body text-cocoa-soft">
          {'Discover your beauty identity & book\nthe best artists near you'}
        </Text>
      </View>

      <View className="items-center pb-[26px]">
        <Pressable
          onPress={() => router.push('/sign-up')}
          accessibilityRole="button"
          accessibilityLabel="Get started"
          className="h-[104px] w-[104px] items-center justify-center rounded-full bg-nude active:opacity-70">
          <View className="h-[72px] w-[72px] items-center justify-center rounded-full bg-sand">
            <Icon name="arrow-right-26" />
          </View>
        </Pressable>
      </View>
    </Screen>
  );
}
