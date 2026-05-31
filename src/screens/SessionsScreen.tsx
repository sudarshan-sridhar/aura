// SESSIONS — list of past chats per robot. Segmented filter (All / Noma).
// Pull-to-refresh hits GET /api/chat/sessions.

import React, { useCallback, useEffect, useState } from 'react';
import {
  Pressable, RefreshControl, ScrollView, StyleSheet, Text, View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { colors, mono, radii } from '../theme/tokens';
import { TopBar } from '../components/TopBar';
import { Ico } from '../components/icons/Ico';
import { SessionsEmpty } from '../components/SessionsEmpty';
import { listSessions, type SessionSummary } from '../api/chat';
import { usePiStore } from '../store/piStore';
import type { RootStackParamList } from '../navigation/RootNavigator';

const LLM_LABEL: Record<string, string> = {
  claude: 'Claude', gemini: 'Gemini', both: 'Both', compete: 'Compete',
};

type Nav = NativeStackNavigationProp<RootStackParamList>;

interface Props { navigation: Nav }

export const SessionsScreen: React.FC<Props> = ({ navigation }) => {
  const activeLlm = usePiStore((s) => s.activeLlm);
  const llmLabel = activeLlm ? (LLM_LABEL[activeLlm] ?? activeLlm) : 'Brain';
  const [active, setActive] = useState<number>(1); // Noma filled by default
  const [sessions, setSessions] = useState<SessionSummary[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [loaded, setLoaded] = useState(false);

  const refresh = useCallback(async () => {
    setRefreshing(true);
    try {
      const r = await listSessions();
      setSessions(r.sessions ?? []);
    } catch {
      setSessions([]);
    } finally {
      setRefreshing(false);
      setLoaded(true);
    }
  }, []);

  useEffect(() => { void refresh(); }, [refresh]);

  return (
    <SafeAreaView edges={['top']} style={styles.safe}>
      <TopBar />
      <ScrollView
        contentContainerStyle={styles.scroll}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} tintColor={colors.teal} />}
      >
        <View style={{ paddingHorizontal: 20 }}>
          <Text style={styles.kicker}>HISTORY</Text>
          <Text style={styles.display}>Sessions</Text>
          <View style={styles.seg}>
            {['All robots', 'Noma'].map((opt, i) => (
              <Pressable key={opt} onPress={() => setActive(i)}>
                <View
                  style={[
                    styles.segOpt,
                    i === active && styles.segOptActive,
                  ]}
                >
                  <Text
                    style={[
                      styles.segText,
                      { color: i === active ? colors.text : colors.muted },
                    ]}
                  >
                    {opt}
                  </Text>
                </View>
              </Pressable>
            ))}
          </View>
        </View>

        {loaded && sessions.length === 0 ? (
          <SessionsEmpty
            onStart={() => navigation.navigate('Chat', { robotName: 'Noma' })}
          />
        ) : (
          <View style={{ paddingHorizontal: 12, paddingTop: 12 }}>
            {sessions.map((s, i) => (
              <SessionRow
                key={s.session_id}
                first={i === 0}
                summary={s}
                llmLabel={llmLabel}
                onPress={() => navigation.navigate('Chat', { robotName: 'Noma', sessionId: s.session_id })}
              />
            ))}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
};

const SessionRow: React.FC<{
  summary: SessionSummary;
  first: boolean;
  llmLabel: string;
  onPress: () => void;
}> = ({ summary, first, llmLabel, onPress }) => (
  <Pressable onPress={onPress} style={[styles.row, !first && styles.rowTopBorder]}>
    <View style={styles.robotDot} />
    <View style={{ flex: 1 }}>
      <Text style={styles.rowMsg} numberOfLines={1}>
        {summary.first_user_message ?? 'New conversation'}
      </Text>
      <View style={styles.rowMeta}>
        <Text style={styles.rowMetaName}>Noma</Text>
        <Text style={styles.sep}> · </Text>
        <Text style={styles.rowMetaTime}>{formatAgo(summary.last_updated)}</Text>
      </View>
    </View>
    <View style={styles.badge}>
      <View style={styles.badgeDot} />
      <Text style={styles.badgeText}>{llmLabel}</Text>
    </View>
    <Ico name="chevR" size={16} color={colors.faint} />
  </Pressable>
);

function formatAgo(iso: string): string {
  try {
    const d = new Date(iso);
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
  scroll: { paddingTop: 16, paddingBottom: 24 },
  kicker: {
    fontSize: 12, lineHeight: 16,
    letterSpacing: 1.7, textTransform: 'uppercase',
    color: colors.muted, fontWeight: '500', marginBottom: 8,
  },
  display: {
    fontSize: 28, lineHeight: 34, fontWeight: '600',
    color: colors.text, letterSpacing: -0.5, marginBottom: 18,
  },
  seg: {
    flexDirection: 'row',
    alignSelf: 'flex-start',
    padding: 3,
    backgroundColor: colors.surface,
    borderRadius: radii.rPill,
    borderWidth: 1, borderColor: colors.hairline,
  },
  segOpt: {
    paddingHorizontal: 16, paddingVertical: 7,
    borderRadius: radii.rPill,
    borderWidth: 1, borderColor: 'transparent',
  },
  segOptActive: {
    backgroundColor: colors.surface2,
    borderColor: colors.hairlineStrong,
  },
  segText: { fontSize: 13, fontWeight: '500' },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16, paddingHorizontal: 12,
    gap: 12,
  },
  rowTopBorder: { borderTopWidth: 1, borderTopColor: colors.hairline },
  robotDot: {
    width: 10, height: 10, borderRadius: 5,
    backgroundColor: colors.teal,
    shadowColor: colors.teal, shadowOpacity: 0.9, shadowRadius: 6,
  },
  rowMsg: { color: colors.text, fontSize: 15 },
  rowMeta: { flexDirection: 'row', alignItems: 'center', marginTop: 4 },
  rowMetaName: { color: colors.muted, fontSize: 11.5, fontWeight: '500' },
  rowMetaTime: { color: colors.muted, fontSize: 11.5 },
  sep: { color: colors.faint },
  badge: {
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: 9, paddingVertical: 3,
    borderRadius: radii.rPill,
    backgroundColor: colors.surface,
    borderWidth: 1, borderColor: colors.hairline,
  },
  badgeDot: { width: 4, height: 4, borderRadius: 2, backgroundColor: colors.teal, marginRight: 5 },
  badgeText: { color: colors.muted, fontFamily: mono, fontSize: 10.5 },
});

export default SessionsScreen;
