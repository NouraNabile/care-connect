import React, { useEffect, useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import ScreenWrapper from '../components/ScreenWrapper';
import ScreenHeader from '../components/ScreenHeader';
import OtpInput from '../components/OtpInput';
import PrimaryButton from '../components/PrimaryButton';
import { COLORS } from '../constants/theme';

const RESEND_SECONDS = 45;

export default function VerifyOtp() {
  const router = useRouter();
  const { email } = useLocalSearchParams();
  const [otp, setOtp] = useState('');
  const [seconds, setSeconds] = useState(RESEND_SECONDS);

  useEffect(() => {
    if (seconds <= 0) return;
    const t = setTimeout(() => setSeconds((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [seconds]);

  const handleResend = () => {
    // TODO: call your "resend OTP" API here
    setSeconds(RESEND_SECONDS);
  };

  const handleVerify = () => {
    // TODO: verify the code with your API here
    router.push('/create-password');
  };

  const mm = String(Math.floor(seconds / 60)).padStart(2, '0');
  const ss = String(seconds % 60).padStart(2, '0');

  return (
    <ScreenWrapper onBack={() => router.back()} showLeaf>
      <ScreenHeader
        icon="shield-outline"
        badge="checkmark"
        title="Verify OTP"
        subtitle={`Enter the 6-digit code sent to\n${email || 'your email'}`}
      />

      <View style={{ marginTop: 40 }}>
        <OtpInput length={6} value={otp} onChange={setOtp} />
      </View>

      <View style={styles.resendRow}>
        <Text style={styles.small}>Didn't receive the code? </Text>
        <TouchableOpacity onPress={handleResend} disabled={seconds > 0}>
          <Text style={[styles.small, { color: seconds > 0 ? COLORS.placeholder : COLORS.gold }]}>
            Resend {seconds > 0 ? `(${mm}:${ss})` : ''}
          </Text>
        </TouchableOpacity>
      </View>

      <View style={{ flex: 1 }} />
      <PrimaryButton title="Verify&Continue" onPress={handleVerify} disabled={otp.length < 6} />
    </ScreenWrapper>
  );
}

const styles = StyleSheet.create({
  resendRow: { flexDirection: 'row', justifyContent: 'center', marginTop: 28 },
  small: { fontSize: 11, color: COLORS.text },
});
