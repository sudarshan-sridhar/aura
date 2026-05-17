// MANUAL CONTROL — landscape-locked.
// Left 60%: live MJPEG feed + Live pill.
// Right 40%: iso arm (tap a joint to select), slider for the selected joint's
// angle, gripper Open/Close pill, Home button.

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Alert, Pressable, StyleSheet, Text, View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Slider from '@react-native-community/slider';
import * as ScreenOrientation from 'expo-screen-orientation';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { colors, mono, radii } from '../theme/tokens';
import { Ico } from '../components/icons/Ico';
import { CameraView } from '../components/CameraView';
import { EStopFab } from '../components/EStopFab';
import { StatusPill } from '../components/StatusPill';
import { ManualArmIso, type ManualJointId } from '../components/illustrations/ManualArmIso';
import {
  gripperClose, gripperOpen, home, jog, getState, type ArmState, type Joint,
} from '../api/arm';
import { usePiStore } from '../store/piStore';
import type { RootStackParamList } from '../navigation/RootNavigator';

type Props = NativeStackScreenProps<RootStackParamList, 'Manual'>;

const isAxisJoint = (id: ManualJointId): id is Joint =>
  id === 'base' || id === 'shoulder' || id === 'elbow' || id === 'wrist';

const JOINT_RANGE: Record<Joint, { min: number; max: number }> = {
  base: { min: -90, max: 90 },
  shoulder: { min: -90, max: 90 },
  elbow: { min: -90, max: 90 },
  wrist: { min: -90, max: 90 },
};

