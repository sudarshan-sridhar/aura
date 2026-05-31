import React, { useState } from 'react';
import { Alert, Pressable, StyleSheet, Text } from 'react-native';
import { colors, radius, spacing } from '../theme/tokens';
import { estop } from '../api/arm';

interface Props {
  floating?: boolean;
}

/**
 * Big red panic button. Floating prop pins it bottom-right with shadow so it
 * can sit on top of any screen. Confirms before firing so a stray tap doesn't
 * cut PWM mid-pickup.
 */
export const EStopButton: React.FC<Props> = ({ floating = true }) => {
  const [busy, setBusy] = useState(false);

  const onPress = () => {
    Alert.alert(
      'Emergency stop?',
      'This cuts servo PWM immediately. You will need to clear the e-stop before the robots move again.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'STOP',
          style: 'destructive',
          onPress: async () => {
            setBusy(true);
            try { await estop(); } finally { setBusy(false); }
          },
        },
      ],
    );
  };

  return (
    <Pressable
      onPress={onPress}
      disabled={busy}
      style={({ pressed }) => [
        styles.btn,
        floating && styles.floating,
        pressed && styles.pressed,
        busy && styles.busy,
      ]}
    >
      <Text style={styles.label}>E-STOP</Text>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  btn: {
    backgroundColor: colors.danger,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.md,
    borderRadius: radius.pill,
    minHeight: 52,
    alignItems: 'center',
    justifyContent: 'center',
  },
  floating: {
    position: 'absolute',
    bottom: spacing.xl,
    right: spacing.xl,
    elevation: 8,
    shadowColor: '#000',
    shadowOpacity: 0.45,
    shadowOffset: { width: 0, height: 6 },
    shadowRadius: 12,
  },
  pressed: { opacity: 0.85, transform: [{ scale: 0.98 }] },
  busy: { opacity: 0.5 },
  label: { color: '#fff', fontSize: 14, fontWeight: '800', letterSpacing: 1.5 },
});
