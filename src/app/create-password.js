import React, { useState } from 'react';
import { View } from 'react-native';
import { useRouter } from 'expo-router';
import ScreenWrapper from '../components/ScreenWrapper';
import ScreenHeader from '../components/ScreenHeader';
import InputField from '../components/InputField';
import StrengthBar from '../components/StrengthBar';
import PrimaryButton from '../components/PrimaryButton';
import SuccessModal from '../components/SuccessModal';

export default function CreatePassword() {
  const router = useRouter();
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const handleReset = () => {
    if (password.length < 8) {
      setError('Password must be at least 8 characters');
      return;
    }
    if (password !== confirm) {
      setError('Passwords do not match');
      return;
    }
    setError('');
    // TODO: call your "reset password" API here
    setSuccess(true);
    setTimeout(() => {
      setSuccess(false);
      router.replace('/login');
    }, 2000);
  };

  return (
    <ScreenWrapper onBack={() => router.back()} showLeaf>
      <ScreenHeader
        icon="lock-closed-outline"
        badge="checkmark"
        title="Create  New Password"
        subtitle="Your new password must be different from previous password"
      />

      <View style={{ marginTop: 30 }}>
        <InputField
          label="New Password"
          icon="lock-closed-outline"
          placeholder="Enter your password"
          secure
          value={password}
          onChangeText={setPassword}
        />
        <StrengthBar password={password} />
        <InputField
          label="Confirm Password"
          icon="lock-closed-outline"
          placeholder="Enter your password"
          secure
          value={confirm}
          onChangeText={setConfirm}
          error={error}
        />
      </View>

      <View style={{ flex: 1 }} />
      <PrimaryButton title="Reset Password" onPress={handleReset} />

      <SuccessModal
        visible={success}
        message={'Your request has been submitted\nSuccessfully'}
        onClose={() => {
          setSuccess(false);
          router.replace('/login');
        }}
      />
    </ScreenWrapper>
  );
}
