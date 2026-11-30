import React from 'react';
import { View, Image, TouchableOpacity, StyleSheet, KeyboardAvoidingView, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, SPACING } from '../constants/theme';
import { images } from '../constants/images';

export default function ScreenWrapper({ children, onBack, showLeaf = false, rightAction }) {
  return (
    <SafeAreaView style={styles.safe}>
      {showLeaf && <Image source={images.leaf} style={styles.leaf} resizeMode="contain" />}
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={styles.container}>
          <View style={styles.topBar}>
            {onBack ? (
              <TouchableOpacity onPress={onBack} hitSlop={10}>
                <Ionicons name="arrow-back" size={22} color={COLORS.text} />
              </TouchableOpacity>
            ) : (
              <View />
            )}
            {rightAction}
          </View>
          {children}
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.white },
  container: { flex: 1, paddingHorizontal: SPACING.screen, paddingBottom: 30 },
  topBar: {
    height: 44,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  leaf: { position: 'absolute', bottom: 40, right: -60, width: 260, height: 300, opacity: 0.8 },
});
