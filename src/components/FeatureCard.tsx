import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, radius, shadow, spacing, type } from '../theme/tokens';
import { Pill, PillTone } from './Pill';

interface Props {
  icon: string;
  title: string;
  description: string;
  tagLabel?: string;
  tagTone?: PillTone;
  onPress?: () => void;
}

export const FeatureCard: React.FC<Props> = ({
  icon, title, description, tagLabel, tagTone, onPress,
}) => (
  <Pressable onPress={onPress} style={({ pressed }) => [
    styles.card,
    pressed && styles.pressed,
  ]}>
    <View style={styles.header}>
      <Text style={styles.icon}>{icon}</Text>
      <View style={{ flex: 1 }}>
        <Text style={type.h2}>{title}</Text>
      </View>
      {tagLabel ? <Pill label={tagLabel} tone={tagTone ?? 'neutral'} /> : null}
    </View>
    <Text style={[type.bodyMuted, styles.desc]}>{description}</Text>
  </Pressable>
);

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.panel,
    padding: spacing.xl,
    borderRadius: radius.card,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: spacing.md,
    ...shadow.card,
  },
  pressed: { backgroundColor: colors.panel2 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  icon: { fontSize: 28 },
  desc: { marginTop: spacing.md, lineHeight: 21 },
});
