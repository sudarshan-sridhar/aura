// Status pill — green/amber/red/muted dot + label, hairline border.

import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { colors, radii } from '../theme/tokens';

export type StatusKind = 'Online' | 'Offline' | 'Calibrating' | 'Recording' | 'Live';

interface Props {
  status: StatusKind | string;
  dot?: boolean;
}

const MAP: Record<string, { color: string; label: string }> = {
  Online: { color: colors.green, label: 'Online' },
  Offline: { color: colors.muted, label: 'Offline' },
  Calibrating: { color: colors.amber, label: 'Calibrating' },
  Recording: { color: colors.red, label: 'Recording' },
  Live: { color: colors.green, label: 'Live' },
};

export const StatusPill: React.FC<Props> = ({ status, dot = true }) => {
  const m = MAP[status] ?? { color: colors.muted, label: String(status) };
  return (
    <View style={styles.pill}>
      {dot && (
        <View
          style={[
            styles.dot,
            { backgroundColor: m.color, shadowColor: m.color },
          ]}
        />
      )}
      <Text style={styles.label}>{m.label}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: 4,
    paddingBottom: 4,
    paddingLeft: 8,
    paddingRight: 10,
    borderRadius: radii.rPill,
    backgroundColor: 'rgba(232,234,237,0.04)',
    borderWidth: 1,
    borderColor: colors.hairline,
    alignSelf: 'flex-start',
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginRight: 6,
    shadowOpacity: 0.6,
    shadowRadius: 4,
  },
  label: {
    fontSize: 12,
    lineHeight: 16,
    color: colors.text,
    fontWeight: '500',
  },
});

export default StatusPill;
