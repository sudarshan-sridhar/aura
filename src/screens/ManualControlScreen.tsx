// MANUAL CONTROL — landscape-locked.
// Left 60%: live MJPEG feed (per robot) + Live pill.
// Right 40%: drive pad (forward / back / strafe / rotate), arm Home + gripper
// Open/Close, and a Stop button. All wired to the orchestrator with ?robot=.
// E-stop FAB bottom-right hits /api/estop.

import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Alert, Pressable, ScrollView, StyleSheet, Text, View,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import * as ScreenOrientation from 'expo-screen-orientation';
import { useFocusEffect } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { colors, radii } from '../theme/tokens';
import { Ico, type IcoName } from '../components/icons/Ico';
import { CameraView } from '../components/CameraView';
import { EStopFab } from '../components/EStopFab';
import { StatusPill } from '../components/StatusPill';
import {
  drive, stop, armHome, gripper, armIk, arm, getHealth, type RobotId,
} from '../api/symbion';
import type { RootStackParamList } from '../navigation/RootNavigator';

type Props = NativeStackScreenProps<RootStackParamList, 'Manual'>;

const DRIVE_VELOCITY = 50;   // orchestrator velocity units
const DRIVE_RATE = 40;       // angular rate units
const DRIVE_DURATION = 600;  // ms per nudge

