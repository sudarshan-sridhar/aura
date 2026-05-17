// E-Stop confirmation modal. Centered card with red disc + glyph,
// title, body, full-width red "Stop now", and a Cancel row.
// Awaits the server ack before dismissing.

import React, { useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, radii, shadow } from '../theme/tokens';
import { Ico } from './icons/Ico';
import { estop } from '../api/arm';

interface Props {
  visible: boolean;
  onDismiss: () => void;
}

export const EStopConfirm: React.FC<Props> = ({ visible, onDismiss }) => {
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const onStop = async () => {
    setBusy(true);
    setErr(null);
    try {
      await estop();
      onDismiss();
    } catch (e) {
      setErr(e instanceof Error ? e.message : 'Stop request failed.');
    } finally {
      setBusy(false);
    }
  };

  const close = () => { if (!busy) onDismiss(); };

  return (
    <Modal
      transparent
      animationType="fade"
      visible={visible}
      onRequestClose={close}
      statusBarTranslucent
    >
      <Pressable style={styles.scrim} onPress={close} />
      <View pointerEvents="box-none" style={styles.center}>
        <View style={[styles.sheet, shadow.modal]}>
          <View style={styles.chevWrap}>
            <Ico name="chevD" size={16} color={colors.faint} stroke={1.5} />
          </View>
          <View style={styles.disc}>
            <Ico name="estop" size={36} color={colors.red} stroke={1.6} />
          </View>
          <Text style={styles.title}>Stop Frankie?</Text>
          <Text style={styles.body}>
            Cuts power to the servos and aborts any running plan. Use this if motion looks unsafe.
          </Text>
          {err ? <Text style={styles.err}>{err}</Text> : null}
          <Pressable
            onPress={onStop}
            disabled={busy}
            style={({ pressed }) => [
              styles.stop,
              busy && { opacity: 0.7 },
              pressed && { opacity: 0.85 },
            ]}
          >
            <Text style={styles.stopLabel}>{busy ? 'Stopping…' : 'Stop now'}</Text>
          </Pressable>
          <Pressable onPress={close} style={styles.cancel} disabled={busy}>
            <Text style={styles.cancelLabel}>Cancel</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  scrim: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(4,6,9,0.78)',
  },
  center: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
  },
  sheet: {
    width: '100%',
    maxWidth: 360,
    backgroundColor: colors.surface,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: colors.hairlineStrong,
    paddingHorizontal: 22,
    paddingTop: 14,
    paddingBottom: 22,
    alignItems: 'center',
  },
  chevWrap: { marginBottom: 14, alignItems: 'center' },
  disc: {
    width: 68, height: 68, borderRadius: 34,
    backgroundColor: 'rgba(229,72,77,0.12)',
    borderWidth: 1,
    borderColor: 'rgba(229,72,77,0.45)',
    alignItems: 'center', justifyContent: 'center',
    marginBottom: 16,
  },
  title: {
    fontSize: 22, lineHeight: 28,
    fontWeight: '600',
    color: colors.text,
    letterSpacing: -0.2,
    textAlign: 'center',
  },
  body: {
    marginTop: 8,
    color: colors.muted,
    fontSize: 13,
    lineHeight: 20,
    textAlign: 'center',
    paddingHorizontal: 8,
  },
  err: {
    marginTop: 10,
    color: colors.red,
    fontSize: 12,
    textAlign: 'center',
  },
  stop: {
    marginTop: 22,
    alignSelf: 'stretch',
    height: 52,
    borderRadius: radii.rCtrl,
    backgroundColor: colors.red,
    alignItems: 'center', justifyContent: 'center',
  },
  stopLabel: { color: '#fff', fontSize: 15, fontWeight: '600', letterSpacing: 0.3 },
  cancel: {
    marginTop: 6,
    height: 44,
    alignSelf: 'stretch',
    alignItems: 'center', justifyContent: 'center',
  },
  cancelLabel: { color: colors.muted, fontSize: 15, fontWeight: '500' },
});

export default EStopConfirm;
