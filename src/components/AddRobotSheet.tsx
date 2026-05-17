// Add-robot bottom sheet. Slide-up modal explaining that pairing is not yet
// available and offering a "Notify me when ready" CTA (stub).

import React from 'react';
import { Alert, Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, radii } from '../theme/tokens';
import { Card } from './Card';
import { Btn } from './Btn';
import { Ico } from './icons/Ico';

interface Props {
  visible: boolean;
  onDismiss: () => void;
}

export const AddRobotSheet: React.FC<Props> = ({ visible, onDismiss }) => (
  <Modal
    transparent
    animationType="slide"
    visible={visible}
    onRequestClose={onDismiss}
    statusBarTranslucent
  >
    <Pressable style={styles.scrim} onPress={onDismiss} />
    <View style={styles.host} pointerEvents="box-none">
      <View style={styles.sheet}>
        <View style={styles.grab} />
        <Text style={styles.kicker}>PAIR A ROBOT</Text>
        <Text style={styles.title}>One robot for now</Text>
        <Text style={styles.body}>
          AURA is designed for a fleet. Wi-Fi and Bluetooth pairing arrive with firmware 2.0 in Q3.
          Frankie is the first supported model.
        </Text>
        <View style={styles.cardsRow}>
          <Card style={styles.infoCard} padding={14}>
            <Ico name="wifi" size={20} color={colors.teal} stroke={1.7} />
            <Text style={styles.cardTitle}>Wi-Fi</Text>
            <Text style={styles.cardSub}>Same SSID required</Text>
          </Card>
          <View style={{ width: 10 }} />
          <Card style={styles.infoCard} padding={14}>
            <Ico name="bluetooth" size={20} color={colors.teal} stroke={1.7} />
            <Text style={styles.cardTitle}>Bluetooth LE</Text>
            <Text style={styles.cardSub}>Range up to 10 m</Text>
          </Card>
        </View>
        <View style={{ marginTop: 18 }}>
          <Btn
            variant="primary"
            full
            onPress={() => {
              onDismiss();
              Alert.alert('Got it', 'You will get one push when pairing is ready.');
            }}
          >
            Notify me when ready
          </Btn>
        </View>
        <Text style={styles.footer}>You will get one push, no marketing.</Text>
      </View>
    </View>
  </Modal>
);

const styles = StyleSheet.create({
  scrim: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  host: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: radii.rSheet,
    borderTopRightRadius: radii.rSheet,
    borderWidth: 1,
    borderColor: colors.hairline,
    paddingHorizontal: 22,
    paddingTop: 12,
    paddingBottom: 32,
  },
  grab: {
    width: 36, height: 4, borderRadius: 2,
    backgroundColor: colors.hairlineStrong,
    alignSelf: 'center',
    marginBottom: 18,
  },
  kicker: {
    fontSize: 12, lineHeight: 16,
    letterSpacing: 1.7,
    textTransform: 'uppercase',
    color: colors.muted,
    fontWeight: '500',
    marginBottom: 6,
  },
  title: {
    fontSize: 22, lineHeight: 28, fontWeight: '600', color: colors.text, letterSpacing: -0.2,
  },
  body: {
    marginTop: 6,
    color: colors.muted,
    fontSize: 13,
    lineHeight: 20,
  },
  cardsRow: { flexDirection: 'row', marginTop: 18 },
  infoCard: { flex: 1 },
  cardTitle: { color: colors.text, fontSize: 15, fontWeight: '500', marginTop: 8 },
  cardSub: { color: colors.muted, fontSize: 12, marginTop: 2 },
  footer: { color: colors.faint, fontSize: 12, textAlign: 'center', marginTop: 10 },
});

export default AddRobotSheet;
