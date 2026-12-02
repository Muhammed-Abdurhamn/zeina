import { router } from 'expo-router';
import { useState } from 'react';
import { Platform, Pressable, ScrollView, Text, View } from 'react-native';

import { Button } from '@/components/button';
import { Field } from '@/components/field';
import { Header } from '@/components/header';
import { Screen } from '@/components/screen';
import { resetDb } from '@/data/db';
import { updateUser, useSession } from '@/hooks/use-session';

// Edit the signed-in user's row; "Reset demo data" drops the persisted snapshot back to db.json.
export default function EditProfileScreen() {
  const { user } = useSession();
  const [name, setName] = useState(user?.name ?? '');
  const [lastName, setLastName] = useState(user?.lastName ?? '');
  const [email, setEmail] = useState(user?.email ?? '');
  const [phone, setPhone] = useState(user?.phone ?? '');
  if (!user) return null;

  const save = () => {
    updateUser({ name: name.trim(), lastName: lastName.trim(), email: email.trim().toLowerCase(), phone: phone.trim() });
    router.back();
  };

  return (
    <Screen>
      <Header title="Edit profile" />
      <ScrollView contentContainerClassName="grow gap-4 px-5 pb-6" keyboardShouldPersistTaps="handled">
        <View className="flex-row gap-3">
          <View className="flex-1">
            <Field label="First name" value={name} onChangeText={setName} />
          </View>
          <View className="flex-1">
            <Field label="Last name" value={lastName} onChangeText={setLastName} />
          </View>
        </View>
        <Pressable onPress={() => router.push('/area')} accessibilityRole="button" className="active:opacity-70">
          <View pointerEvents="none">
            <Field label="Area · tap to pick" value={user.area} editable={false} />
          </View>
        </Pressable>
        <Field label="Email" value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" />
        <Field label="Mobile" value={phone} onChangeText={setPhone} keyboardType="phone-pad" />
        <Text className="font-outfit text-body-s text-cocoa-soft">Sign-in uses this mobile / email with OTP {user.otp}.</Text>
        <View className="flex-1" />
        <Button label="Save" onPress={save} disabled={!name.trim()} />
        <Button
          variant="outline"
          label="Reset demo data"
          onPress={async () => {
            await resetDb();
            router.replace('/welcome');
          }}
        />
        {Platform.OS !== 'web' && <Text className="text-center font-outfit text-body-s text-cocoa-soft">Reset clears everything you changed and signs you out.</Text>}
      </ScrollView>
    </Screen>
  );
}
