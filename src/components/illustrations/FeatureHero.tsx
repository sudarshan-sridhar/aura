// Feature detail hero illustrations. 16:9 iso scene per feature id.
// Ports the Defect / Toolship / Free scenes from aura-screen-features.jsx.

import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, {
  Circle, Defs, G, Line, Path, RadialGradient, Rect, Stop, Text as SvgText,
} from 'react-native-svg';
import { colors, radii, mono } from '../../theme/tokens';

export type FeatureId = 'free' | 'toolship' | 'defect';

interface Props {
  id: FeatureId;
  title: string;
}

const HeroFloor = () => (
  <G opacity={0.75}>
    <Path d="M40 174 L179 196 L318 174 L179 152 Z" fill="#0c1318" stroke="rgba(232,234,237,0.05)" />
    <Path d="M88 170 L179 184 L270 170" stroke="rgba(77,208,225,0.16)" fill="none" strokeWidth={0.55} />
    <Path d="M124 166 L179 174 L234 166" stroke="rgba(77,208,225,0.16)" fill="none" strokeWidth={0.55} />
  </G>
);

const DefectScene = () => (
  <>
    <HeroFloor />
    <G stroke="rgba(245,166,35,0.34)" strokeWidth={0.7} fill="none">
      <Rect x={138} y={116} width={88} height={50} />
      <Line x1={160} y1={116} x2={160} y2={166} />
      <Line x1={182} y1={116} x2={182} y2={166} />
      <Line x1={204} y1={116} x2={204} y2={166} />
      <Line x1={138} y1={133} x2={226} y2={133} />
      <Line x1={138} y1={150} x2={226} y2={150} />
    </G>
    <Rect x={146} y={120} width={14} height={10} fill="#19353a" stroke={colors.teal} strokeWidth={0.6} />
    <Rect x={166} y={138} width={14} height={10} fill="#19353a" stroke={colors.teal} strokeWidth={0.6} />
    <Rect x={186} y={120} width={16} height={11} fill="#7a2b2e" stroke="#E5484D" strokeWidth={0.8} />
    <Rect x={208} y={138} width={14} height={10} fill="#19353a" stroke={colors.teal} strokeWidth={0.6} />
    <SvgText x={186} y={115} fontFamily={mono} fontSize={7} fill="#E5484D">defect 0.93</SvgText>
    <G>
      <Rect x={276} y={142} width={28} height={20} rx={2} fill="#1A1D24" stroke="rgba(232,234,237,0.08)" />
      <Circle cx={290} cy={138} r={3.4} fill="#0F1115" stroke={colors.teal} strokeWidth={1.3} />
      <Line x1={290} y1={138} x2={290} y2={84} stroke={colors.teal} strokeWidth={2.5} strokeLinecap="round" />
      <Circle cx={290} cy={84} r={4} fill="#0F1115" stroke={colors.teal} strokeWidth={1.4} />
      <Line x1={290} y1={84} x2={240} y2={58} stroke={colors.teal} strokeWidth={2.4} strokeLinecap="round" />
      <Circle cx={240} cy={58} r={3.5} fill="#0F1115" stroke={colors.teal} strokeWidth={1.4} />
      <Line x1={240} y1={58} x2={194} y2={100} stroke={colors.teal} strokeWidth={2.3} strokeLinecap="round" />
      <Circle cx={194} cy={100} r={3} fill="#0F1115" stroke={colors.teal} strokeWidth={1.3} />
      <Line x1={194} y1={100} x2={194} y2={118} stroke={colors.teal} strokeWidth={2} strokeLinecap="round" />
      <Path d="M190 118 L187 124 M198 118 L201 124" stroke={colors.teal} strokeWidth={1.8} strokeLinecap="round" />
      <Rect
        x={184} y={119} width={20} height={14}
        fill="none"
        stroke="#E5484D"
        strokeWidth={1}
        strokeDasharray="2.4 2.4"
      />
    </G>
  </>
);

const ToolshipScene = () => (
  <>
    <HeroFloor />
    <G opacity={0.9} fill="none" stroke="rgba(232,234,237,0.5)" strokeWidth={1.4} strokeLinecap="round" strokeLinejoin="round">
      <Path d="M22 200 L24 152 L34 146 L42 154 L46 152 L54 160 L56 158 L64 166 L66 164 L74 172" />
      <Path d="M24 152 L14 156 L12 164 L20 170" />
    </G>
    <G>
      <Rect x={286} y={142} width={28} height={20} rx={2} fill="#1A1D24" stroke="rgba(232,234,237,0.08)" />
      <Circle cx={300} cy={138} r={3.4} fill="#0F1115" stroke={colors.teal} strokeWidth={1.3} />
      <Line x1={300} y1={138} x2={300} y2={82} stroke={colors.teal} strokeWidth={2.5} strokeLinecap="round" />
      <Circle cx={300} cy={82} r={4} fill="#0F1115" stroke={colors.teal} strokeWidth={1.4} />
      <Line x1={300} y1={82} x2={246} y2={58} stroke={colors.teal} strokeWidth={2.4} strokeLinecap="round" />
      <Circle cx={246} cy={58} r={3.5} fill="#0F1115" stroke={colors.teal} strokeWidth={1.4} />
      <Line x1={246} y1={58} x2={156} y2={124} stroke={colors.teal} strokeWidth={2.3} strokeLinecap="round" />
      <Circle cx={156} cy={124} r={3} fill="#0F1115" stroke={colors.teal} strokeWidth={1.3} />
      <Path d="M154 124 L148 132 M158 124 L154 132" stroke={colors.teal} strokeWidth={1.8} strokeLinecap="round" />
      <G>
        <Rect x={116} y={128} width={30} height={9} rx={2.5} fill="#1c2630" stroke={colors.muted} strokeWidth={0.8} />
        <Line x1={120} y1={130} x2={120} y2={135} stroke={colors.muted} strokeWidth={0.5} />
        <Line x1={125} y1={130} x2={125} y2={135} stroke={colors.muted} strokeWidth={0.5} />
        <Line x1={130} y1={130} x2={130} y2={135} stroke={colors.muted} strokeWidth={0.5} />
        <Line x1={135} y1={130} x2={135} y2={135} stroke={colors.muted} strokeWidth={0.5} />
        <Rect x={96} y={131.5} width={20} height={2} fill="#9AA0A6" />
        <Path d="M96 131.5 L88 132.5 L96 133.5 Z" fill="#9AA0A6" />
      </G>
      <Path
        d="M86 134 Q60 152 50 168"
        stroke={colors.teal}
        strokeWidth={0.9}
        strokeDasharray="3 3"
        opacity={0.75}
        fill="none"
      />
    </G>
  </>
);

