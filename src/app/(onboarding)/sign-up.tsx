import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, Text, TextInput, View } from 'react-native';

import { BackButton } from '@/components/back-button';
import { Button } from '@/components/button';
import { Icon } from '@/components/icon';
import { Screen } from '@/components/screen';
import { Colors } from '@/constants/theme';
import { db, findUser } from '@/data/db';
import { signIn } from '@/hooks/use-session';

type Method = 'mobile' | 'email';

// Figma "V3 · Sign up".
export default function SignUpRoute() {
  const [method, setMethod] = useState<Method>('mobile');
  const [value, setValue] = useState('');
  const [focused, setFocused] = useState(false);
  const [error, setError] = useState('');
  const mobile = method === 'mobile';

  // ponytail: no auth backend; the number/email must match a user in db.json (test account below).
  const sendCode = () => {
    const user = findUser(value);
    if (!user) return setError(`No account found. Test account: ${mobile ? db.users[0].phone : db.users[0].email}`);
    setError('');
    router.push({ pathname: '/verify-otp', params: { to: value.trim(), userId: user.id } });
  };

  // ponytail: Google/Apple SDKs not wired; both sign in as the test user.
  const social = () => {
    signIn(db.users[0]);
    router.replace('/personalise');
  };

  return (
    <Screen>
      <View className="flex-row items-center justify-between px-5 pb-[10px] pt-[6px]">
        <BackButton />
        {/* ponytail: Arabic/RTL switch lands with Flow 06. */}
        <Pressable className="flex-row items-center gap-[6px] rounded-full bg-cream px-[14px] py-[10px] active:opacity-70">
          <Icon name="globe-16" />
          <Text className="font-outfit-medium text-label-s text-cocoa">العربية</Text>
        </Pressable>
      </View>

      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerClassName="grow gap-5 px-6 pb-[6px]">
        <Image
          source={require('@/assets/images/photos/bridal.jpg')}
          contentFit="cover"
          style={{
            width: 130,
            height: 150,
            alignSelf: 'center',
            borderTopLeftRadius: 65,
            borderTopRightRadius: 65,
            borderBottomLeftRadius: 24,
            borderBottomRightRadius: 24,
          }}
        />

        <Text className="font-outfit-semibold text-display text-cocoa">
          {'Create your\n'}
          <Text className="text-caramel">account</Text>
        </Text>
        <Text className="font-outfit text-body text-cocoa-soft">
          Sign up with your mobile number or email.
        </Text>

        <View className="flex-row rounded-full bg-cream p-[5px]">
          {(['mobile', 'email'] as const).map((m) => (
            <Pressable
              key={m}
              onPress={() => {
                setMethod(m);
                setValue('');
              }}
              accessibilityRole="tab"
              accessibilityState={{ selected: method === m }}
              className={`flex-1 items-center rounded-full py-[11px] ${method === m ? 'bg-caramel' : ''}`}>
              <Text
                className={`font-outfit-medium text-label ${method === m ? 'text-white' : 'text-cocoa-soft'}`}>
                {m === 'mobile' ? 'Mobile' : 'Email'}
              </Text>
            </Pressable>
          ))}
        </View>

        <View className="gap-[6px]">
          <Text className="font-outfit-medium text-label-s text-cocoa-soft">
            {mobile ? 'Mobile number' : 'Email address'}
          </Text>
          <View
            className={`h-14 flex-row items-center gap-[10px] rounded-full border-[1.5px] bg-cream px-[18px] ${
              focused ? 'border-caramel' : 'border-cream'
            }`}>
            {mobile && <Icon name="phone-20" />}
            <TextInput
              value={value}
              onChangeText={(t) => {
                setValue(t);
                setError('');
              }}
              onFocus={() => setFocused(true)}
              onBlur={() => setFocused(false)}
              placeholder={mobile ? '+20 100 000 0000' : 'you@example.com'}
              placeholderTextColor={Colors.cocoaSoft}
              keyboardType={mobile ? 'phone-pad' : 'email-address'}
              autoComplete={mobile ? 'tel' : 'email'}
              textContentType={mobile ? 'telephoneNumber' : 'emailAddress'}
              autoCapitalize="none"
              returnKeyType="send"
              onSubmitEditing={() => value.trim() && sendCode()}
              className="flex-1 font-outfit-medium text-label text-cocoa"
            />
          </View>
        </View>

        {error ? <Text className="-mt-3 font-outfit text-body-s text-caramel-dark">{error}</Text> : null}
        <Button label="Send code" onPress={sendCode} disabled={!value.trim()} />

        <View className="flex-row items-center gap-[10px]">
          <View className="h-px flex-1 bg-line" />
          <Text className="font-outfit text-body-s text-cocoa-soft">or continue with</Text>
          <View className="h-px flex-1 bg-line" />
        </View>

        <View className="flex-row gap-3">
          <Button
            variant="outline"
            label="Google"
            leftIcon="globe-18"
            className="flex-1"
            onPress={social}
          />
          <Button
            variant="outline"
            label="Apple"
            leftIcon="phone-18"
            className="flex-1"
            onPress={social}
          />
        </View>

        <View className="flex-1" />
        <Text className="text-center font-outfit text-body-s text-cocoa-soft">
          {"By continuing you agree to Ziena's Terms & Privacy Policy"}
        </Text>
      </ScrollView>
    </Screen>
  );
}
