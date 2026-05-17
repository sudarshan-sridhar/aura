// StatusPill — dot + label with a glow on the dot. Faint surface bg + hairline border.
// Backwards-compat: also exports `Pill` with the legacy `label` + `tone` API used
// in older screens.

import React from 'react';
import { Platform, StyleSheet, Text, View, type ViewStyle } from 'react-native';
import { colors, radius } from '../theme/tokens';

export type StatusKind = 'Online' | 'Offline' | 'Calibrating' | 'Recording' | 'Live' | string;

interface StatusPillProps {
  status?: StatusKind;
  dot?: boolean;
  style?: ViewStyle;
}

const MAP: Record<string, { color: string; label: string }> = {
  Online: { color: colors.green, label: 'Online' },
  Offline: { color: colors.muted, label: 'Offline' },
  Calibrating: { color: colors.amber, label: 'Calibrating' },
  Recording: { color: colors.red, label: 'Recording' },
  Live: { color: colors.green, label: 'Live' },
};

export const StatusPill: React.FC<StatusPillProps> = ({ status = 'Online', dot = true, style }) => {
  const m = MAP[status] ?? { color: colors.muted, label: status };
  return (
    <View style={[styles.pill, style]}>
      {dot ? (
        <View
          style={[
            styles.dot,
            {
              backgroundColor: m.color,
              shadowColor: m.color,
              ...Platform.select({
                ios: { shadowOffset: { width: 0, height: 0 }, shadowRadius: 4, shadowOpacity: 0.85 },
                android: { elevation: 3 },
                default: {},
              }),
            },
          ]}
        />
      ) : null}
      <Text style={styles.label}>{m.label}</Text>
    </View>
  );
};

// Legacy alias used by older screens. tone is ignored — design uses status names.
export type PillTone = 'neutral' | 'ok' | 'warn' | 'danger' | 'accent';
interface LegacyPillProps {
  label: string;
  tone?: PillTone;
}
export const Pill: React.FC<LegacyPillProps> = ({ label, tone }) => {
  const status: StatusKind =
    tone === 'ok' ? 'Online'
      : tone === 'warn' ? 'Calibrating'
        : tone === 'danger' ? 'Offline'
          : tone === 'accent' ? 'Live'
            : label;
  return <StatusPill status={status} />;
};

const styles = StyleSheet.create({
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: 4,
    paddingBottom: 4,
    paddingLeft: 8,
    paddingRight: 10,
    borderRadius: radius.rPill,
    backgroundColor: 'rgba(232,234,237,0.04)',
    borderWidth: 1,
    borderColor: colors.hairline,
    alignSelf: 'flex-start',
    gap: 6,
  },
  dot: { width: 6, height: 6, borderRadius: 3 },
  label: { color: colors.text, fontSize: 12, lineHeight: 16, fontWeight: '500' },
});
