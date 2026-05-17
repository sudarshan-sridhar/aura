// AURA Drawer. Wordmark + tagline header, operator chip, 5 menu items each
// with a 32px Ico tile. First item highlighted in tealDim + tealEdge to imply
// press state. Items 2..5 are Alert.alert stubs for the HackMI demo.

import React from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { DrawerContentComponentProps } from '@react-navigation/drawer';
import { colors, mono, radii } from '../theme/tokens';
import { Wordmark } from '../components/Wordmark';
import { Ico, type IcoName } from '../components/icons/Ico';
import { useSettingsStore } from '../store/settingsStore';

interface Item {
  icon: IcoName;
  label: string;
  sub?: string;
  onPress: () => void;
}

export const DrawerContent: React.FC<DrawerContentComponentProps> = () => {
  const name = useSettingsStore((s) => s.operatorName);
  const role = useSettingsStore((s) => s.operatorRole);
  const initials = name
    .split(/\s+/)
    .map((p) => p[0] ?? '')
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const items: Item[] = [
    {
      icon: 'plus',
      label: 'Register a new robot',
      sub: 'Wi-Fi or Bluetooth · coming soon',
      onPress: () => Alert.alert('Pairing', 'Wi-Fi and Bluetooth pairing arrive with firmware 2.0 in Q3.'),
    },
    {
      icon: 'cube',
      label: 'Supported models',
      sub: 'Frankie + 3 in development',
      onPress: () => Alert.alert('Models', 'Frankie is the first supported model. Three more are in development.'),
    },
    {
      icon: 'gear',
      label: 'Servo configurations',
      sub: 'Advanced per-robot calibration',
      onPress: () => Alert.alert('Servo configurations', 'Calibration lives on the robot. Edit via the backend.'),
    },
    {
      icon: 'info',
      label: 'Privacy',
      onPress: () => Alert.alert('Privacy', 'Voice and camera stay on your network. Reasoning calls go to your configured provider.'),
    },
    {
      icon: 'sparkle',
      label: 'About AURA',
      sub: 'Version · license · acknowledgements',
      onPress: () => Alert.alert('About AURA', 'AURA · Autonomous Unified Robotic Actions\nBuilt for HackMI 2026.'),
    },
  ];

  return (
    <SafeAreaView edges={['top']} style={styles.safe}>
      <View style={styles.brand}>
        <Wordmark size={18} />
        <Text style={styles.tagline}>Autonomous Unified Robotic Actions</Text>
      </View>

      <ScrollView contentContainerStyle={{ padding: 12 }}>
        <View style={styles.opChip}>
          <View style={styles.opAvatar}>
            <Text style={styles.opInitials}>{initials || 'A'}</Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.opName}>{name}</Text>
            <Text style={styles.opRole}>{role}</Text>
          </View>
        </View>

        {items.map((it, i) => (
          <Pressable
            key={it.label}
            onPress={it.onPress}
            style={[
              styles.item,
              i === 0 && styles.itemActive,
            ]}
          >
            <View
              style={[
                styles.iconTile,
                i === 0 && { backgroundColor: colors.tealDim, borderColor: colors.tealEdge },
              ]}
            >
              <Ico
                name={it.icon}
                size={16}
                color={i === 0 ? colors.teal : colors.muted}
                stroke={1.6}
              />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.itemLabel}>{it.label}</Text>
              {it.sub ? <Text style={styles.itemSub} numberOfLines={1}>{it.sub}</Text> : null}
            </View>
          </Pressable>
        ))}
      </ScrollView>

      <View style={styles.footer}>
        <Text style={styles.footerText}>v1.4.2 · build 1042</Text>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  brand: {
    padding: 22, paddingBottom: 18,
    borderBottomWidth: 1, borderBottomColor: colors.hairline,
  },
  tagline: { color: colors.muted, fontSize: 12, marginTop: 6, paddingLeft: 2 },

  opChip: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    padding: 12,
    borderRadius: radii.rCard,
    backgroundColor: colors.surface,
    borderWidth: 1, borderColor: colors.hairline,
    marginBottom: 16,
  },
  opAvatar: {
    width: 36, height: 36, borderRadius: 18,
    backgroundColor: colors.tealDim,
    borderWidth: 1, borderColor: colors.tealEdge,
    alignItems: 'center', justifyContent: 'center',
  },
  opInitials: { color: colors.teal, fontSize: 13, fontWeight: '600' },
  opName: { color: colors.text, fontSize: 15, fontWeight: '500' },
  opRole: { color: colors.muted, fontSize: 12, marginTop: 2 },

  item: {
    flexDirection: 'row', alignItems: 'center', gap: 14,
    padding: 12,
    borderRadius: 12,
    borderWidth: 1, borderColor: 'transparent',
    marginBottom: 2,
  },
  itemActive: { backgroundColor: colors.tealDim, borderColor: colors.tealEdge },
  iconTile: {
    width: 32, height: 32, borderRadius: 10,
    backgroundColor: colors.surface,
    borderWidth: 1, borderColor: colors.hairline,
    alignItems: 'center', justifyContent: 'center',
  },
  itemLabel: { color: colors.text, fontSize: 15 },
  itemSub: { color: colors.muted, fontSize: 12, marginTop: 2 },

  footer: {
    padding: 22, paddingTop: 14,
    borderTopWidth: 1, borderTopColor: colors.hairline,
  },
  footerText: { color: colors.faint, fontFamily: mono, fontSize: 10.5 },
});

export default DrawerContent;
