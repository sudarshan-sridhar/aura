// Iso arm illustration for Manual Control. 5 joints, each a tap target.
// Selected joint shows a teal ring + filled center.

import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, {
  Circle, G, Line, Path, Rect, Text as SvgText,
} from 'react-native-svg';
import { colors, mono } from '../../theme/tokens';

export type ManualJointId = 'base' | 'shoulder' | 'elbow' | 'wrist' | 'gripper';

interface JointInfo {
  id: ManualJointId;
  // viewBox coordinates in 156×200 box
  vx: number;
  vy: number;
  label: string;
  angle: number; // degrees, signed
}

interface Props {
  selected: ManualJointId;
  onSelect: (id: ManualJointId) => void;
  angles: Record<ManualJointId, number>;
}

// 156×200 design viewBox.
const VIEW_W = 156;
const VIEW_H = 200;

export const ManualArmIso: React.FC<Props> = ({ selected, onSelect, angles }) => {
  const joints: JointInfo[] = [
    { id: 'base',     vx: 78, vy: 138, label: 'BASE',     angle: angles.base ?? 0 },
    { id: 'shoulder', vx: 78, vy: 92,  label: 'SHOULDER', angle: angles.shoulder ?? 0 },
    { id: 'elbow',    vx: 52, vy: 58,  label: 'ELBOW',    angle: angles.elbow ?? 0 },
    { id: 'wrist',    vx: 92, vy: 34,  label: 'WRIST',    angle: angles.wrist ?? 0 },
    { id: 'gripper',  vx: 116, vy: 21, label: 'GRIP',     angle: angles.gripper ?? 0 },
  ];

  return (
    <View style={styles.host}>
      <Svg width="100%" height="100%" viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}>
        <G opacity={0.5}>
          <Path d="M10 174 L78 198 L146 174 L78 152 Z" fill="#0f1418" stroke={colors.hairlineStrong} />
          <Path d="M30 168 L78 184 L126 168" stroke="rgba(77,208,225,0.18)" fill="none" strokeWidth={0.6} />
          <Path d="M48 162 L78 172 L108 162" stroke="rgba(77,208,225,0.18)" fill="none" strokeWidth={0.6} />
        </G>
        <Rect x={60} y={146} width={36} height={22} rx={2} fill="#232732" stroke={colors.hairlineStrong} />
        <Rect x={66} y={138} width={24} height={10} rx={1} fill="#1A1D24" stroke={colors.hairlineStrong} />
        <Line x1={78} y1={138} x2={78} y2={92} stroke={colors.teal} strokeWidth={2.4} strokeLinecap="round" />
        <Line x1={78} y1={92} x2={52} y2={58} stroke={colors.teal} strokeWidth={2.4} strokeLinecap="round" />
        <Line x1={52} y1={58} x2={92} y2={34} stroke={colors.teal} strokeWidth={2.2} strokeLinecap="round" />
        <Line x1={92} y1={34} x2={110} y2={22} stroke={colors.teal} strokeWidth={2} strokeLinecap="round" />
        <Path d="M110 22 L118 15 M110 22 L120 28" stroke={colors.teal} strokeWidth={1.6} strokeLinecap="round" />
        <Rect x={104} y={10} width={24} height={22} rx={4} fill="none" stroke={colors.tealEdge} strokeDasharray="2 2" />
        <SvgText x={116} y={8} fontFamily={mono} fontSize={6.5} fill={colors.muted} textAnchor="middle">GRIP</SvgText>
        {joints.map((j) => {
          const isSel = selected === j.id;
          return (
            <G key={j.id}>
              {isSel && (
                <Circle cx={j.vx} cy={j.vy} r={11} fill="none" stroke={colors.teal} strokeWidth={1.2} opacity={0.5} />
              )}
              <Circle
                cx={j.vx}
                cy={j.vy}
                r={5}
                fill={isSel ? colors.teal : '#0F1115'}
                stroke={isSel ? colors.teal : colors.muted}
                strokeWidth={1.4}
              />
              <SvgText
                x={j.vx + 9}
                y={j.vy + 3}
                fontFamily={mono}
                fontSize={7}
                fill={isSel ? colors.teal : colors.muted}
              >
                {j.angle > 0 ? `+${j.angle.toFixed(0)}°` : `${j.angle.toFixed(0)}°`}
              </SvgText>
            </G>
          );
        })}
      </Svg>
      {/* Invisible 44pt tap zones layered on top */}
      <View pointerEvents="box-none" style={StyleSheet.absoluteFill}>
        {joints.map((j) => {
          // Map viewBox → percent of parent box.
          const leftPct = (j.vx / VIEW_W) * 100;
          const topPct = (j.vy / VIEW_H) * 100;
          return (
            <Pressable
              key={j.id}
              onPress={() => onSelect(j.id)}
              style={[
                styles.hit,
                { left: `${leftPct}%`, top: `${topPct}%` },
              ]}
              hitSlop={4}
            />
          );
        })}
      </View>
      <Text style={styles.label}>{selected.toUpperCase()}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  host: {
    position: 'relative',
    height: 200,
    marginTop: 6,
    backgroundColor: 'rgba(77,208,225,0.04)',
    borderBottomWidth: 1,
    borderBottomColor: colors.hairline,
  },
  hit: {
    position: 'absolute',
    width: 44,
    height: 44,
    marginLeft: -22,
    marginTop: -22,
  },
  label: {
    position: 'absolute',
    left: 12, bottom: 6,
    color: colors.muted,
    fontFamily: mono,
    fontSize: 10,
    letterSpacing: 1.4,
  },
});

export default ManualArmIso;
