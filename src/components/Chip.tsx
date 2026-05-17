// Capability chip — small pill with optional leading icon.
// Accepts either { label, icon } (legacy) or { children, icon } shape.

import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { colors, radii } from '../theme/tokens';
import { Ico, type IcoName } from './icons/Ico';

interface Props {
  label?: string;
  children?: React.ReactNode;
  icon?: IcoName;
}

export const Chip: React.FC<Props> = ({ label, children, icon }) => (
  <View style={styles.chip}>
    {icon ? (
      <View style={{ marginRight: 6 }}>
        <Ico name={icon} size={13} color={colors.muted} stroke={1.7} />
      </View>
    ) : null}
    <Text style={styles.label}>{children ?? label}</Text>
  </View>
);

const styles = StyleSheet.create({
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: radii.rPill,
    backgroundColor: 'rgba(232,234,237,0.04)',
    borderWidth: 1,
    borderColor: colors.hairline,
    alignSelf: 'flex-start',
  },
  label: { color: colors.text, fontSize: 13, lineHeight: 18 },
});

export default Chip;