export const ManualControlScreen: React.FC<Props> = ({ navigation }) => {
  const [selected, setSelected] = useState<ManualJointId>('base');
  const [arm, setArm] = useState<ArmState | null>(null);
  const [busy, setBusy] = useState(false);
  // Live slider value (updated optimistically as the user drags) so the
  // readout responds instantly while a single commit is sent on release.
  const [sliderVal, setSliderVal] = useState<number>(0);
  const health = usePiStore((s) => s.health);

  useEffect(() => {
    navigation.setOptions({ headerShown: false });
    void ScreenOrientation.lockAsync(ScreenOrientation.OrientationLock.LANDSCAPE);
    return () => {
      void ScreenOrientation.lockAsync(ScreenOrientation.OrientationLock.PORTRAIT_UP);
    };
  }, [navigation]);

  const refreshState = useCallback(async () => {
    try {
      const r = await getState();
      setArm(r.arm);
    } catch { /* ignore */ }
  }, []);

  useEffect(() => {
    void refreshState();
    const id = setInterval(refreshState, 1500);
    return () => clearInterval(id);
  }, [refreshState]);

  // Re-seed slider whenever selection changes or arm state updates.
  useEffect(() => {
    if (isAxisJoint(selected) && arm?.joints?.[selected]) {
      setSliderVal(arm.joints[selected].angle_deg);
    }
  }, [selected, arm]);

  const sendJog = useCallback(async (deg: number) => {
    if (!isAxisJoint(selected) || busy) return;
    setBusy(true);
    try {
      const r = await jog(selected, Math.max(-90, Math.min(90, deg)));
      setArm(r.arm);
    } catch (e) {
      Alert.alert('Jog failed', e instanceof Error ? e.message : String(e));
    } finally { setBusy(false); }
  }, [selected, busy]);

  const onGripperOpen = useCallback(async () => {
    setBusy(true);
    try { const r = await gripperOpen(); setArm(r.arm); }
    catch (e) { Alert.alert('Gripper failed', e instanceof Error ? e.message : String(e)); }
    finally { setBusy(false); }
  }, []);

  const onGripperClose = useCallback(async () => {
    setBusy(true);
    try { const r = await gripperClose(); setArm(r.arm); }
    catch (e) { Alert.alert('Gripper failed', e instanceof Error ? e.message : String(e)); }
    finally { setBusy(false); }
  }, []);

  const onHome = useCallback(async () => {
    setBusy(true);
    try { const r = await home(); setArm(r.arm); }
    catch (e) { Alert.alert('Home failed', e instanceof Error ? e.message : String(e)); }
    finally { setBusy(false); }
  }, []);

  const gripperOpenState = (arm?.gripper_ratio ?? 0) < 0.5;

  const angles: Record<ManualJointId, number> = useMemo(() => ({
    base: arm?.joints?.base?.angle_deg ?? 0,
    shoulder: arm?.joints?.shoulder?.angle_deg ?? 0,
    elbow: arm?.joints?.elbow?.angle_deg ?? 0,
    wrist: arm?.joints?.wrist?.angle_deg ?? 0,
    gripper: (arm?.gripper_ratio ?? 0) * 100,
  }), [arm]);

  const range = isAxisJoint(selected) ? JOINT_RANGE[selected] : { min: 0, max: 100 };
  const currentDisplay = isAxisJoint(selected) ? sliderVal : (arm?.gripper_ratio ?? 0) * 100;

  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={styles.safe}>
      <View style={styles.header}>
        <Pressable onPress={() => navigation.goBack()} style={styles.back} hitSlop={8}>
          <Ico name="back" size={22} color={colors.text} />
        </Pressable>
        <View style={{ flex: 1 }}>
          <Text style={styles.headerKicker}>FRANKIE</Text>
          <Text style={styles.headerTitle}>Manual Control</Text>
        </View>
        <View style={{ marginRight: 60 }}>
          <StatusPill status={health === 'online' ? 'Online' : 'Offline'} />
        </View>
      </View>

      <View style={styles.body}>
        {/* LEFT 60% — live camera */}
        <View style={styles.camPanel}>
          <CameraView rounded={false} style={styles.camFill} />
          <View style={styles.livePill}>
            <View style={styles.liveDot} />
            <Text style={styles.liveText}>Live</Text>
          </View>
        </View>

        {/* RIGHT 40% — iso arm + slider */}
        <View style={styles.ctlPanel}>
          <ManualArmIso selected={selected} onSelect={setSelected} angles={angles} />

          <View style={styles.readoutRow}>
            <Text style={styles.bigReadout}>
              {isAxisJoint(selected)
                ? `${currentDisplay >= 0 ? '+' : ''}${currentDisplay.toFixed(0)}°`
                : `${currentDisplay.toFixed(0)}%`}
            </Text>
            <Text style={styles.bigSub}>{selected.toUpperCase()}</Text>
          </View>

          {isAxisJoint(selected) ? (
            <View style={styles.sliderHost}>
              <View style={styles.sliderTicks}>
                <Text style={styles.tickText}>{range.min}°</Text>
                <Text style={styles.tickText}>0°</Text>
                <Text style={styles.tickText}>+{range.max}°</Text>
              </View>
              <Slider
                style={styles.slider}
                minimumValue={range.min}
                maximumValue={range.max}
                step={1}
                value={sliderVal}
                onValueChange={setSliderVal}
                onSlidingComplete={(v) => { void sendJog(v); }}
                minimumTrackTintColor={colors.teal}
                maximumTrackTintColor={colors.hairlineStrong}
                thumbTintColor={colors.teal}
              />
            </View>
          ) : (
            <View style={styles.gripperRow}>
              <Pressable
                onPress={onGripperOpen}
                disabled={busy}
                style={[styles.gripperBtn, gripperOpenState && styles.gripperBtnActive]}
              >
                <Text style={[styles.gripperBtnText, gripperOpenState && styles.gripperBtnTextActive]}>Open</Text>
              </Pressable>
              <Pressable
                onPress={onGripperClose}
                disabled={busy}
                style={[styles.gripperBtn, !gripperOpenState && styles.gripperBtnActive]}
              >
                <Text style={[styles.gripperBtnText, !gripperOpenState && styles.gripperBtnTextActive]}>Close</Text>
              </Pressable>
            </View>
          )}

          <View style={{ flex: 1 }} />
          <Pressable
            onPress={onHome}
            disabled={busy}
            style={({ pressed }) => [
              styles.homeBtn,
              pressed && { opacity: 0.85 },
              busy && { opacity: 0.5 },
            ]}
          >
            <Ico name="homeArm" size={18} color={colors.teal} stroke={1.7} />
            <Text style={styles.homeText}>Home position</Text>
          </Pressable>
        </View>
      </View>

      <EStopFab />
    </SafeAreaView>
  );
};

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

  body: { flex: 1, flexDirection: 'row' },
  camPanel: {
    flex: 6,
    position: 'relative',
    backgroundColor: '#070a0d',
    borderRightWidth: 1, borderRightColor: colors.hairline,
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

  ctlPanel: {
    flex: 4, flexDirection: 'column',
    backgroundColor: colors.bg,
    paddingHorizontal: 14, paddingVertical: 10,
  },

  readoutRow: {
    alignItems: 'center',
    marginTop: 4, marginBottom: 6,
  },
  bigReadout: {
    color: colors.text, fontFamily: mono,
    fontSize: 32, fontWeight: '600',
  },
  bigSub: {
    color: colors.muted, fontSize: 11,
    letterSpacing: 1.6, textTransform: 'uppercase',
    marginTop: 2,
  },

  sliderHost: {
    paddingHorizontal: 4,
  },
  sliderTicks: {
    flexDirection: 'row', justifyContent: 'space-between',
    paddingHorizontal: 8, marginBottom: -4,
  },
  tickText: { color: colors.muted, fontSize: 10, fontFamily: mono },
  slider: { width: '100%', height: 40 },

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
  },
  gripperBtnActive: { backgroundColor: colors.teal },
  gripperBtnText: { color: colors.muted, fontSize: 14, fontWeight: '500' },
  gripperBtnTextActive: { color: '#0A1416', fontWeight: '600' },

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