const FreeScene = () => (
  <>
    <HeroFloor />
    <Rect x={148} y={140} width={18} height={12} fill="#19353a" stroke={colors.teal} strokeWidth={0.6} />
    <Rect x={170} y={146} width={16} height={11} fill="#19353a" stroke={colors.teal} strokeWidth={0.6} />
    <SvgText x={148} y={135} fontFamily={mono} fontSize={7} fill={colors.teal}>bench</SvgText>
    <G>
      <Rect x={186} y={142} width={32} height={22} rx={2} fill="#1A1D24" stroke="rgba(232,234,237,0.08)" />
      <Circle cx={202} cy={138} r={3.6} fill="#0F1115" stroke={colors.teal} strokeWidth={1.3} />
      <Line x1={202} y1={138} x2={202} y2={78} stroke={colors.teal} strokeWidth={2.6} strokeLinecap="round" />
      <Circle cx={202} cy={78} r={4.2} fill="#0F1115" stroke={colors.teal} strokeWidth={1.5} />
      <Line x1={202} y1={78} x2={248} y2={42} stroke={colors.teal} strokeWidth={2.4} strokeLinecap="round" />
      <Circle cx={248} cy={42} r={3.6} fill="#0F1115" stroke={colors.teal} strokeWidth={1.4} />
      <Line x1={248} y1={42} x2={294} y2={66} stroke={colors.teal} strokeWidth={2.3} strokeLinecap="round" />
      <Circle cx={294} cy={66} r={3} fill="#0F1115" stroke={colors.teal} strokeWidth={1.3} />
      <Line x1={294} y1={66} x2={312} y2={54} stroke={colors.teal} strokeWidth={2} strokeLinecap="round" />
      <Path d="M312 54 L320 48 M312 54 L320 62" stroke={colors.teal} strokeWidth={1.7} strokeLinecap="round" />
      <Path d="M268 26 Q294 36 312 52" stroke={colors.teal} strokeWidth={0.85} strokeDasharray="2.4 3" opacity={0.7} fill="none" />
      <Path d="M258 20 Q290 30 316 46" stroke={colors.teal} strokeWidth={0.85} strokeDasharray="2.4 3" opacity={0.4} fill="none" />
    </G>
  </>
);

export const FeatureHero: React.FC<Props> = ({ id, title }) => (
  <View style={styles.host}>
    <Svg width="100%" height="100%" viewBox="0 0 358 200" preserveAspectRatio="xMidYMid slice">
      <Defs>
        <RadialGradient id="fhBg" cx="60%" cy="80%" r="120%">
          <Stop offset="0" stopColor="#16252a" />
          <Stop offset="0.55" stopColor="#0E1417" />
          <Stop offset="1" stopColor="#08090c" />
        </RadialGradient>
      </Defs>
      <Rect x={0} y={0} width={358} height={200} fill="url(#fhBg)" />
      {id === 'defect' && <DefectScene />}
      {id === 'toolship' && <ToolshipScene />}
      {id === 'free' && <FreeScene />}
    </Svg>
    <Text style={styles.kicker}>{id.toUpperCase()} · 16:9</Text>
    <View style={styles.tag}>
      <View style={styles.tagDot} />
      <Text style={styles.tagText}>Frankie · {title}</Text>
    </View>
  </View>
);

const styles = StyleSheet.create({
  host: {
    height: 200,
    borderRadius: radii.rCard,
    overflow: 'hidden',
    backgroundColor: '#0E1417',
    borderWidth: 1,
    borderColor: colors.hairline,
  },
  kicker: {
    position: 'absolute',
    top: 12, left: 14,
    color: colors.teal,
    fontFamily: mono,
    fontSize: 10.5,
    opacity: 0.8,
    letterSpacing: 0.4,
  },
  tag: {
    position: 'absolute',
    bottom: 12, right: 14,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 999,
    backgroundColor: 'rgba(15,17,21,0.6)',
    borderWidth: 1,
    borderColor: colors.hairlineStrong,
  },
  tagDot: {
    width: 5, height: 5, borderRadius: 3, backgroundColor: colors.teal, marginRight: 6,
  },
  tagText: { color: colors.text, fontSize: 11, lineHeight: 16 },
});

export default FeatureHero;
