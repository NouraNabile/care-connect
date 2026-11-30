import React, { useState } from 'react';
import { View } from 'react-native';
import { useRouter } from 'expo-router';
import ScreenWrapper from '../components/ScreenWrapper';
import ScreenHeader from '../components/ScreenHeader';
import InputField from '../components/InputField';
import PrimaryButton from '../components/PrimaryButton';

export default function ForgotPassword() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');

  const handleSend = () => {
    if (!/^\S+@\S+\.\S+$/.test(email)) {
      setError('Please enter a valid email');
      return;
    }
    setError('');
    // TODO: call your "send OTP" API here
    router.push({ pathname: '/verify-otp', params: { email } });
  };

  return (
    <ScreenWrapper onBack={() => router.back()} showLeaf>
      <ScreenHeader
        icon="mail-outline"
        badge="help"
        title="Forget Password"
        subtitle="No Worries! Enter your regester email and we will send you a link to reset your password"
      />

      <View style={{ marginTop: 40 }}>
        <InputField
          label="Email"
          icon="mail-outline"
          placeholder="Enter your email"
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          error={error}
        />
      </View>

      <View style={{ flex: 1 }} />
      <PrimaryButton title="Send OTP" onPress={handleSend} />
    </ScreenWrapper>
  );
}
