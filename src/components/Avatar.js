import React from 'react';
import { View, Text } from 'react-native';

export default function Avatar({ initials, color = '#0B3D20', size = 40, inverted = false }) {
  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        backgroundColor: inverted ? '#FFFFFF' : color + '22',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <Text style={{ color: inverted ? color : color, fontWeight: '700', fontSize: size * 0.34 }}>
        {initials}
      </Text>
    </View>
  );
}
