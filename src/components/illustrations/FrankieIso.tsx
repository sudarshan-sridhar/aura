// Small isometric Frankie render — used on the Home hero card.
// Ports the SVG from design/aura-screen-home.jsx FrankieRender().

import React from 'react';
import { View } from 'react-native';
import Svg, {
  Circle, Defs, G, Line, Path, RadialGradient, Rect, Stop, Text as SvgText,
} from 'react-native-svg';
import { colors, mono } from '../../theme/tokens';

interface Props {
  width?: number;
  height?: number;
}

export const FrankieIso: React.FC<Props> = ({ width = 122, height = 240 }) => (
  <View
    style={{
      width,
      height,
      borderLeftWidth: 1,
      borderLeftColor: colors.hairline,
    }}
  >
    <Svg width={width} height={height} viewBox="0 0 122 240">
      <Defs>
        <RadialGradient id="frBg" cx="100%" cy="60%" r="120%">
          <Stop offset="0" stopColor="#16252a" />
          <Stop offset="0.55" stopColor="#0E1417" />
          <Stop offset="1" stopColor="#0A0E12" />
        </RadialGradient>
      </Defs>
      <Rect x={0} y={0} width={122} height={240} fill="url(#frBg)" />
      <G opacity={0.55}>
        <Path d="M10 210 L61 226 L112 210 L61 194 Z" fill="#0f1418" stroke={colors.hairlineStrong} />
        <Path d="M28 206 L61 216 L94 206" stroke="rgba(77,208,225,0.18)" fill="none" strokeWidth={0.55} />
        <Path d="M44 202 L61 207 L78 202" stroke="rgba(77,208,225,0.18)" fill="none" strokeWidth={0.55} />
      </G>
      <Rect x={46} y={182} width={30} height={18} rx={2} fill="#1A1D24" stroke={colors.hairlineStrong} />
      <Rect x={51} y={174} width={20} height={10} rx={1.5} fill="#0F1115" stroke={colors.hairlineStrong} />
      <Circle cx={61} cy={174} r={3.6} fill="#0F1115" stroke={colors.teal} strokeWidth={1.4} />
      <Line x1={61} y1={174} x2={61} y2={116} stroke={colors.teal} strokeWidth={2.6} strokeLinecap="round" />
      <Circle cx={61} cy={116} r={4.2} fill="#0F1115" stroke={colors.teal} strokeWidth={1.6} />
      <Line x1={61} y1={116} x2={34} y2={76} stroke={colors.teal} strokeWidth={2.4} strokeLinecap="round" />
      <Circle cx={34} cy={76} r={3.8} fill="#0F1115" stroke={colors.teal} strokeWidth={1.5} />
      <Line x1={34} y1={76} x2={80} y2={48} stroke={colors.teal} strokeWidth={2.3} strokeLinecap="round" />
      <Circle cx={80} cy={48} r={3.4} fill="#0F1115" stroke={colors.teal} strokeWidth={1.5} />
      <Line x1={80} y1={48} x2={96} y2={36} stroke={colors.teal} strokeWidth={2} strokeLinecap="round" />
      <Path d="M96 36 L106 30 M96 36 L104 44" stroke={colors.teal} strokeWidth={1.7} strokeLinecap="round" />
      <Circle cx={61} cy={116} r={14} fill={colors.teal} opacity={0.05} />
      <SvgText
        x={width - 10}
        y={20}
        fill={colors.teal}
        opacity={0.7}
        fontSize={9}
        fontFamily={mono}
        textAnchor="end"
      >
        5DOF
      </SvgText>
      <SvgText x={10} y={222} fill={colors.muted} opacity={0.55} fontSize={8.5} fontFamily={mono}>
        J1·J2·J3
      </SvgText>
      <SvgText x={10} y={233} fill={colors.muted} opacity={0.55} fontSize={8.5} fontFamily={mono}>
        J4·GRIP
      </SvgText>
    </Svg>
  </View>
);

export default FrankieIso;
