// CAMERA — Noma streams a live MJPEG feed via WebView. Nyxie's onboard camera
// is dead, so its tile always renders the "camera offline" placeholder.
// E-stop FAB bottom-right. Polls /health to know when Noma's feed is live.

import React, { useCallback, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import { colors, radii } from '../theme/tokens';
import { TopBar } from '../components/TopBar';
import { CameraView } from '../components/CameraView';
import { EStopFab } from '../components/EStopFab';
import { getHealth, type HealthResponse } from '../api/symbion';

export const CameraScreen: React.FC = () => {
  const [health, setHealth] = useState<HealthResponse | null>(null);

  const refresh = useCallback(async () => {
    // Keep the last good health on a transient miss so the feed doesn't
    // flicker to "offline" during a slow poll or an orchestrator restart.
    try { setHealth(await getHealth()); }
    catch { /* keep previous */ }
  }, []);

  useFocusEffect(useCallback(() => {
    void refresh();
    const id = setInterval(refresh, 6000);
    return () => clearInterval(id);
  }, [refresh]));

  const nomaUp = health?.robots?.noma?.reachable ?? false;
  // Nyxie's onboard camera is dead — never attempt its stream.
  const nyxUp = false;

  return (
    <SafeAreaView edges={['top']} style={styles.safe}>
      <TopBar />
      <ScrollView contentContainerStyle={styles.scroll}>
        <Text style={styles.kicker}>LIVE CAMERAS</Text>
        <Text style={styles.display}>What each robot sees</Text>

        <Feed name="Noma" sub="Rolling arm" live={nomaUp}>
          <CameraView robot="noma" available={nomaUp} rounded style={styles.cam} />
        </Feed>

        <Feed name="Nyxie" sub="Walking hexapod" live={nyxUp}>
          <CameraView robot="nyx" available={nyxUp} rounded style={styles.cam} />
        </Feed>
      </ScrollView>
      <EStopFab />
    </SafeAreaView>
  );
};

const Feed: React.FC<{ name: string; sub: string; live: boolean; children: React.ReactNode }> = ({
  name, sub, live, children,
}) => (
  <View style={styles.block}>
    <View style={styles.head}>
      <Text style={styles.feedName}>{name}</Text>
      <Text style={styles.feedSub}>{sub}</Text>
      <View style={{ flex: 1 }} />
      <View style={styles.livePill}>
        <View style={[styles.liveDot, { backgroundColor: live ? colors.green : colors.muted }]} />
        <Text style={styles.liveText}>{live ? 'live' : 'offline'}</Text>
      </View>
    </View>
    {children}
  </View>
);

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  scroll: { paddingHorizontal: 20, paddingTop: 16, paddingBottom: 120 },
  kicker: {
    fontSize: 12, lineHeight: 16, letterSpacing: 1.7,
    textTransform: 'uppercase', color: colors.muted, fontWeight: '500', marginBottom: 8,
  },
  display: {
    fontSize: 28, lineHeight: 34, fontWeight: '600',
    color: colors.text, letterSpacing: -0.5, marginBottom: 22,
  },
  block: { marginBottom: 20 },
  head: { flexDirection: 'row', alignItems: 'center', marginBottom: 10 },
  feedName: { color: colors.text, fontSize: 16, fontWeight: '600' },
  feedSub: { color: colors.muted, fontSize: 13, marginLeft: 8 },
  livePill: {
    flexDirection: 'row', alignItems: 'center',
    paddingLeft: 8, paddingRight: 10, paddingVertical: 4,
    borderRadius: radii.rPill,
    backgroundColor: colors.surface,
    borderWidth: 1, borderColor: colors.hairline,
  },
  liveDot: { width: 6, height: 6, borderRadius: 3, marginRight: 6 },
  liveText: { color: colors.text, fontSize: 12, fontWeight: '500' },
  cam: { width: '100%', aspectRatio: 4 / 3 },
});

export default CameraScreen;
