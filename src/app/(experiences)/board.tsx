import { Image } from 'expo-image';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, Switch, Text, View } from 'react-native';

import { Button } from '@/components/button';
import { Field } from '@/components/field';
import { Header } from '@/components/header';
import { Icon } from '@/components/icon';
import { Screen } from '@/components/screen';
import { Colors } from '@/constants/theme';
import { type Board, get, insert, remove, uid, update } from '@/data/db';
import { photo, PHOTOS } from '@/data/photos';
import { toggle } from '@/hooks/use-filters';
import { userId } from '@/hooks/use-session';

// Pick from the bundled photo keys (ponytail: no image picker yet).
const PALETTE = ['bridal', 'makeup', 'salon', 'nails', 'spa', 'wedding-hero', 'kids-party'].filter((k) => k in PHOTOS);

// Inspiration board: create, rename, add/remove photos, share toggle, delete.
export default function BoardScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const existing = id ? get('boards', id) : undefined;
  const [title, setTitle] = useState(existing?.title ?? '');
  const [photos, setPhotos] = useState<string[]>(existing?.photos ?? []);
  const [shared, setShared] = useState(existing?.shared ?? false);

  const save = () => {
    const row: Board = {
      id: existing?.id ?? uid('b'),
      userId: userId(),
      title: title.trim() || 'Untitled board',
      saves: photos.length,
      shared,
      photos,
    };
    if (existing) update('boards', row.id, row);
    else insert('boards', row, 'start');
    router.back();
  };

  return (
    <Screen>
      <Header title={existing ? 'Edit board' : 'New board'} />
      <ScrollView contentContainerClassName="grow gap-5 px-5 pb-6" keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
        <Field label="Title" value={title} onChangeText={setTitle} placeholder="My Wedding Look" autoFocus={!existing} />

        <Text className="font-outfit-medium text-label-s text-cocoa-soft">Photos · tap to add or remove</Text>
        <View className="flex-row flex-wrap gap-3">
          {PALETTE.map((k) => {
            const on = photos.includes(k);
            return (
              <Pressable
                key={k}
                onPress={() => setPhotos((p) => toggle(p, k))}
                accessibilityRole="checkbox"
                accessibilityState={{ checked: on }}
                className="active:opacity-70">
                <Image source={photo(k)} contentFit="cover" style={{ width: 104, height: 124, borderRadius: 24, opacity: on ? 1 : 0.45 }} />
                {on && (
                  <View className="absolute right-2 top-2 h-7 w-7 items-center justify-center rounded-full bg-caramel">
                    <Icon name="check-14" />
                  </View>
                )}
              </Pressable>
            );
          })}
        </View>

        <View className="flex-row items-center gap-3 rounded-3xl bg-cream px-4 py-3">
          <View className="flex-1">
            <Text className="font-outfit-medium text-label text-cocoa">Shared board</Text>
            <Text className="font-outfit text-body-s text-cocoa-soft">Friends you invite can add saves.</Text>
          </View>
          <Switch value={shared} onValueChange={setShared} trackColor={{ true: Colors.caramel, false: Colors.sand }} thumbColor={Colors.white} />
        </View>

        <View className="flex-1" />
        <Button label={existing ? 'Save board' : 'Create board'} onPress={save} disabled={!title.trim() || photos.length === 0} />
        {existing && (
          <Button
            variant="outline"
            label="Delete board"
            onPress={() => {
              remove('boards', existing.id);
              router.back();
            }}
          />
        )}
      </ScrollView>
    </Screen>
  );
}
