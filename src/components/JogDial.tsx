// Circular jog dial. 112×112, ticks every 15°, teal arc + draggable handle.
// Drag updates `degree` via onChange; release calls onCommit.

import React, { useMemo, useRef } from 'react';
import {
  PanResponder, StyleSheet, Text, View,
} from 'react-native';
import Svg, { Circle, G, Line, Path } from 'react-native-svg';
import { colors, mono } from '../theme/tokens';

interface Props {
  degree: number;
  label?: string;
  onChange?: (deg: number) => void;
  onCommit?: (deg: number) => void;
  min?: number;
  max?: number;
}

const SIZE = 112;
const R = 38;
const CX = SIZE / 2;
const CY = SIZE / 2;

function describeArc(cx: number, cy: number, r: number, start: number, end: number): string {
  const s = (start * Math.PI) / 180;
  const e = (end * Math.PI) / 180;
  const x1 = cx + r * Math.cos(s);
  const y1 = cy + r * Math.sin(s);
  const x2 = cx + r * Math.cos(e);
  const y2 = cy + r * Math.sin(e);
  const large = Math.abs(end - start) > 180 ? 1 : 0;
  const sweep = end > start ? 1 : 0;
  return `M ${x1} ${y1} A ${r} ${r} 0 ${large} ${sweep} ${x2} ${y2}`;
}

export const JogDial: React.FC<Props> = ({
  degree, label, onChange, onCommit, min = -90, max = 90,
}) => {
  const clamped = Math.max(min, Math.min(max, degree));
  // Visual: -90deg = 12 o'clock. The design maps degree*1.6 onto the dial.
  const arcAngle = -90 + clamped * 1.6;
  const handleA = (arcAngle * Math.PI) / 180;
  const mx = CX + R * Math.cos(handleA);
  const my = CY + R * Math.sin(handleA);

  const lastDeg = useRef<number>(clamped);

  const responder = useMemo(() => PanResponder.create({
    onStartShouldSetPanResponder: () => true,
    onMoveShouldSetPanResponder: () => true,
    onPanResponderMove: (_e, g) => {
      // Convert touch position (relative to dial center) into a clamped degree.
      const dx = g.moveX - g.x0 + (mx - CX);
      const dy = g.moveY - g.y0 + (my - CY);
      // Use offset+drag delta to compute a new angle.
      const angle = Math.atan2(dy, dx); // radians, [-pi, pi]
      const deg = (angle * 180) / Math.PI; // [-180, 180]
      // Map back: arcAngle = -90 + clamped*1.6 → clamped = (arcAngle+90)/1.6
      let newClamped = (deg + 90) / 1.6;
      newClamped = Math.max(min, Math.min(max, newClamped));
      lastDeg.current = newClamped;
      onChange?.(newClamped);
    },
    onPanResponderRelease: () => onCommit?.(lastDeg.current),
    onPanResponderTerminate: () => onCommit?.(lastDeg.current),
  }), [min, max, onChange, onCommit, mx, my]);

  const ticks: React.ReactNode[] = [];
  for (let i = 0; i < 24; i++) {
    const t = ((i * 15 - 90) * Math.PI) / 180;
    const x1 = CX + (R - 1) * Math.cos(t);
    const y1 = CY + (R - 1) * Math.sin(t);
    const x2 = CX + (R - 4) * Math.cos(t);
    const y2 = CY + (R - 4) * Math.sin(t);
    ticks.push(
      <Line
        key={i}
        x1={x1} y1={y1} x2={x2} y2={y2}
        stroke={colors.muted}
        strokeWidth={0.5}
        opacity={i % 3 === 0 ? 0.7 : 0.25}
      />,
    );
  }

  return (
    <View style={styles.host} {...responder.panHandlers}>
      <Svg width={SIZE} height={SIZE} viewBox={`0 0 ${SIZE} ${SIZE}`}>
        <Circle cx={CX} cy={CY} r={R} fill="none" stroke={colors.hairlineStrong} strokeWidth={1} />
        <Circle cx={CX} cy={CY} r={R - 6} fill={colors.surface} stroke={colors.hairline} />
        <G>{ticks}</G>
        <Path
          d={describeArc(CX, CY, R - 3, -90, arcAngle)}
          fill="none"
          stroke={colors.teal}
          strokeWidth={2.4}
          strokeLinecap="round"
        />
        <Circle cx={mx} cy={my} r={7} fill={colors.teal} stroke="#0a1416" strokeWidth={2} />
      </Svg>
      <View pointerEvents="none" style={styles.center}>
        <Text style={styles.deg}>{`${clamped.toFixed(0)}°`}</Text>
        {label ? <Text style={styles.lab}>{label}</Text> : null}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  host: { width: SIZE, height: SIZE, position: 'relative' },
  center: {
    position: 'absolute', top: 0, left: 0, right: 0, bottom: 0,
    alignItems: 'center', justifyContent: 'center',
  },
  deg: { color: colors.text, fontFamily: mono, fontSize: 22, fontWeight: '600' },
  lab: {
    color: colors.muted,
    fontSize: 9,
    letterSpacing: 1.4,
    textTransform: 'uppercase',
    fontWeight: '500',
    marginTop: 1,
  },
});

export default JogDial;
