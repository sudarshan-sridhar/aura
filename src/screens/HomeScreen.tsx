// HOME — Symbion fleet. Two robot cards (Noma + Nyxie) with live status from
// /health, an LLM selector (Claude / Gemini / Both / Compete), a Modes
// selector, and a per-robot "Say hi" wave. Polls /health.

import React, { useCallback, useEffect, useState } from 'react';
import {
  Pressable, RefreshControl, ScrollView, StyleSheet, Text, View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { colors, mono, radii } from '../theme/tokens';
import { TopBar } from '../components/TopBar';
import { StatusPill } from '../components/StatusPill';
import { Chip } from '../components/Chip';
import { Btn } from '../components/Btn';
import {
  getHealth, getModes, setMode, getLlm, setLlm, sayHi, sayHappy,
  type HealthResponse, type RobotHealth, type LlmId, type ModeId, type RobotId,
} from '../api/symbion';
import { usePiStore, type HealthStatus } from '../store/piStore';
import type { RootStackParamList } from '../navigation/RootNavigator';

type Nav = NativeStackNavigationProp<RootStackParamList>;

interface Props { navigation: Nav }

const LLM_OPTIONS: { id: LlmId; label: string }[] = [
  { id: 'claude', label: 'Claude' },
  { id: 'gemini', label: 'Gemini' },
  { id: 'both', label: 'Both' },
  { id: 'compete', label: 'Compete' },
];

const MODE_OPTIONS: { id: ModeId; label: string }[] = [
  { id: 'rescue', label: 'Search and Rescue' },
  { id: 'sign', label: 'Sign' },
  { id: 'compete', label: 'Compete' },
  { id: 'free', label: 'Free' },
];

const NOMA_FEATURES = ['Mecanum drive', '5-DOF arm', 'Gripper', 'Vision'];
const NYX_FEATURES = ['18-servo gait', 'Tight spaces', 'Scout', 'Buzzer'];

function robotStatus(r?: RobotHealth | null): HealthStatus {
  if (!r) return 'unknown';
  return r.reachable ? 'online' : 'offline';
}

export const HomeScreen: React.FC<Props> = ({ navigation }) => {
  const setHealthStore = usePiStore((s) => s.setHealth);
  const setModesStore = usePiStore((s) => s.setModes);
  const setLlmsStore = usePiStore((s) => s.setLlms);
  const activeMode = usePiStore((s) => s.activeMode);
  const availableModes = usePiStore((s) => s.availableModes);
  const activeLlm = usePiStore((s) => s.activeLlm);
  const availableLlms = usePiStore((s) => s.availableLlms);

  const [refreshing, setRefreshing] = useState(false);
  const [health, setHealthLocal] = useState<HealthResponse | null>(null);
  const [busy, setBusy] = useState(false);

  const refresh = useCallback(async () => {
    setRefreshing(true);
    try {
      const h = await getHealth();
      setHealthLocal(h);
      setHealthStore(h.ok ? 'online' : 'offline', h);
    } catch {
      setHealthLocal(null);
      setHealthStore('offline', null);
    }
    // Best-effort fetch of modes + llm lists so a failure on one does not
    // blank the whole screen.
    try { const m = await getModes(); setModesStore(m.modes, m.active); } catch { /* keep current */ }
    try { const l = await getLlm(); setLlmsStore(l.llms, l.active); } catch { /* keep current */ }
    setRefreshing(false);
  }, [setHealthStore, setModesStore, setLlmsStore]);

  useFocusEffect(useCallback(() => {
    void refresh();
    const id = setInterval(refresh, 5000);
    return () => clearInterval(id);
  }, [refresh]));

  useEffect(() => { void usePiStore.getState().loadPiUrl(); }, []);

  const onPickLlm = useCallback(async (id: LlmId) => {
    setBusy(true);
    // POST returns { ok, llm } only, so keep the known list and update active.
    try { const r = await setLlm(id); setLlmsStore(availableLlms, r.llm); }
    catch { /* keep current */ }
    finally { setBusy(false); }
  }, [setLlmsStore, availableLlms]);

  const onPickMode = useCallback(async (id: ModeId) => {
    setBusy(true);
    // POST returns { ok, mode } only, so keep the known list and update active.
    try { const r = await setMode(id); setModesStore(availableModes, r.mode); }
    catch { /* keep current */ }
    finally { setBusy(false); }
  }, [setModesStore, availableModes]);

  const noma = health?.robots?.noma;
  const nyx = health?.robots?.nyx;
  const connected = (noma?.reachable ? 1 : 0) + (nyx?.reachable ? 1 : 0);
  const batteryV = noma?.agent?.battery_mv ? (noma.agent.battery_mv / 1000).toFixed(2) : null;

  const llms = availableLlms?.length ? availableLlms : LLM_OPTIONS.map((l) => l.id);
  const modes = availableModes?.length ? availableModes : MODE_OPTIONS.map((m) => m.id);

  return (
    <SafeAreaView edges={['top']} style={styles.safe}>
      <TopBar />
      <ScrollView
        contentContainerStyle={styles.scroll}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={refresh} tintColor={colors.teal} />
        }
      >
        <Text style={styles.kicker}>SYMBION FLEET</Text>
        <Text style={styles.heroLine}>
          {connected} connected
          <Text style={styles.heroFleet}> / two robots, one brain</Text>
        </Text>

        {/* LLM selector — the headline feature: two LLMs, two robots */}
        <Text style={[styles.kicker, { marginTop: 6 }]}>BRAIN · ACTIVE LLM</Text>
        <Text style={styles.brainHint}>
          Two different LLMs can drive the two robots. Active: {activeLlm ?? '—'}
        </Text>
        <View style={styles.segRow}>
          {llms.map((id) => {
            const label = LLM_OPTIONS.find((l) => l.id === id)?.label ?? id;
            const on = activeLlm === id;
            return (
              <Pressable
                key={id}
                disabled={busy}
                onPress={() => onPickLlm(id as LlmId)}
                style={[styles.seg, on && styles.segOn]}
              >
                <Text style={[styles.segText, on && styles.segTextOn]}>{label}</Text>
              </Pressable>
            );
          })}
        </View>

        {/* Mode selector */}
        <Text style={[styles.kicker, { marginTop: 18 }]}>MODE</Text>
        <View style={styles.modeWrap}>
          {modes.map((id) => {
            const label = MODE_OPTIONS.find((m) => m.id === id)?.label ?? id;
            const on = activeMode === id;
            return (
              <Pressable
                key={id}
                disabled={busy}
                onPress={() => onPickMode(id as ModeId)}
                style={[styles.modeChip, on && styles.modeChipOn]}
              >
                <Text style={[styles.modeChipText, on && styles.modeChipTextOn]}>{label}</Text>
              </Pressable>
            );
          })}
        </View>

        {/* Robot cards */}
        <Text style={[styles.kicker, { marginTop: 22 }]}>ROBOTS</Text>

        <RobotPanel
          robot="noma"
          name="Noma"
          subtitle="Rolling arm · MasterPi"
          features={NOMA_FEATURES}
          status={robotStatus(noma)}
          extra={batteryV ? `Battery ${batteryV} V` : (noma?.reachable ? 'Online' : undefined)}
          onChat={() => navigation.navigate('Chat', { robotName: 'Noma' })}
          onManual={() => navigation.navigate('Manual', { robotName: 'Noma' })}
        />

        <RobotPanel
          robot="nyx"
          name="Nyxie"
          subtitle="Walking hexapod · Freenove"
          features={NYX_FEATURES}
          status={robotStatus(nyx)}
          extra={nyx?.reachable ? 'Online' : 'Not reachable'}
          onChat={() => navigation.navigate('Chat', { robotName: 'Nyxie' })}
          onManual={() => navigation.navigate('Manual', { robotName: 'Nyxie' })}
        />
      </ScrollView>
    </SafeAreaView>
  );
};