export const ManualControlScreen: React.FC<Props> = ({ route, navigation }) => {
  const robotName = route.params?.robotName ?? 'Noma';
  const robotId: RobotId = robotName.toLowerCase() === 'nyx' ? 'nyx' : 'noma';

  const insets = useSafeAreaInsets();
  const rightGutter = Math.max(insets.right, 12) + 8;   // clear the landscape nav bar
  const [busy, setBusy] = useState(false);
  const [reachable, setReachable] = useState(false);

  useEffect(() => {
    navigation.setOptions({ headerShown: false });
    // Stay in the phone's natural (portrait) orientation; the layout is a
    // single vertical column so it fits any screen.
    void ScreenOrientation.unlockAsync();
    return () => {
      void ScreenOrientation.lockAsync(ScreenOrientation.OrientationLock.PORTRAIT_UP);
    };
  }, [navigation]);

  const refresh = useCallback(async () => {
    try {
      const h = await getHealth();
      setReachable(h.robots?.[robotId]?.reachable ?? false);
    } catch { setReachable(false); }
  }, [robotId]);

  useFocusEffect(useCallback(() => {
    void refresh();
    const id = setInterval(refresh, 5000);
    return () => clearInterval(id);
  }, [refresh]));

  const run = useCallback(async (label: string, fn: () => Promise<unknown>) => {
    if (busy) return;
    setBusy(true);
    try { await fn(); }
    catch (e) { Alert.alert(`${label} failed`, e instanceof Error ? e.message : String(e)); }
    finally { setBusy(false); }
  }, [busy]);

  const onDrive = (direction: number, angular = 0) =>
    run('Drive', () => drive(robotId, {
      velocity: angular ? 0 : DRIVE_VELOCITY,
      direction,
      angular_rate: angular,
      duration: DRIVE_DURATION,
    }));

  // Manual arm positioning via IK (cm). Starts at the natural ready pose;
  // nudge buttons move the gripper so you can line up and pick stuff up.
  const pose = useRef({ x: 0, y: 13, z: 6, pitch: -35 });
  const nudge = (dy = 0, dz = 0, dpitch = 0) => {
    const p = pose.current;
    p.y = Math.max(6, Math.min(26, p.y + dy));
    p.z = Math.max(-3, Math.min(24, p.z + dz));
    p.pitch = Math.max(-90, Math.min(45, p.pitch + dpitch));
    run('Arm', () => armIk(robotId, p.x, p.y, p.z, p.pitch, 700));
  };

  // Raw per-joint servo control. The board can't report position, so we
  // track from a known centered baseline (tap Center first).
  const servos = useRef<Record<string, number>>({ 3: 1500, 4: 1500, 5: 1500, 6: 1500 });
  const centerArm = () => {
    servos.current = { 3: 1500, 4: 1500, 5: 1500, 6: 1500 };
    run('Center', () => arm(robotId, { ...servos.current }, 1000));
  };
  const jog = (id: 3 | 4 | 5 | 6, delta: number) => {
    const next = Math.max(700, Math.min(2300, servos.current[id] + delta));
    servos.current[id] = next;
    run('Servo', () => arm(robotId, { [id]: next }, 350));
  };

  return (
    <SafeAreaView edges={['top', 'left', 'right', 'bottom']} style={styles.safe}>
      <View style={styles.header}>
        <Pressable onPress={() => navigation.goBack()} style={styles.back} hitSlop={8}>
          <Ico name="back" size={22} color={colors.text} />
        </Pressable>
        <View style={{ flex: 1 }}>
          <Text style={styles.headerKicker}>{robotName.toUpperCase()}</Text>
          <Text style={styles.headerTitle}>Manual Control</Text>
        </View>
        <View style={{ marginRight: rightGutter }}>
          <StatusPill status={reachable ? 'Online' : 'Offline'} />
        </View>
      </View>

      {/* single vertical column: camera on top, controls below (fits any phone) */}
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.ctlContent}
        showsVerticalScrollIndicator
      >
        <View style={styles.camCard}>
          <CameraView robot={robotId} available={reachable} rounded={false} style={styles.camFill} />
          <View style={styles.livePill}>
            <View style={[styles.liveDot, { backgroundColor: reachable ? colors.green : colors.muted }]} />
            <Text style={styles.liveText}>{reachable ? 'Live' : 'Offline'}</Text>
          </View>
        </View>

        <Text style={[styles.sectionLabel, { marginTop: 18 }]}>DRIVE</Text>
          <View style={styles.pad}>
            <View style={styles.padRow}>
              <PadBtn icon="chevD" rot={180} onPress={() => onDrive(0)} disabled={busy} />
            </View>
            <View style={styles.padRow}>
              <PadBtn icon="back" onPress={() => onDrive(270)} disabled={busy} />
              <Pressable onPress={() => run('Stop', () => stop(robotId))} style={styles.padStop} disabled={busy}>
                <Text style={styles.padStopText}>STOP</Text>
              </Pressable>
              <PadBtn icon="chevR" onPress={() => onDrive(90)} disabled={busy} />
            </View>
            <View style={styles.padRow}>
              <PadBtn icon="chevD" onPress={() => onDrive(180)} disabled={busy} />
            </View>
            <View style={styles.rotRow}>
              <Pressable onPress={() => onDrive(0, -DRIVE_RATE)} style={styles.rotBtn} disabled={busy}>
                <Text style={styles.rotText}>Rotate L</Text>
              </Pressable>
              <Pressable onPress={() => onDrive(0, DRIVE_RATE)} style={styles.rotBtn} disabled={busy}>
                <Text style={styles.rotText}>Rotate R</Text>
              </Pressable>
            </View>
          </View>

          <Text style={[styles.sectionLabel, { marginTop: 14 }]}>ARM POSITION</Text>
          <View style={styles.gripperRow}>
            <Pressable onPress={() => nudge(0, 2, 0)} disabled={busy} style={styles.gripperBtn}>
              <Text style={styles.gripperBtnText}>Up</Text>
            </Pressable>
            <Pressable onPress={() => nudge(0, -2, 0)} disabled={busy} style={styles.gripperBtn}>
              <Text style={styles.gripperBtnText}>Down</Text>
            </Pressable>
            <Pressable onPress={() => nudge(2, 0, 0)} disabled={busy} style={styles.gripperBtn}>
              <Text style={styles.gripperBtnText}>Reach</Text>
            </Pressable>
            <Pressable onPress={() => nudge(-2, 0, 0)} disabled={busy} style={styles.gripperBtn}>
              <Text style={styles.gripperBtnText}>Pull</Text>
            </Pressable>
          </View>
          <View style={[styles.gripperRow, { marginTop: 8 }]}>
            <Pressable onPress={() => nudge(0, 0, 12)} disabled={busy} style={styles.gripperBtn}>
              <Text style={styles.gripperBtnText}>Tilt up</Text>
            </Pressable>
            <Pressable onPress={() => nudge(0, 0, -12)} disabled={busy} style={styles.gripperBtn}>
              <Text style={styles.gripperBtnText}>Tilt dn</Text>
            </Pressable>
          </View>

          <Text style={[styles.sectionLabel, { marginTop: 14 }]}>GRIPPER</Text>
          <View style={styles.gripperRow}>
            <Pressable onPress={() => run('Gripper', () => gripper(robotId, 'open'))} disabled={busy} style={styles.gripperBtn}>
              <Text style={styles.gripperBtnText}>Open</Text>
            </Pressable>
            <Pressable onPress={() => run('Gripper', () => gripper(robotId, 'close'))} disabled={busy} style={styles.gripperBtn}>
              <Text style={styles.gripperBtnText}>Close</Text>
            </Pressable>
          </View>

          <Text style={[styles.sectionLabel, { marginTop: 14 }]}>SERVOS (raw joints)</Text>
          <Pressable onPress={centerArm} disabled={busy} style={[styles.gripperBtn, { marginBottom: 6 }]}>
            <Text style={styles.gripperBtnText}>Center all</Text>
          </Pressable>
          {([
            { id: 6, label: 'Base' },
            { id: 5, label: 'Shoulder' },
            { id: 4, label: 'Elbow' },
            { id: 3, label: 'Wrist' },
          ] as const).map((j) => (
            <View key={j.id} style={[styles.gripperRow, { marginTop: 6, alignItems: 'center' }]}>
              <Text style={styles.servoLabel}>{j.label}</Text>
              <Pressable onPress={() => jog(j.id, -80)} disabled={busy} style={styles.servoBtn}>
                <Text style={styles.gripperBtnText}>-</Text>
              </Pressable>
              <Pressable onPress={() => jog(j.id, 80)} disabled={busy} style={styles.servoBtn}>
                <Text style={styles.gripperBtnText}>+</Text>
              </Pressable>
            </View>
          ))}

          <Pressable
            onPress={() => run('Home', () => armHome(robotId))}
            disabled={busy}
            style={({ pressed }) => [styles.homeBtn, { marginTop: 16 }, pressed && { opacity: 0.85 }, busy && { opacity: 0.5 }]}
          >
            <Ico name="homeArm" size={18} color={colors.teal} stroke={1.7} />
            <Text style={styles.homeText}>Arm home</Text>
          </Pressable>
      </ScrollView>

      <EStopFab />
    </SafeAreaView>
  );
};

