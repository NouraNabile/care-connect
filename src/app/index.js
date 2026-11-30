import React, { useEffect } from 'react';
import { View, Text, Image, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import Logo from '../components/Logo';
import { COLORS } from '../constants/theme';
import { images } from '../constants/images';

// Splash screen
export default function Splash() {
  const router = useRouter();

  useEffect(() => {
    const t = setTimeout(() => router.replace('/login'), 2500);
    return () => clearTimeout(t);
  }, []);

  return (
    <View style={styles.container}>
      <Image source={images.pulse} style={styles.pulse} resizeMode="contain" />

      <View style={styles.center}>
        <Logo size={150} />
        <Text style={styles.brand}>
          <Text style={{ color: COLORS.green }}>Care</Text>
          <Text style={{ color: COLORS.gold }}>Connect</Text>
        </Text>
        <Text style={styles.tagline}>Better care, better{'\n'}connection</Text>
      </View>

      <Image source={images.splashWave} style={styles.wave} resizeMode="stretch" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.white },
  pulse: { position: 'absolute', top: 90, left: -20, width: 200, height: 70 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingBottom: 80 },
  brand: { fontSize: 34, fontWeight: '800', marginTop: 20 },
  tagline: { fontSize: 16, fontWeight: '600', color: COLORS.green, textAlign: 'center', marginTop: 4 },
  wave: { position: 'absolute', bottom: 0, width: '100%', height: 230 },
});