interface PanelProps {
  robot: RobotId;
  name: string;
  subtitle: string;
  features: string[];
  status: HealthStatus;
  extra?: string;
  onChat: () => void;
  onManual: () => void;
}

const RobotPanel: React.FC<PanelProps> = ({
  robot, name, subtitle, features, status, extra, onChat, onManual,
}) => {
  const [hiState, setHiState] = useState<'idle' | 'busy' | 'done' | 'fail'>('idle');

  const onSayHi = useCallback(async () => {
    setHiState('busy');
    try {
      await sayHi(robot);
      setHiState('done');
    } catch {
      setHiState('fail');
    }
    setTimeout(() => setHiState('idle'), 2200);
  }, [robot]);

  const hiLabel = hiState === 'busy' ? 'Waving...'
    : hiState === 'done' ? 'Waved'
    : hiState === 'fail' ? 'Try again'
    : 'Say hi';

  const [happyState, setHappyState] = useState<'idle' | 'busy' | 'done' | 'fail'>('idle');

  const onSayHappy = useCallback(async () => {
    setHappyState('busy');
    try {
      await sayHappy(robot);
      setHappyState('done');
    } catch {
      setHappyState('fail');
    }
    setTimeout(() => setHappyState('idle'), 2200);
  }, [robot]);

  const happyLabel = happyState === 'busy' ? 'Happy...'
    : happyState === 'done' ? 'Happy!'
    : happyState === 'fail' ? 'Try again'
    : 'Happy';

  return (
    <View style={styles.card}>
      <View style={styles.cardHead}>
        <View style={{ flex: 1 }}>
          <Text style={styles.cardTitle}>{name}</Text>
          <Text style={styles.cardSub}>{subtitle}</Text>
        </View>
        <StatusPill status={status === 'online' ? 'Online' : status === 'offline' ? 'Offline' : 'Calibrating'} />
      </View>

      {extra ? <Text style={styles.cardExtra}>{extra}</Text> : null}

      <View style={styles.chipsRow}>
        {features.map((f) => (
          <View key={f} style={{ marginRight: 6, marginTop: 6 }}>
            <Chip>{f}</Chip>
          </View>
        ))}
      </View>

      <View style={styles.ctaRow}>
        <Btn variant="primary" small icon="plus" onPress={onChat}>Command</Btn>
        <View style={{ width: 8 }} />
        <Btn variant="secondary" small onPress={onManual}>Manual</Btn>
        <View style={{ width: 8 }} />
        <Pressable
          onPress={onSayHi}
          disabled={hiState === 'busy'}
          style={[styles.hiBtn, hiState === 'fail' && styles.hiBtnFail]}
        >
          <Text style={[styles.hiBtnText, hiState === 'fail' && styles.hiBtnTextFail]}>{hiLabel}</Text>
        </Pressable>
        <View style={{ width: 8 }} />
        <Pressable
          onPress={onSayHappy}
          disabled={happyState === 'busy'}
          style={[styles.hiBtn, happyState === 'fail' && styles.hiBtnFail]}
        >
          <Text style={[styles.hiBtnText, happyState === 'fail' && styles.hiBtnTextFail]}>{happyLabel}</Text>
        </Pressable>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  scroll: { paddingHorizontal: 20, paddingTop: 16, paddingBottom: 40 },
  kicker: {
    fontSize: 12, lineHeight: 16,
    letterSpacing: 1.7,
    textTransform: 'uppercase',
    color: colors.muted,
    fontWeight: '500',
    marginBottom: 8,
  },
  heroLine: {
    fontSize: 26, lineHeight: 32, fontWeight: '600', color: colors.text, letterSpacing: -0.5,
    marginBottom: 18,
  },
  heroFleet: { color: colors.muted, fontWeight: '500', fontSize: 18 },
  brainHint: { color: colors.muted, fontSize: 12, lineHeight: 17, marginBottom: 8 },

  segRow: {
    flexDirection: 'row',
    backgroundColor: colors.surface,
    borderRadius: radii.rCtrl,
    borderWidth: 1, borderColor: colors.hairline,
    padding: 4,
  },
  seg: {
    flex: 1,
    minHeight: 36,
    alignItems: 'center', justifyContent: 'center',
    borderRadius: radii.rCtrl - 4,
    paddingVertical: 8,
  },
  segOn: { backgroundColor: colors.teal },
  segText: { color: colors.muted, fontSize: 13, fontWeight: '500' },
  segTextOn: { color: '#0A1416', fontWeight: '600' },

  modeWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  modeChip: {
    paddingHorizontal: 14, minHeight: 38,
    alignItems: 'center', justifyContent: 'center',
    borderRadius: radii.rPill,
    backgroundColor: colors.surface,
    borderWidth: 1, borderColor: colors.hairline,
  },
  modeChipOn: { backgroundColor: colors.tealDim, borderColor: colors.tealEdge },
  modeChipText: { color: colors.muted, fontSize: 13, fontWeight: '500' },
  modeChipTextOn: { color: colors.teal, fontWeight: '600' },

  card: {
    backgroundColor: colors.surface,
    borderRadius: radii.rCard,
    borderWidth: 1, borderColor: colors.hairline,
    padding: 16,
    marginBottom: 12,
  },
  cardHead: { flexDirection: 'row', alignItems: 'flex-start' },
  cardTitle: { fontSize: 20, fontWeight: '600', color: colors.text, letterSpacing: -0.2 },
  cardSub: { fontSize: 13, color: colors.muted, marginTop: 2 },
  cardExtra: { fontSize: 12, color: colors.teal, fontFamily: mono, marginTop: 8 },
  chipsRow: { flexDirection: 'row', flexWrap: 'wrap', marginTop: 6 },
  ctaRow: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', rowGap: 8, marginTop: 16 },
  hiBtn: {
    minHeight: 34,
    paddingHorizontal: 14,
    alignItems: 'center', justifyContent: 'center',
    borderRadius: radii.rPill,
    backgroundColor: colors.tealDim,
    borderWidth: 1, borderColor: colors.tealEdge,
  },
  hiBtnFail: { backgroundColor: colors.surface2, borderColor: colors.hairlineStrong },
  hiBtnText: { color: colors.teal, fontSize: 13, fontWeight: '600' },
  hiBtnTextFail: { color: colors.muted },
});

export default HomeScreen;