const PadBtn: React.FC<{ icon: IcoName; rot?: number; onPress: () => void; disabled?: boolean }> = ({
  icon, rot = 0, onPress, disabled,
}) => (
  <Pressable
    onPress={onPress}
    disabled={disabled}
    style={({ pressed }) => [styles.padBtn, pressed && { opacity: 0.8 }, disabled && { opacity: 0.5 }]}
  >
    <View style={{ transform: [{ rotate: `${rot}deg` }] }}>
      <Ico name={icon} size={22} color={colors.text} stroke={1.8} />
    </View>
  </Pressable>
);

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  header: {
    flexDirection: 'row', alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1, borderBottomColor: colors.hairline,
    backgroundColor: colors.bg,
  },
  back: { width: 56, height: 44, alignItems: 'center', justifyContent: 'center' },
  headerKicker: {
    color: colors.muted, fontSize: 10,
    letterSpacing: 2, textTransform: 'uppercase', fontWeight: '500',
  },
  headerTitle: { color: colors.text, fontSize: 15, fontWeight: '600', marginTop: 1 },

  scroll: { flex: 1, backgroundColor: colors.bg },
  camCard: {
    width: '100%',
    aspectRatio: 4 / 3,
    position: 'relative',
    backgroundColor: '#070a0d',
    borderRadius: radii.rCard,
    borderWidth: 1, borderColor: colors.hairline,
    overflow: 'hidden',
  },
  camFill: { flex: 1, width: '100%', height: '100%' },
  livePill: {
    position: 'absolute', top: 12, left: 12,
    flexDirection: 'row', alignItems: 'center', gap: 6,
    paddingHorizontal: 9, paddingVertical: 4,
    backgroundColor: 'rgba(15,17,21,0.7)',
    borderRadius: radii.rPill,
    borderWidth: 1, borderColor: colors.hairlineStrong,
  },
  liveDot: { width: 5, height: 5, borderRadius: 3, backgroundColor: colors.green },
  liveText: { color: colors.text, fontSize: 11, fontWeight: '500' },

  ctlContent: {
    paddingHorizontal: 16, paddingTop: 12, paddingBottom: 110,
  },
  sectionLabel: {
    color: colors.muted, fontSize: 10, letterSpacing: 1.8,
    textTransform: 'uppercase', fontWeight: '500', marginBottom: 8,
  },

  pad: { alignItems: 'center' },
  padRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginVertical: 4 },
  padBtn: {
    width: 56, height: 48, borderRadius: radii.rCtrl,
    backgroundColor: colors.surface,
    borderWidth: 1, borderColor: colors.hairlineStrong,
    alignItems: 'center', justifyContent: 'center',
  },
  padStop: {
    width: 56, height: 48, borderRadius: radii.rCtrl,
    backgroundColor: colors.surface2,
    borderWidth: 1, borderColor: colors.hairlineStrong,
    alignItems: 'center', justifyContent: 'center',
  },
  padStopText: { color: colors.muted, fontSize: 11, fontWeight: '700', letterSpacing: 1 },
  rotRow: { flexDirection: 'row', gap: 8, marginTop: 8, alignSelf: 'stretch' },
  rotBtn: {
    flex: 1,
    paddingHorizontal: 14, height: 40,
    borderRadius: radii.rPill,
    backgroundColor: colors.surface,
    borderWidth: 1, borderColor: colors.hairlineStrong,
    alignItems: 'center', justifyContent: 'center',
  },
  rotText: { color: colors.text, fontSize: 13, fontWeight: '500' },

  gripperRow: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    padding: 4,
    backgroundColor: colors.bg,
    borderRadius: radii.rPill,
    borderWidth: 1, borderColor: colors.hairline,
  },
  gripperBtn: {
    flex: 1, paddingVertical: 12,
    alignItems: 'center', justifyContent: 'center',
    borderRadius: radii.rPill,
    backgroundColor: colors.surface,
  },
  gripperBtnText: { color: colors.text, fontSize: 14, fontWeight: '500' },
  servoLabel: { color: colors.muted, fontSize: 13, width: 78 },
  servoBtn: {
    flex: 1, paddingVertical: 10,
    alignItems: 'center', justifyContent: 'center',
    borderRadius: radii.rPill,
    backgroundColor: colors.surface,
    marginLeft: 6,
  },

  homeBtn: {
    height: 48,
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8,
    backgroundColor: colors.surface,
    borderWidth: 1, borderColor: colors.hairlineStrong,
    borderRadius: radii.rCtrl,
  },
  homeText: { color: colors.text, fontSize: 15, fontWeight: '500' },
});

export default ManualControlScreen;
