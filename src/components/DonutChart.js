import React from 'react';
import { View, StyleSheet } from 'react-native';
import Svg, { Circle, G } from 'react-native-svg';

// Ring chart. segments: [{ value, color }]. `children` is drawn in the middle (the total).
// Needs react-native-svg:  npx expo install react-native-svg
export default function DonutChart({ segments, size = 120, strokeWidth = 16, trackColor = '#EEF1EF', children }) {
  const r = (size - strokeWidth) / 2;
  const c = 2 * Math.PI * r; // circumference
  const total = segments.reduce((a, s) => a + s.value, 0);
  let offset = 0;

  return (
    <View style={{ width: size, height: size }}>
      <Svg width={size} height={size}>
        {/* start drawing at 12 o'clock. A plain SVG `transform` string works on phone AND web;
            the `rotation` / `origin` shortcut props are broken in react-native-svg's web build. */}
        <G transform={`rotate(-90 ${size / 2} ${size / 2})`}>
          <Circle cx={size / 2} cy={size / 2} r={r} stroke={trackColor} strokeWidth={strokeWidth} fill="none" />
          {total > 0 &&
            segments.map((s, i) => {
              const len = (s.value / total) * c;
              const el = (
                <Circle
                  key={i}
                  cx={size / 2}
                  cy={size / 2}
                  r={r}
                  stroke={s.color}
                  strokeWidth={strokeWidth}
                  fill="none"
                  strokeDasharray={`${len} ${c - len}`}
                  strokeDashoffset={-offset}
                />
              );
              offset += len;
              return el;
            })}
        </G>
      </Svg>
      <View style={styles.center} pointerEvents="none">
        {children}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  center: { ...StyleSheet.absoluteFillObject, alignItems: 'center', justifyContent: 'center' },
});
