import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  StatusBar,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';

const COLORS = {
  green: '#0B3D20',
  greenLight: '#E6EFE8',
  gold: '#D9A62E',
  text: '#1B1B1B',
  border: '#2F5D3F',
  bg: '#FFFFFF',
  placeholder: '#9AA39C',
};

/* ---------- Logo (replace with your exported Figma logo if you like) ----------
   import { Image } from 'react-native';
   <Image source={require('./assets/logo.png')} style={{ width: size, height: size }} resizeMode="contain" />
-------------------------------------------------------------------------------- */
const Logo = ({ size = 110 }) => (
  <View
    style={{
      width: size,
      height: size,
      borderRadius: size / 2,
      borderWidth: 4,
      borderColor: COLORS.green,
      borderRightColor: COLORS.gold,
      borderBottomColor: COLORS.gold,
      alignItems: 'center',
      justifyContent: 'center',
    }}
  >
    <MaterialCommunityIcons name="heart-pulse" size={size * 0.28} color={COLORS.gold} />
    <MaterialCommunityIcons name="account-group" size={size * 0.42} color={COLORS.green} />
  </View>
);

/* ---------------------------- Splash Screen ---------------------------- */
const SplashScreen = () => (
  <View style={styles.splash}>
    <View style={styles.pulseLine}>
      <MaterialCommunityIcons name="chart-line-variant" size={90} color="#DCE6DE" />
    </View>

    <View style={styles.splashCenter}>
      <Logo size={130} />
      <Text style={styles.brand}>
        <Text style={{ color: COLORS.green }}>Care</Text>
        <Text style={{ color: COLORS.gold }}>Connect</Text>
      </Text>
      <Text style={styles.tagline}>Better care, better{'\n'}connection</Text>
    </View>

    <View style={styles.waveGold} />
    <View style={styles.waveGreen} />
  </View>
);

