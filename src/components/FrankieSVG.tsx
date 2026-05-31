import React from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Circle, G, Line, Rect, Text as SvgText } from 'react-native-svg';
import { colors } from '../theme/tokens';
import type { Joint } from '../api/arm';

interface Props {
  selected: Joint | 'gripper' | null;
  onSelect: (part: Joint | 'gripper') => void;
}

/**
 * Side-view schematic of the arm. Five tap zones: base (rotational pedestal),
 * shoulder (upper-arm hinge), elbow, wrist, gripper. The selected part
 * pulses with the accent color; others render in muted panel tones.
 */
export const ArmSchematicSVG: React.FC<Props> = ({ selected, onSelect }) => {
  const fillFor = (part: Joint | 'gripper'): string =>
    selected === part ? colors.accent : colors.panel2;
  const strokeFor = (part: Joint | 'gripper'): string =>
    selected === part ? colors.accent : colors.border;

  return (
    <View style={styles.wrap}>
      <Svg viewBox="0 0 200 320" width="100%" height="100%">
        {/* Table line */}
        <Line x1="0" y1="290" x2="200" y2="290" stroke={colors.border} strokeWidth="1.5" />

        {/* Base pedestal */}
        <G onPress={() => onSelect('base')}>
          <Rect
            x="60" y="240" width="80" height="50" rx="6"
            fill={fillFor('base')} stroke={strokeFor('base')} strokeWidth="2"
          />
          <SvgText x="100" y="270" fill={colors.text} fontSize="11" textAnchor="middle">
            BASE
          </SvgText>
        </G>

        {/* Shoulder (upper arm) */}
        <G onPress={() => onSelect('shoulder')}>
          <Rect
            x="85" y="150" width="30" height="95" rx="6"
            fill={fillFor('shoulder')} stroke={strokeFor('shoulder')} strokeWidth="2"
          />
          <Circle cx="100" cy="240" r="6" fill={colors.bg} stroke={strokeFor('shoulder')} strokeWidth="1.5" />
          <SvgText x="100" y="200" fill={colors.text} fontSize="10" textAnchor="middle">
            SHOULDER
          </SvgText>
        </G>

        {/* Elbow (forearm) */}
        <G onPress={() => onSelect('elbow')}>
          <Rect
            x="85" y="80" width="30" height="75" rx="6"
            fill={fillFor('elbow')} stroke={strokeFor('elbow')} strokeWidth="2"
          />
          <Circle cx="100" cy="150" r="6" fill={colors.bg} stroke={strokeFor('elbow')} strokeWidth="1.5" />
          <SvgText x="100" y="120" fill={colors.text} fontSize="10" textAnchor="middle">
            ELBOW
          </SvgText>
        </G>

        {/* Wrist */}
        <G onPress={() => onSelect('wrist')}>
          <Rect
            x="88" y="40" width="24" height="42" rx="5"
            fill={fillFor('wrist')} stroke={strokeFor('wrist')} strokeWidth="2"
          />
          <Circle cx="100" cy="80" r="5" fill={colors.bg} stroke={strokeFor('wrist')} strokeWidth="1.5" />
          <SvgText x="100" y="65" fill={colors.text} fontSize="9" textAnchor="middle">
            WRIST
          </SvgText>
        </G>

        {/* Gripper jaws */}
        <G onPress={() => onSelect('gripper')}>
          <Rect
            x="82" y="12" width="10" height="28" rx="2"
            fill={fillFor('gripper')} stroke={strokeFor('gripper')} strokeWidth="2"
          />
          <Rect
            x="108" y="12" width="10" height="28" rx="2"
            fill={fillFor('gripper')} stroke={strokeFor('gripper')} strokeWidth="2"
          />
          <SvgText x="100" y="8" fill={colors.muted} fontSize="9" textAnchor="middle">
            GRIPPER
          </SvgText>
        </G>
      </Svg>
    </View>
  );
};

const styles = StyleSheet.create({
  wrap: { flex: 1, padding: 8, alignItems: 'center', justifyContent: 'center' },
});
