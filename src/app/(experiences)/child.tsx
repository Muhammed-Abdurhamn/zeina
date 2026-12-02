import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Alert, Platform, ScrollView, Text, View } from 'react-native';

import { Button } from '@/components/button';
import { Field } from '@/components/field';
import { Header } from '@/components/header';
import { InitialsAvatar } from '@/components/initials-avatar';
import { Screen } from '@/components/screen';
import { type Child, get, insert, remove, uid, update } from '@/data/db';
import { initials } from '@/data/experiences';
import { userId } from '@/hooks/use-session';

// Add / edit / delete a child profile (Kids & family → Add child / tap a card).
export default function ChildScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const existing = id ? get('children', id) : undefined;
  const [name, setName] = useState(existing?.name ?? '');
  const [age, setAge] = useState(existing?.age.replace(/\D/g, '') ?? '');
  const [note, setNote] = useState(existing?.note ?? '');
  const valid = name.trim().length > 0 && Number(age) > 0;

  const save = () => {
    const row: Child = {
      id: existing?.id ?? uid('c'),
      userId: userId(),
      name: name.trim(),
      initials: initials(name.trim()),
      age: `${Number(age)} years`,
      note: note.trim(),
    };
    if (existing) update('children', row.id, row);
    else insert('children', row);
    router.back();
  };

  const del = () => {
    const go = () => {
      remove('children', existing!.id);
      router.back();
    };
    if (Platform.OS === 'web') return go();
    Alert.alert(`Remove ${existing!.name}?`, 'Her profile and notes are deleted.', [
      { text: 'Keep', style: 'cancel' },
      { text: 'Remove', style: 'destructive', onPress: go },
    ]);
  };

  return (
    <Screen>
      <Header title={existing ? 'Edit profile' : 'Add child'} />
      <ScrollView contentContainerClassName="grow gap-5 px-5 pb-6" keyboardShouldPersistTaps="handled">
        <View className="items-center py-2">
          <InitialsAvatar initials={name.trim() ? initials(name.trim()) : '✦'} size={84} />
        </View>
        <Field label="Name" value={name} onChangeText={setName} placeholder="Lina" autoFocus={!existing} />
        <Field label="Age (years)" value={age} onChangeText={(t) => setAge(t.replace(/\D/g, '').slice(0, 2))} placeholder="6" keyboardType="number-pad" />
        <Field label="Notes for providers" value={note} onChangeText={setNote} placeholder="Allergies, sensitivities, preferences…" multiline />
        <Text className="font-outfit text-body-s text-cocoa-soft">Notes are shared with a provider only when you book for this child.</Text>
        <View className="flex-1" />
        <Button label={existing ? 'Save changes' : 'Add child'} onPress={save} disabled={!valid} />
        {existing && <Button variant="outline" label="Remove profile" onPress={del} />}
      </ScrollView>
    </Screen>
  );
}
