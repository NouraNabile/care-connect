import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import ScreenWrapper from '../components/ScreenWrapper';
import Logo from '../components/Logo';
import InputField from '../components/InputField';
import Checkbox from '../components/Checkbox';
import PrimaryButton from '../components/PrimaryButton';
import { COLORS } from '../constants/theme';

export default function Login() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [remember, setRemember] = useState(true);

  const handleLogin = () => {
    // TODO: connect your login API here
    router.replace('/schedule');
  };

  return (
    <ScreenWrapper
      rightAction={
        <TouchableOpacity>
          <Text style={styles.gold}>Need Help</Text>
        </TouchableOpacity>
      }
    >
      <View style={styles.header}>
        <Logo size={90} />
        <Text style={styles.title}>Welcome Back</Text>
        <Text style={styles.subtitle}>Please login your account</Text>
      </View>

      <View style={{ marginTop: 30 }}>
        <InputField
          label="Email"
          icon="mail-outline"
          placeholder="Enter your email"
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
        />
        <InputField
          label="Password"
          icon="lock-closed-outline"
          placeholder="Enter your password"
          secure
          value={password}
          onChangeText={setPassword}
        />
        <View style={styles.row}>
          <Checkbox label="Remember me" checked={remember} onToggle={() => setRemember(!remember)} />
          <TouchableOpacity onPress={() => router.push('/forgot-password')}>
            <Text style={[styles.small, styles.gold]}>forget Password?</Text>
          </TouchableOpacity>
        </View>
      </View>

      <View style={{ flex: 1 }} />
      <PrimaryButton title="Login" onPress={handleLogin} />
    </ScreenWrapper>
  );
}

const styles = StyleSheet.create({
  header: { alignItems: 'center' },
  title: { fontSize: 20, fontWeight: '700', color: COLORS.text, marginTop: 10 },
  subtitle: { fontSize: 12, color: COLORS.text, marginTop: 2 },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  small: { fontSize: 11 },
  gold: { color: COLORS.gold },
});
