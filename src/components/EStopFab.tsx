// E-Stop Floating Action Button. Tap opens the EStopConfirm modal,
// which POSTs /api/estop on confirm.

import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import { colors, shadow } from '../theme/tokens';
import { EStopConfirm } from './EStopConfirm';
import { useSettingsStore } from '../store/settingsStore';

interface Props {
  bottom?: number;
  right?: number;
  left?: number;
}

export const EStopFab: React.FC<Props> = ({ bottom = 24, right = 16, left }) => {
  const [open, setOpen] = useState(false);
  const haptics = useSettingsStore((s) => s.haptics);

  const handlePress = () => {
    if (haptics) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning).catch(() => undefined);
    }
    setOpen(true);
  };

  return (
    <>
      <Pressable
        accessibilityLabel="Emergency stop"
        onPress={handlePress}
        style={({ pressed }) => [
          styles.fab,
          shadow.estop,
          left != null ? { bottom, left } : { bottom, right },
          pressed && { transform: [{ scale: 0.97 }] },
        ]}
      >
        <View style={styles.ring}>
          <Text style={styles.stop}>STOP</Text>
        </View>
      </Pressable>
      <EStopConfirm visible={open} onDismiss={() => setOpen(false)} />
    </>
  );
};

const styles = StyleSheet.create({
  fab: {
    position: 'absolute',
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: colors.red,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 80,
    borderWidth: 1,
    borderColor: 'rgba(229,72,77,0.6)',
  },
  ring: {
    width: 46, height: 46, borderRadius: 23,
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.85)',
    alignItems: 'center', justifyContent: 'center',
  },
  stop: {
    color: '#fff',
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.5,
  },
});

export default EStopFab;
