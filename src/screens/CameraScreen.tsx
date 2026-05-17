// CAMERA — full-bleed MJPEG stream via WebView + floating controls.
// Recalibrate · Snapshot · Pin (teal). E-stop FAB bottom-right.
// Long-press anywhere drops a teal pin marker (held briefly).

import React, { useCallback, useState } from 'react';
import {
  Alert, Pressable, StyleSheet, Text, View, type GestureResponderEvent,
} from 'react-native';
import { WebView } from 'react-native-webview';
import * as FileSystem from 'expo-file-system';
import { colors, radii } from '../theme/tokens';
import { Ico, type IcoName } from '../components/icons/Ico';
import { EStopFab } from '../components/EStopFab';
import { buildStreamUrl } from '../api/client';
import { recalibrate } from '../api/health';

export const CameraScreen: React.FC = () => {
  const [pin, setPin] = useState<{ x: number; y: number } | null>(null);
  const [busy, setBusy] = useState(false);
  const [online, setOnline] = useState(true);

  const streamUrl = buildStreamUrl('/api/camera/stream');

  const onRecalibrate = useCallback(async () => {
    setBusy(true);
    try {
      await recalibrate();
      Alert.alert('Recalibration', 'Workspace recalibration started.');
    } catch (e) {
      Alert.alert('Recalibration failed', e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  }, []);

  const onSnapshot = useCallback(async () => {
    // The Pi backend exposes a single-frame endpoint at /api/camera/frame.
    const url = buildStreamUrl('/api/camera/frame');
    try {
      const target = `${FileSystem.cacheDirectory ?? ''}aura-snap-${Date.now()}.jpg`;
      await FileSystem.downloadAsync(url, target);
      Alert.alert('Snapshot saved', target);
    } catch (e) {
      Alert.alert('Snapshot failed', e instanceof Error ? e.message : String(e));
    }
  }, []);

  const onPin = useCallback(() => {
    // Drop a centered pin (the long-press path drops one at the touch location).
    setPin({ x: -1, y: -1 });
    setTimeout(() => setPin(null), 3500);
  }, []);

  const onFeedLongPress = useCallback((evt: GestureResponderEvent) => {
    const { locationX, locationY } = evt.nativeEvent;
    setPin({ x: locationX, y: locationY });
    setTimeout(() => setPin(null), 3500);
  }, []);

  const html = `<!doctype html><html><head>
    <meta name="viewport" content="width=device-width, initial-scale=1, user-scalable=no">
    <style>html,body{margin:0;padding:0;background:#070a0d;height:100%;overflow:hidden}
      img{width:100%;height:100%;object-fit:cover;display:block}
    </style>
  </head><body><img src="${streamUrl}" onerror="window.ReactNativeWebView&&window.ReactNativeWebView.postMessage('err')" alt="Frankie"></body></html>`;

  const pinIsCenter = pin && pin.x < 0;

  return (
    <View style={styles.host}>
      <Pressable
        style={StyleSheet.absoluteFill}
        delayLongPress={420}
        onLongPress={onFeedLongPress}
      >
        <WebView
          source={{ html, baseUrl: streamUrl }}
          style={styles.web}
          scrollEnabled={false}
          javaScriptEnabled={false}
          domStorageEnabled={false}
          originWhitelist={['*']}
          onMessage={(e) => { if (e.nativeEvent.data === 'err') setOnline(false); }}
        />
      </Pressable>

      <View style={styles.livePillWrap}>
        <View style={styles.livePill}>
          <View style={[styles.liveDot, { backgroundColor: online ? colors.green : colors.muted }]} />
          <Text style={styles.liveText}>Camera · {online ? 'live' : 'offline'}</Text>
        </View>
      </View>

      {pin ? (
        <View
          pointerEvents="none"
          style={[
            styles.pin,
            pinIsCenter
              ? { left: '50%', top: '50%' }
              : { left: pin.x, top: pin.y },
          ]}
        >
          <View style={styles.pinPill}>
            <Text style={styles.pinPillCaret}>›</Text>
            <Text style={styles.pinPillText}>Frankie, what is this?</Text>
          </View>
          <View style={styles.pinDotRing} />
          <View style={styles.pinDot} />
        </View>
      ) : null}

      <View style={styles.controls}>
        <FloatingBtn icon="recal" label="Recalibrate" onPress={onRecalibrate} disabled={busy} />
        <FloatingBtn icon="snapshot" label="Snapshot" onPress={onSnapshot} />
        <FloatingBtn icon="pin" label="Pin" teal onPress={onPin} />
      </View>
      <Text style={styles.hint}>Long-press the feed to drop a pin</Text>

      <EStopFab />
    </View>
  );
};

interface FBProps {
  icon: IcoName;
  label: string;
  teal?: boolean;
  onPress?: () => void;
  disabled?: boolean;
}

const FloatingBtn: React.FC<FBProps> = ({ icon, label, teal = false, onPress, disabled = false }) => (
  <Pressable
    onPress={onPress}
    disabled={disabled}
    style={({ pressed }) => [
      { alignItems: 'center', opacity: pressed ? 0.9 : 1 },
      disabled && { opacity: 0.4 },
    ]}
  >
    <View
      style={[
        styles.fb,
        {
          backgroundColor: teal ? 'rgba(77,208,225,0.16)' : 'rgba(26,29,36,0.72)',
          borderColor: teal ? colors.tealEdge : 'rgba(232,234,237,0.10)',
        },
      ]}
    >
      <Ico name={icon} size={24} color={teal ? colors.teal : colors.text} stroke={1.8} />
    </View>
    <Text style={[styles.fbLabel, { color: teal ? colors.teal : colors.text }]}>{label}</Text>
  </Pressable>
);

const styles = StyleSheet.create({
  host: { flex: 1, backgroundColor: '#070a0d' },
  web: { flex: 1, backgroundColor: '#070a0d' },

  livePillWrap: { position: 'absolute', top: 56, left: 16, zIndex: 10 },
  livePill: {
    flexDirection: 'row', alignItems: 'center',
    paddingLeft: 8, paddingRight: 10, paddingVertical: 5,
    borderRadius: radii.rPill,
    backgroundColor: 'rgba(15,17,21,0.7)',
    borderWidth: 1, borderColor: colors.hairlineStrong,
  },
  liveDot: { width: 6, height: 6, borderRadius: 3, marginRight: 7 },
  liveText: { color: colors.text, fontSize: 12, fontWeight: '500' },

  controls: {
    position: 'absolute',
    bottom: 110,
    left: 16,
    right: 92,
    flexDirection: 'row',
    justifyContent: 'space-around',
    zIndex: 10,
  },
  fb: {
    width: 60, height: 60, borderRadius: 30,
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 1,
  },
  fbLabel: { fontSize: 11, fontWeight: '500', marginTop: 6 },
  hint: {
    position: 'absolute', bottom: 84, left: 0, right: 0,
    textAlign: 'center',
    color: 'rgba(232,234,237,0.5)', fontSize: 12,
  },

  pin: { position: 'absolute', zIndex: 12 },
  pinPill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14, paddingVertical: 9,
    backgroundColor: 'rgba(15,17,21,0.92)',
    borderRadius: radii.rPill,
    borderWidth: 1, borderColor: colors.tealEdge,
    transform: [{ translateX: -120 }, { translateY: -50 }],
  },
  pinPillCaret: { color: colors.teal, marginRight: 6 },
  pinPillText: { color: colors.text, fontSize: 13, fontWeight: '500' },
  pinDot: {
    width: 14, height: 14, borderRadius: 7,
    backgroundColor: colors.teal,
    borderWidth: 3, borderColor: '#0a1416',
    marginTop: 2, marginLeft: -7,
  },
  pinDotRing: {
    width: 34, height: 34, borderRadius: 17,
    position: 'absolute', top: -8, left: -17,
    borderWidth: 1.5, borderColor: colors.teal, opacity: 0.5,
  },
});

export default CameraScreen;
