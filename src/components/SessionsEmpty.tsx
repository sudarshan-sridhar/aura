// Sessions empty state — two-bubble illustration + CTA.

import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Defs, Path, RadialGradient, Rect, Stop } from 'react-native-svg';
import { colors } from '../theme/tokens';
import { Btn } from './Btn';

interface Props {
  onStart: () => void;
}

export const SessionsEmpty: React.FC<Props> = ({ onStart }) => (
  <View style={styles.host}>
    <Svg width={140} height={110} viewBox="0 0 140 110">
      <Defs>
        <RadialGradient id="empGlow" cx="50%" cy="55%" r="55%">
          <Stop offset="0" stopColor={colors.teal} stopOpacity="0.10" />
          <Stop offset="1" stopColor={colors.teal} stopOpacity="0" />
        </RadialGradient>
      </Defs>
      <Rect width={140} height={110} fill="url(#empGlow)" />
      <Path
        d="M22 32 Q22 18 36 18 L96 18 Q110 18 110 32 L110 62 Q110 76 96 76 L60 76 L46 90 L48 76 L36 76 Q22 76 22 62 Z"
        fill="none"
        stroke="rgba(232,234,237,0.22)"
        strokeWidth={1.4}
        strokeLinejoin="round"
      />
      <Path
        d="M84 84 Q84 76 92 76 L120 76 Q128 76 128 84 L128 96 Q128 104 120 104 L102 104 L94 110 L96 104 L92 104 Q84 104 84 96 Z"
        fill="none"
        stroke={colors.tealEdge}
        strokeWidth={1.4}
        strokeLinejoin="round"
      />
      <Circle cx={50} cy={44} r={2.8} fill="rgba(232,234,237,0.30)" />
      <Circle cx={64} cy={44} r={2.8} fill="rgba(232,234,237,0.30)" />
      <Circle cx={78} cy={44} r={2.8} fill="rgba(232,234,237,0.30)" />
    </Svg>
    <Text style={styles.title}>No sessions yet</Text>
    <Text style={styles.body}>Frankie keeps the last 200 conversations here, per robot.</Text>
    <View style={{ marginTop: 22 }}>
      <Btn variant="primary" icon="plus" onPress={onStart}>Start your first session with Frankie</Btn>
    </View>
  </View>
);

const styles = StyleSheet.create({
  host: {
    alignItems: 'center',
    paddingTop: 48,
    paddingHorizontal: 24,
    paddingBottom: 24,
  },
  title: { color: colors.text, fontSize: 18, fontWeight: '600', marginTop: 14 },
  body: { color: colors.muted, fontSize: 13, lineHeight: 20, marginTop: 8, maxWidth: 260, textAlign: 'center' },
});

export default SessionsEmpty;
