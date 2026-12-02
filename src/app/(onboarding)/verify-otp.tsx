import { router, useLocalSearchParams } from 'expo-router';
import { type ComponentRef, useEffect, useRef, useState } from 'react';
import { Pressable, ScrollView, Text, TextInput, View } from 'react-native';

import { BackButton } from '@/components/back-button';
import { Button } from '@/components/button';
import { Icon } from '@/components/icon';
import { Screen } from '@/components/screen';
import { db } from '@/data/db';
import { signIn } from '@/hooks/use-session';

const LENGTH = 6;
const RESEND_SECONDS = 30;

// Figma "V3 · Verify OTP".
export default function VerifyOtpRoute() {
  const { to, userId } = useLocalSearchParams<{ to?: string; userId?: string }>();
  const [error, setError] = useState(false);
  const [code, setCode] = useState('');
  const [secondsLeft, setSecondsLeft] = useState(RESEND_SECONDS);
  const input = useRef<ComponentRef<typeof TextInput>>(null);

  useEffect(() => {
    if (secondsLeft === 0) return;
    const t = setTimeout(() => setSecondsLeft((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [secondsLeft]);

  // ponytail: no SMS; the code is the user's `otp` in db.json (123456 for the test account).
  const verify = () => {
    const user = db.users.find((u) => u.id === userId) ?? db.users[0];
    if (code !== user.otp) {
      setError(true);
      setCode('');
      return;
    }
    signIn(user);
    router.replace(user.interests.length ? '/home' : '/personalise');
  };

  return (
    <Screen>
      <View className="flex-row items-center px-5 pb-[10px] pt-[6px]">
        <BackButton />
      </View>

      <ScrollView keyboardShouldPersistTaps="handled" contentContainerClassName="grow gap-[22px] px-6 pb-[6px]">
        <Text className="font-outfit-semibold text-display text-cocoa">
          {'Verify your\n'}
          <Text className="text-caramel">{to?.includes('@') ? 'email' : 'number'}</Text>
        </Text>
        <Text className="font-outfit text-body text-cocoa-soft">
          Enter the 6-digit code sent to {to || 'you'}
        </Text>

        {/* One hidden input drives the six boxes (paste + SMS autofill work). */}
        <Pressable onPress={() => input.current?.focus()} className="flex-row gap-2">
          {Array.from({ length: LENGTH }, (_, i) => {
            const digit = code[i];
            const current = i === code.length;
            return (
              <View
                key={i}
                className={`h-[58px] flex-1 items-center justify-center rounded-full ${
                  error ? 'border-[1.6px] border-caramel-dark bg-cream' : digit ? 'bg-nude' : current ? 'border-[1.6px] border-caramel bg-cream' : 'bg-cream'
                }`}>
                <Text
                  className={`font-outfit-semibold text-title ${current ? 'text-caramel' : 'text-cocoa'}`}>
                  {digit ?? (current ? '|' : '')}
                </Text>
              </View>
            );
          })}
          <TextInput
            ref={input}
            value={code}
            onChangeText={(t) => {
              setError(false);
              setCode(t.replace(/\D/g, '').slice(0, LENGTH));
            }}
            keyboardType="number-pad"
            textContentType="oneTimeCode"
            autoComplete="sms-otp"
            maxLength={LENGTH}
            autoFocus
            caretHidden
            accessibilityLabel="Verification code"
            className="absolute inset-0 opacity-0"
          />
        </Pressable>

        {error && <Text className="font-outfit text-body-s text-caramel-dark">Wrong code, try again.</Text>}
        <View className="flex-row items-center gap-2">
          <Icon name="clock-18" />
          {secondsLeft > 0 ? (
            <Text className="font-outfit text-body text-cocoa-soft">
              Resend code in 00:{String(secondsLeft).padStart(2, '0')}
            </Text>
          ) : (
            // ponytail: re-send is local only until the auth API exists.
            <Pressable onPress={() => setSecondsLeft(RESEND_SECONDS)} className="active:opacity-70">
              <Text className="font-outfit-medium text-label text-caramel">Resend code</Text>
            </Pressable>
          )}
        </View>

        <View className="flex-row items-center gap-[10px] rounded-[24px] bg-cream p-[14px]">
          <Icon name="shield-20" />
          <Text className="flex-1 font-outfit text-body-s text-cocoa">
            Your number is only shared with a provider after you confirm a booking.
          </Text>
        </View>

        <View className="flex-1" />
        <Button
          label="Verify & continue"
          rightIcon="arrow-right-18"
          onPress={verify}
          disabled={code.length < LENGTH}
        />
      </ScrollView>
    </Screen>
  );
}
