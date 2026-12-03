import React, { useState } from 'react';
import { View, Pressable } from 'react-native';
import Svg, { Path, Circle, Line, Rect, Text as SvgText } from 'react-native-svg';
import { COLORS } from '../constants/theme';
import { MONTHS, formatISODate, formatISOTime } from '../utils/date';
import { niceTicks } from '../utils/stats';

// '2026-05-31' -> '31 May'      ISO datetime (hourly) -> '9AM'
function shortLabel(at, granularity) {
  if (granularity === 'hour') {
    const h = new Date(at).getHours();
    return `${h % 12 || 12}${h < 12 ? 'AM' : 'PM'}`;
  }
  const [y, m, d] = at.slice(0, 10).split('-').map(Number);
  return `${d} ${MONTHS[m - 1].slice(0, 3)}`;
}
const fullLabel = (at, granularity) => (granularity === 'hour' ? formatISOTime(at) : formatISODate(at.slice(0, 10)));

// Smooth line over points [{ at, value }].
//   showAxes     y-axis numbers, grid lines and x labels (detail screen); off = mini chart (dashboard card)
//   interactive  tapping selects the nearest point and shows its value (detail screen only,
//                so a tap on the dashboard card still opens the detail screen)
export default function LineChart({ points, granularity = 'day', height = 120, showAxes = false, interactive = false, color = COLORS.green }) {
  const [w, setW] = useState(0);
  const [sel, setSel] = useState(null);

  const n = points.length;
  const values = points.map((p) => p.value);
  const ticks = showAxes ? niceTicks(Math.max(...values, 0)) : [0, Math.max(...values, 1)];
  const yMax = ticks[ticks.length - 1] || 1;
  const pad = showAxes ? { l: 30, r: 12, t: 14, b: 26 } : { l: 6, r: 6, t: 8, b: 8 };
  const innerW = Math.max(w - pad.l - pad.r, 1);
  const x = (i) => pad.l + (n <= 1 ? innerW / 2 : (i * innerW) / (n - 1));
  const y = (v) => pad.t + (1 - v / yMax) * (height - pad.t - pad.b);

  // horizontal-tangent curve: smooth, never overshoots the data
  const d = points
    .map((p, i) => {
      if (i === 0) return `M${x(0)},${y(p.value)}`;
      const mx = (x(i - 1) + x(i)) / 2;
      return `C${mx},${y(points[i - 1].value)} ${mx},${y(p.value)} ${x(i)},${y(p.value)}`;
    })
    .join(' ');

  // up to 5 evenly spaced x labels
  const labelIdx = showAxes
    ? [...new Set(Array.from({ length: Math.min(5, n) }, (_, k) => Math.round((k * (n - 1)) / Math.max(Math.min(5, n) - 1, 1))))]
    : [];

  const onPress = (e) => {
    if (!interactive || n === 0) return;
    const px = e.nativeEvent.locationX;
    let best = 0;
    for (let i = 1; i < n; i++) if (Math.abs(x(i) - px) < Math.abs(x(best) - px)) best = i;
    setSel(best);
  };

  const showDots = n <= 14;
  const tip = sel !== null && points[sel];
  const tipText = tip ? `${tip.value} visits` : '';
  const tipW = 70;
  const tipX = tip ? Math.min(Math.max(x(sel) - tipW / 2, 2), w - tipW - 2) : 0;

  return (
    <View style={{ height }} onLayout={(e) => setW(e.nativeEvent.layout.width)}>
      {w > 0 && (
        <Pressable onPress={onPress} disabled={!interactive}>
          <Svg width={w} height={height}>
            {showAxes &&
              ticks.map((t) => (
                <React.Fragment key={t}>
                  <Line x1={pad.l} x2={w - pad.r} y1={y(t)} y2={y(t)} stroke="#EEF1EF" strokeWidth={1} />
                  <SvgText x={pad.l - 6} y={y(t) + 3} fontSize={9} fill={COLORS.muted} textAnchor="end">
                    {t}
                  </SvgText>
                </React.Fragment>
              ))}

            {n > 0 && <Path d={d} stroke={color} strokeWidth={2} fill="none" strokeLinecap="round" />}

            {showDots &&
              points.map((p, i) => <Circle key={i} cx={x(i)} cy={y(p.value)} r={3} fill={color} />)}

            {labelIdx.map((i) => (
              <SvgText key={i} x={x(i)} y={height - 8} fontSize={9} fill={COLORS.muted} textAnchor="middle">
                {shortLabel(points[i].at, granularity)}
              </SvgText>
            ))}

            {tip && (
              <>
                <Line x1={x(sel)} x2={x(sel)} y1={pad.t} y2={height - pad.b} stroke={color} strokeWidth={1} strokeDasharray="3 3" />
                <Circle cx={x(sel)} cy={y(tip.value)} r={5} fill={COLORS.white} stroke={color} strokeWidth={2} />
                <Rect x={tipX} y={2} width={tipW} height={30} rx={6} fill={COLORS.green} />
                <SvgText x={tipX + tipW / 2} y={14} fontSize={10} fontWeight="bold" fill={COLORS.white} textAnchor="middle">
                  {tipText}
                </SvgText>
                <SvgText x={tipX + tipW / 2} y={26} fontSize={8} fill="#C9D8CE" textAnchor="middle">
                  {fullLabel(tip.at, granularity)}
                </SvgText>
              </>
            )}
          </Svg>
        </Pressable>
      )}
    </View>
  );
}
