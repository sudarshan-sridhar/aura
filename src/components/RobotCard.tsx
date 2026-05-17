import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, radius, shadow, spacing, type } from '../theme/tokens';
import { Pill } from './Pill';

interface Props {
  name: string;
  expansion: string;
  subtitle: string;
  features: string[];
  status: 'online' | 'offline' | 'unknown';
  onNewChat: () => void;
  onManual: () => void;
  onOpen?: () => void;
}

const STATUS_LABEL: Record<Props['status'], string> = {
  online: 'Online',
  offline: 'Offline',
  unknown: 'Checking',
};

const STATUS_TONE: Record<Props['status'], 'ok' | 'danger' | 'neutral'> = {
  online: 'ok',
  offline: 'danger',
  unknown: 'neutral',
};

export const RobotCard: React.FC<Props> = ({
  name, expansion, subtitle, features, status, onNewChat, onManual, onOpen,
}) => {
  return (
    <Pressable onPress={onOpen} style={({ pressed }) => [
      styles.card,
      pressed && styles.cardPressed,
    ]}>
      <View style={styles.row}>
        <View style={{ flex: 1 }}>
          <Text style={type.h1}>{name}</Text>
          <Text style={[type.caption, { marginTop: 2 }]}>{expansion}</Text>
          <Text style={[type.bodyMuted, { marginTop: 4 }]}>{subtitle}</Text>
        </View>
        <Pill label={STATUS_LABEL[status]} tone={STATUS_TONE[status]} />
      </View>

      <View style={styles.featureRow}>
        {features.map((f) => (
          <View key={f} style={styles.chip}>
            <Text style={styles.chipText}>{f}</Text>
          </View>
        ))}
      </View>

      <View style={styles.ctaRow}>
        <Pressable onPress={onNewChat} style={[styles.cta, styles.ctaPrimary]}>
          <Text style={styles.ctaPrimaryText}>+ New chat</Text>
        </Pressable>
        <Pressable onPress={onManual} style={[styles.cta, styles.ctaSecondary]}>
          <Text style={styles.ctaSecondaryText}>Manual</Text>
        </Pressable>
      </View>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.panel,
    padding: spacing.xl,
    borderRadius: radius.card,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: spacing.lg,
    ...shadow.card,
  },
  cardPressed: { backgroundColor: colors.panel2 },
  row: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.md },
  featureRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginTop: spacing.lg,
  },
  chip: {
    backgroundColor: colors.panel2,
    paddingHorizontal: spacing.md,
    paddingVertical: 6,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
  },
  chipText: { ...type.caption, color: colors.text },
  ctaRow: {
    flexDirection: 'row',
    gap: spacing.md,
    marginTop: spacing.xl,
  },
  cta: {
    flex: 1,
    paddingVertical: spacing.md,
    borderRadius: radius.control,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 48,
  },
  ctaPrimary: { backgroundColor: colors.accent },
  ctaPrimaryText: { ...type.label, color: colors.bg, fontSize: 14 },
  ctaSecondary: { backgroundColor: colors.panel2, borderWidth: 1, borderColor: colors.border },
  ctaSecondaryText: { ...type.label, color: colors.text, fontSize: 14 },
});