/* ----------------------------- Input Field ----------------------------- */
const Field = ({ label, icon, placeholder, secure, value, onChangeText, keyboardType }) => {
  const [hidden, setHidden] = useState(!!secure);
  return (
    <View style={{ marginBottom: 18 }}>
      <Text style={styles.label}>{label}</Text>
      <View style={styles.inputBox}>
        <Ionicons name={icon} size={20} color={COLORS.green} />
        <TextInput
          style={styles.input}
          placeholder={placeholder}
          placeholderTextColor={COLORS.placeholder}
          secureTextEntry={hidden}
          value={value}
          onChangeText={onChangeText}
          autoCapitalize="none"
          keyboardType={keyboardType}
        />
        {secure && (
          <TouchableOpacity onPress={() => setHidden(!hidden)}>
            <Ionicons
              name={hidden ? 'eye-off-outline' : 'eye-outline'}
              size={20}
              color={COLORS.placeholder}
            />
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
};

/* ----------------------------- Login Screen ----------------------------- */
const LoginScreen = ({ goTo }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [remember, setRemember] = useState(true);

  return (
    <SafeAreaView style={styles.screen}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={styles.container}>
          <TouchableOpacity style={styles.needHelp}>
            <Text style={styles.gold}>Need Help</Text>
          </TouchableOpacity>

          <View style={styles.header}>
            <Logo size={90} />
            <Text style={styles.title}>Welcome Back</Text>
            <Text style={styles.subtitle}>Please login your account</Text>
          </View>

          <View style={{ marginTop: 30 }}>
            <Field
              label="Email"
              icon="mail-outline"
              placeholder="Enter your email"
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
            />
            <Field
              label="Password"
              icon="lock-closed-outline"
              placeholder="Enter your password"
              secure
              value={password}
              onChangeText={setPassword}
            />

            <View style={styles.rowBetween}>
              <TouchableOpacity style={styles.row} onPress={() => setRemember(!remember)}>
                <View style={[styles.checkbox, remember && styles.checkboxOn]}>
                  {remember && <Ionicons name="checkmark" size={14} color="#fff" />}
                </View>
                <Text style={styles.small}>Remember me</Text>
              </TouchableOpacity>

              <TouchableOpacity onPress={() => goTo('forgot')}>
                <Text style={[styles.small, styles.gold]}>forget Password?</Text>
              </TouchableOpacity>
            </View>
          </View>

          <View style={{ flex: 1 }} />

          <TouchableOpacity style={styles.button} onPress={() => {}}>
            <Text style={styles.buttonText}>Login</Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

/* -------------------------- Forgot Password Screen -------------------------- */
const ForgotScreen = ({ goTo }) => {
  const [email, setEmail] = useState('');

  return (
    <SafeAreaView style={styles.screen}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={styles.leafBg} />
        <View style={styles.container}>
          <TouchableOpacity onPress={() => goTo('login')} style={{ marginTop: 10 }}>
            <Ionicons name="arrow-back" size={22} color={COLORS.text} />
          </TouchableOpacity>

          <View style={styles.header}>
            <View style={styles.mailCircle}>
              <Ionicons name="mail-outline" size={44} color={COLORS.green} />
              <View style={styles.helpBadge}>
                <Text style={styles.helpText}>?</Text>
              </View>
            </View>
            <Text style={[styles.title, { marginTop: 24 }]}>Forget Password</Text>
            <Text style={[styles.subtitle, { textAlign: 'center', marginTop: 8 }]}>
              No Worries! Enter your regester email and we will send you a link to reset your
              password
            </Text>
          </View>

          <View style={{ marginTop: 40 }}>
            <Field
              label="Email"
              icon="mail-outline"
              placeholder="Enter your email"
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
            />
          </View>

          <View style={{ flex: 1 }} />

          <TouchableOpacity style={styles.button} onPress={() => {}}>
            <Text style={styles.buttonText}>Send OTP</Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

/* --------------------------------- App --------------------------------- */
export default function App() {
  const [screen, setScreen] = useState('splash');

  useEffect(() => {
    const t = setTimeout(() => setScreen('login'), 2500);
    return () => clearTimeout(t);
  }, []);

  return (
    <>
      <StatusBar barStyle="dark-content" />
      {screen === 'splash' && <SplashScreen />}
      {screen === 'login' && <LoginScreen goTo={setScreen} />}
      {screen === 'forgot' && <ForgotScreen goTo={setScreen} />}
    </>
  );
}

/* -------------------------------- Styles -------------------------------- */
const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.bg },
  container: { flex: 1, paddingHorizontal: 24, paddingBottom: 30 },

  // Splash
  splash: { flex: 1, backgroundColor: COLORS.bg, overflow: 'hidden' },
  pulseLine: { position: 'absolute', top: 90, left: -10 },
  splashCenter: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingBottom: 60 },
  brand: { fontSize: 34, fontWeight: '800', marginTop: 20 },
  tagline: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.green,
    textAlign: 'center',
    marginTop: 4,
  },
  waveGold: {
    position: 'absolute',
    bottom: -70,
    left: -60,
    width: '140%',
    height: 150,
    backgroundColor: COLORS.gold,
    borderTopLeftRadius: 300,
    borderTopRightRadius: 300,
    opacity: 0.85,
  },
  waveGreen: {
    position: 'absolute',
    bottom: -90,
    left: -80,
    width: '130%',
    height: 190,
    backgroundColor: COLORS.green,
    borderTopLeftRadius: 400,
    borderTopRightRadius: 200,
  },

  // Shared
  header: { alignItems: 'center', marginTop: 10 },
  title: { fontSize: 20, fontWeight: '700', color: COLORS.text, marginTop: 10 },
  subtitle: { fontSize: 12, color: COLORS.text, marginTop: 2 },
  needHelp: { alignSelf: 'flex-end', marginTop: 12 },
  gold: { color: COLORS.gold },
  label: { fontSize: 13, fontWeight: '700', color: COLORS.text, marginBottom: 8 },
  inputBox: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 14,
    paddingHorizontal: 14,
    height: 50,
    backgroundColor: '#fff',
  },
  input: { flex: 1, marginLeft: 10, fontSize: 13, color: COLORS.text },
  row: { flexDirection: 'row', alignItems: 'center' },
  rowBetween: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  checkbox: {
    width: 18,
    height: 18,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: COLORS.green,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 8,
  },
  checkboxOn: { backgroundColor: COLORS.green },
  small: { fontSize: 11, color: COLORS.text },
  button: {
    height: 52,
    borderRadius: 12,
    backgroundColor: COLORS.green,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonText: { color: '#fff', fontSize: 14, fontWeight: '700' },

  // Forgot password
  mailCircle: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: COLORS.greenLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 30,
  },
  helpBadge: {
    position: 'absolute',
    top: 6,
    right: 6,
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: COLORS.gold,
    alignItems: 'center',
    justifyContent: 'center',
  },
  helpText: { color: '#fff', fontSize: 12, fontWeight: '800' },
  leafBg: {
    position: 'absolute',
    bottom: 40,
    right: -40,
    width: 220,
    height: 260,
    borderRadius: 120,
    backgroundColor: COLORS.greenLight,
    opacity: 0.6,
  },
});
