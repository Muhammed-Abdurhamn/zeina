import { Image } from 'expo-image';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, Text, TextInput, View } from 'react-native';

import { FooterBar } from '@/components/footer-bar';
import { Header } from '@/components/header';
import { Icon } from '@/components/icon';
import { Screen } from '@/components/screen';
import { Colors } from '@/constants/theme';
import { bookingTitle, provider } from '@/data/db';
import { photo } from '@/data/photos';
import { addReview, dateLabel, useSession } from '@/hooks/use-session';

const LABELS = ['Poor', 'Okay', 'Good', 'Great', 'Loved it!'];
const CRITERIA = ['Service quality', 'Professionalism', 'Punctuality', 'Value for money'];
// ponytail: no image picker; the two sample photos stand in for the user's uploads.
const SAMPLE_PHOTOS = ['salon', 'bridal'];
const STARS = [1, 2, 3, 4, 5];

// Figma "V3 · Rate your visit" (from screenshot).
export default function RateScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { bookings } = useSession();
  const bk = bookings.find((b) => b.id === id) ?? bookings.find((b) => b.status === 'completed') ?? bookings[0];
  const PROVIDER = provider(bk.providerId);
  const [rating, setRating] = useState(5);
  const [scores, setScores] = useState<Record<string, number>>({ ...Object.fromEntries(CRITERIA.map((c) => [c, 5])), Punctuality: 4 });
  const [text, setText] = useState(
    'Layla nailed the waves from my reference photos and they lasted all night. Calm, on time — booking again!'
  );

  // Deep links land here with no history: fall back to the Bookings tab.
  const done = () => (router.canGoBack() ? router.back() : router.navigate('/bookings'));
  const post = () => {
    addReview({ id: `rv-${bk.id}`, bookingId: bk.id, providerId: bk.providerId, rating, scores, text, photos: SAMPLE_PHOTOS, date: dateLabel() });
    done();
  };

  return (
    <Screen tab>
      <Header
        title="Rate your visit"
        right={
          <Pressable onPress={done} hitSlop={8} className="active:opacity-70">
            <Text className="font-outfit-medium text-label-l text-caramel">Skip</Text>
          </Pressable>
        }
      />
      <ScrollView contentContainerClassName="gap-5 px-5 pb-6" showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
        <Image
          source={photo(PROVIDER.photo)}
          contentFit="cover"
          style={{ width: 220, height: 260, alignSelf: 'center', borderTopLeftRadius: 110, borderTopRightRadius: 110, borderBottomLeftRadius: 36, borderBottomRightRadius: 36 }}
        />
        <View className="items-center gap-[6px]">
          <Text className="text-center font-outfit-semibold text-title text-cocoa">How was {PROVIDER.name}?</Text>
          <Text className="font-outfit text-label-l text-cocoa-soft">
            {bookingTitle(bk)} · {bk.date}
          </Text>
        </View>

        <View className="items-center gap-3">
          <View className="flex-row gap-3" accessibilityRole="radiogroup">
            {STARS.map((n) => (
              <Pressable
                key={n}
                onPress={() => setRating(n)}
                hitSlop={4}
                accessibilityRole="radio"
                accessibilityLabel={`${n} stars`}
                accessibilityState={{ selected: rating === n }}
                className="p-2 active:opacity-70">
                <Icon name="star-28" color={n <= rating ? Colors.caramel : Colors.nude} />
              </Pressable>
            ))}
          </View>
          <Text className="font-outfit-semibold text-title text-caramel">{LABELS[rating - 1]}</Text>
        </View>

        <View className="gap-5 rounded-[28px] bg-cream px-5 py-6">
          {CRITERIA.map((c) => (
            <View key={c} className="flex-row items-center justify-between">
              <Text className="font-outfit-medium text-heading text-cocoa">{c}</Text>
              <View className="flex-row gap-1">
                {STARS.map((n) => (
                  <Pressable
                    key={n}
                    onPress={() => setScores((s) => ({ ...s, [c]: n }))}
                    hitSlop={4}
                    accessibilityRole="radio"
                    accessibilityLabel={`${c} ${n} stars`}
                    accessibilityState={{ selected: scores[c] === n }}
                    className="active:opacity-70">
                    <Icon name="star-18-fill" color={n <= scores[c] ? Colors.sand : Colors.nude} />
                  </Pressable>
                ))}
              </View>
            </View>
          ))}
        </View>

        <TextInput
          value={text}
          onChangeText={setText}
          multiline
          placeholder="Tell others about your visit"
          placeholderTextColor={Colors.cocoaSoft}
          className="min-h-[120px] rounded-[28px] border-[1.4px] border-caramel bg-cream px-6 py-5 font-outfit text-heading text-cocoa"
          style={{ textAlignVertical: 'top', lineHeight: 26 }}
        />

        <View className="flex-row gap-3">
          {SAMPLE_PHOTOS.map((k) => (
            <Image
              key={k}
              source={photo(k)}
              contentFit="cover"
              style={{ width: 72, height: 88, borderTopLeftRadius: 36, borderTopRightRadius: 36, borderBottomLeftRadius: 18, borderBottomRightRadius: 18 }}
            />
          ))}
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Add photo"
            className="h-[88px] w-[72px] items-center justify-center gap-1 rounded-full border-[1.4px] border-dashed border-sand active:opacity-70">
            <Icon name="camera-18" />
            <Text className="font-outfit-medium text-label text-caramel">Add</Text>
          </Pressable>
        </View>

        <View className="flex-row items-center gap-[10px]">
          <Icon name="shield-20" />
          <Text className="flex-1 font-outfit text-body text-cocoa-soft">Verified review — only customers with completed bookings</Text>
        </View>
      </ScrollView>
      <FooterBar title={`${rating.toFixed(1)} ★`} subtitle="Your overall rating" action="Post review" onPress={post} />
    </Screen>
  );
}
