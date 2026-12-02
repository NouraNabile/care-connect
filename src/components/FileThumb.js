import React from 'react';
import { View, Image, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../constants/theme';

// Square thumbnail: the real image when the API gives `thumbnailUrl`, otherwise an icon placeholder.
export default function FileThumb({ file, size = 54 }) {
  if (file.thumbnailUrl) {
    return <Image source={{ uri: file.thumbnailUrl }} style={{ width: size, height: size, borderRadius: 6 }} />;
  }
  const isPdf = file.kind === 'pdf';
  return (
    <View
      style={[
        styles.box,
        { width: size, height: size },
        isPdf && { backgroundColor: '#FBE9E7' },
      ]}
    >
      <Ionicons
        name={isPdf ? 'document-text' : 'image-outline'}
        size={size * 0.4}
        color={isPdf ? COLORS.error : COLORS.muted}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  box: { borderRadius: 6, backgroundColor: COLORS.bg, alignItems: 'center', justifyContent: 'center' },
});
