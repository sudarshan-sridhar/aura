// HOME — default tab. Hero Frankie card + Add-robot dashed card + Recent activity.
// Pull-to-refresh hits /health and /api/chat/sessions.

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
import { Ico } from '../components/icons/Ico';
import { FrankieIso } from '../components/illustrations/FrankieIso';
import { AddRobotSheet } from '../components/AddRobotSheet';
import { getHealth } from '../api/health';
import { listSessions, type SessionSummary } from '../api/chat';
import { usePiStore, type HealthStatus } from '../store/piStore';
import type { RootStackParamList } from '../navigation/RootNavigator';

type Nav = NativeStackNavigationProp<RootStackParamList>;

interface Props { navigation: Nav }

const FRANKIE_FEATURES = ['Free', 'Toolship', 'Defect'];

export const HomeScreen: React.FC<Props> = ({ navigation }) => {
  const setHealth = usePiStore((s) => s.setHealth);
  const health = usePiStore((s) => s.health);
  const [refreshing, setRefreshing] = useState(false);
  const [sessions, setSessions] = useState<SessionSummary[]>([]);
  const [addOpen, setAddOpen] = useState(false);

  const refresh = useCallback(async () => {
    setRefreshing(true);
    try {
      const h = await getHealth();
      const status: HealthStatus = h.status === 'ok' ? 'online' : 'offline';
      setHealth(status, {
        status: h.status,
        mode: h.mode,
        camera: String(h.camera),
      });
    } catch {
      setHealth('offline', null);
    }
    try {
      const s = await listSessions();
      setSessions(s.sessions ?? []);
    } catch {
      setSessions([]);
    }
    setRefreshing(false);
  }, [setHealth]);

  useFocusEffect(useCallback(() => {
    void refresh();
    const id = setInterval(refresh, 12000);
    return () => clearInterval(id);
  }, [refresh]));

  useEffect(() => { void usePiStore.getState().loadPiUrl(); }, []);

  return (
    <SafeAreaView edges={['top']} style={styles.safe}>
      <TopBar />
      <ScrollView
        contentContainerStyle={styles.scroll}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={refresh} tintColor={colors.teal} />
        }
      >
        <Text style={styles.kicker}>YOUR ROBOTS</Text>
        <Text style={styles.heroLine}>
          1 connected
          <Text style={styles.heroFleet}> / fleet of 1</Text>
        </Text>

        {/* Frankie hero card */}
        <View style={styles.hero}>
          <View style={styles.heroLeft}>
            <StatusPill status={health === 'online' ? 'Online' : 'Offline'} />
            <Text style={styles.heroTitle}>Frankie</Text>
            <Text style={styles.heroSub}>5-DOF Robotic Arm</Text>
            <Text style={styles.heroExp}>F · R · A · N · K · I · E</Text>
            <View style={styles.chipsRow}>
              {FRANKIE_FEATURES.map((f) => (
                <View key={f} style={{ marginRight: 6, marginTop: 6 }}>
                  <Chip>{f}</Chip>
                </View>
              ))}
            </View>
            <View style={styles.ctaRow}>
              <Btn
                variant="primary"
                small
                icon="plus"
                onPress={() => navigation.navigate('Chat', { robotName: 'Frankie' })}
              >New chat</Btn>
              <View style={{ width: 8 }} />
              <Btn
                variant="secondary"
                small
                onPress={() => navigation.navigate('Manual', { robotName: 'Frankie' })}
              >Manual</Btn>
            </View>
          </View>
          <FrankieIso />
        </View>

        {/* Add-robot dashed card */}
        <Pressable style={styles.addCard} onPress={() => setAddOpen(true)}>
          <View style={styles.addSquare}>
            <Ico name="plus" size={20} color={colors.muted} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.addTitle}>Add another robot</Text>
            <View style={styles.addSubRow}>
              <Ico name="wifi" size={13} color={colors.muted} stroke={1.8} />
              <Text style={styles.addSub}>Wi-Fi or Bluetooth</Text>
              <Text style={styles.dotSep}>·</Text>
              <Text style={styles.kickerSm}>coming soon</Text>
            </View>
          </View>
          <Ico name="chevR" size={18} color={colors.faint} />
        </Pressable>

        {/* Recent activity */}
        <View style={styles.activityHead}>
          <Text style={styles.kicker}>RECENT ACTIVITY</Text>
          <Pressable onPress={() => navigation.navigate('Tabs' as never)}>
            <Text style={styles.seeAll}>See all</Text>
          </Pressable>
        </View>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.tilesRow}
        >
          {sessions.length === 0 ? (
            <DefaultActivityTiles />
          ) : (
            sessions.slice(0, 6).map((s) => (
              <Pressable
                key={s.session_id}
                style={styles.tile}
                onPress={() => navigation.navigate('Chat', { robotName: 'Frankie', sessionId: s.session_id })}
              >
                <View style={styles.tileHead}>
                  <View style={styles.tileDot} />
                  <Text style={styles.tileTime}>{formatTime(s.last_updated)}</Text>
                  <Text style={styles.dotSep}> · </Text>
                  <Text style={styles.tileMode}>{`${s.message_count} msgs`}</Text>
                </View>
                <Text style={styles.tileMsg} numberOfLines={2}>
                  {s.first_user_message ?? 'New conversation'}
                </Text>
                <View style={styles.modelBadge}>
                  <View style={styles.modelDot} />
                  <Text style={styles.modelText}>Granite</Text>
                </View>
              </Pressable>
            ))
          )}
        </ScrollView>
      </ScrollView>
      <AddRobotSheet visible={addOpen} onDismiss={() => setAddOpen(false)} />
    </SafeAreaView>
  );
};

