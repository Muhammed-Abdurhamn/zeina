import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { ScrollView, Text, View } from 'react-native';

import { Button } from '@/components/button';
import { Chip } from '@/components/chip';
import { Field } from '@/components/field';
import { Header } from '@/components/header';
import { Screen } from '@/components/screen';
import { insert } from '@/data/db';
import { dateLabel, userId } from '@/hooks/use-session';

const TOPICS = ['Booking issue', 'Refunds', 'Report'];

// New support ticket (Help centre → topic cards). Inserts into db.tickets.
export default function TicketScreen() {
  const { topic: initial } = useLocalSearchParams<{ topic?: string }>();
  const [topic, setTopic] = useState(initial && TOPICS.includes(initial) ? initial : TOPICS[0]);
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');

  const send = () => {
    insert(
      'tickets',
      { id: `T-${Math.floor(2300 + Math.random() * 700)}`, userId: userId(), title: title.trim(), sub: `Opened ${dateLabel()} · ${topic}`, status: 'In progress', open: true, body: body.trim() },
      'start'
    );
    router.back();
  };

  return (
    <Screen>
      <Header title="New ticket" />
      <ScrollView contentContainerClassName="grow gap-5 px-5 pb-6" keyboardShouldPersistTaps="handled">
        <Text className="font-outfit-medium text-label-s text-cocoa-soft">Topic</Text>
        <View className="flex-row gap-2">
          {TOPICS.map((t) => (
            <Chip key={t} label={t} active={topic === t} onPress={() => setTopic(t)} />
          ))}
        </View>
        <Field label="What happened?" value={title} onChangeText={setTitle} placeholder="Short summary" autoFocus />
        <Field label="Details" value={body} onChangeText={setBody} placeholder="Booking id, dates, what you expected…" multiline />
        <View className="flex-1" />
        <Button label="Send to support" onPress={send} disabled={!title.trim()} />
      </ScrollView>
    </Screen>
  );
}