const DefaultActivityTiles: React.FC = () => {
  const rows = [
    { t: '11:42 AM', mode: 'Free Mode', msg: 'Picked the defective cube', model: 'Granite + Tools' },
    { t: '10:18 AM', mode: 'Toolship',  msg: 'Handed over the M6 hex key', model: 'Granite' },
  ];
  return (
    <>
      {rows.map((r) => (
        <View key={r.t} style={styles.tile}>
          <View style={styles.tileHead}>
            <View style={styles.tileDot} />
            <Text style={styles.tileTime}>{r.t}</Text>
            <Text style={styles.dotSep}> · </Text>
            <Text style={styles.tileMode}>{r.mode}</Text>
          </View>
          <Text style={styles.tileMsg} numberOfLines={2}>{r.msg}</Text>
          <View style={styles.modelBadge}>
            <View style={styles.modelDot} />
            <Text style={styles.modelText}>{r.model}</Text>
          </View>
        </View>
      ))}
    </>
  );
};

function formatTime(iso: string): string {
  try {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return iso;
    const diff = Date.now() - d.getTime();
    const m = Math.floor(diff / 60000);
    if (m < 1) return 'just now';
    if (m < 60) return `${m} min ago`;
    const h = Math.floor(m / 60);
    if (h < 24) return `${h}h ago`;
    return d.toLocaleDateString();
  } catch { return iso; }
}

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
  kickerSm: {
    fontSize: 10, lineHeight: 14,
    letterSpacing: 1.6,
    textTransform: 'uppercase',
    color: colors.faint,
    fontWeight: '500',
  },
  heroLine: {
    fontSize: 28, lineHeight: 34, fontWeight: '600', color: colors.text, letterSpacing: -0.5,
    marginBottom: 22,
  },
  heroFleet: { color: colors.muted, fontWeight: '500' },
  hero: {
    backgroundColor: colors.surface,
    borderRadius: radii.rCard,
    borderWidth: 1,
    borderColor: colors.hairline,
    overflow: 'hidden',
    flexDirection: 'row',
    minHeight: 240,
  },
  heroLeft: { flex: 2, padding: 16 },
  heroTitle: { fontSize: 22, fontWeight: '600', color: colors.text, marginTop: 10, letterSpacing: -0.2 },
  heroSub: { fontSize: 13, color: colors.muted, marginTop: 2 },
  heroExp: {
    fontSize: 10.5, letterSpacing: 2.3, color: colors.muted,
    fontWeight: '500', textTransform: 'uppercase',
    marginTop: 12,
  },
  chipsRow: { flexDirection: 'row', flexWrap: 'wrap', marginTop: 8 },
  ctaRow: { flexDirection: 'row', marginTop: 16 },

  addCard: {
    marginTop: 16,
    borderRadius: radii.rCard,
    borderWidth: 1.5,
    borderColor: colors.hairlineStrong,
    borderStyle: 'dashed',
    padding: 18,
    flexDirection: 'row',
    alignItems: 'center',
  },
  addSquare: {
    width: 40, height: 40, borderRadius: 12,
    borderWidth: 1, borderColor: colors.hairlineStrong,
    alignItems: 'center', justifyContent: 'center',
    marginRight: 14,
  },
  addTitle: { color: colors.text, fontSize: 15, fontWeight: '500' },
  addSubRow: { flexDirection: 'row', alignItems: 'center', marginTop: 2 },
  addSub: { color: colors.muted, fontSize: 13, marginLeft: 8 },
  dotSep: { color: colors.faint, marginHorizontal: 6 },

  activityHead: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    paddingHorizontal: 4,
    marginTop: 28,
    marginBottom: 10,
  },
  seeAll: { color: colors.teal, fontSize: 13, fontWeight: '500' },
  tilesRow: { paddingHorizontal: 0, paddingRight: 20 },
  tile: {
    width: 248,
    backgroundColor: colors.surface2,
    borderRadius: radii.rCard,
    borderWidth: 1,
    borderColor: colors.hairline,
    padding: 14,
    marginRight: 10,
  },
  tileHead: { flexDirection: 'row', alignItems: 'center' },
  tileDot: {
    width: 6, height: 6, borderRadius: 3,
    backgroundColor: colors.teal,
    marginRight: 6,
    shadowColor: colors.teal, shadowOpacity: 0.6, shadowRadius: 4,
  },
  tileTime: { color: colors.muted, fontFamily: mono, fontSize: 10.5 },
  tileMode: { color: colors.muted, fontSize: 12 },
  tileMsg: { color: colors.text, fontSize: 15, lineHeight: 20, marginTop: 10 },
  modelBadge: {
    flexDirection: 'row', alignItems: 'center',
    alignSelf: 'flex-start',
    marginTop: 10,
    paddingHorizontal: 8, paddingVertical: 2,
    borderRadius: radii.rPill,
    backgroundColor: colors.bg,
    borderWidth: 1, borderColor: colors.hairline,
  },
  modelDot: { width: 4, height: 4, borderRadius: 2, backgroundColor: colors.teal, marginRight: 5 },
  modelText: { color: colors.muted, fontFamily: mono, fontSize: 10.5 },
});

export default HomeScreen;
