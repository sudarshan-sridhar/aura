import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { WebView } from 'react-native-webview';
import { colors, radius } from '../theme/tokens';
import { buildStreamUrl } from '../api/client';
import type { RobotId } from '../api/symbion';

interface Props {
  robot?: RobotId;
  // When false (e.g. Nyxie has no working camera), render a placeholder instead
  // of a dead stream that would otherwise spin forever.
  available?: boolean;
  rounded?: boolean;
  style?: object;
}

const DISPLAY_NAME: Record<RobotId, string> = { noma: 'Noma', nyx: 'Nyxie' };

/**
 * Renders a robot's camera in a WebView. Android's WebView does not reliably
 * decode multipart/x-mixed-replace MJPEG in an <img>, so instead of the stream
 * we rapidly reload JPEG snapshots (/api/camera/snapshot) via JS, which renders
 * everywhere. Each frame is fetched after the previous one loads, so it paces
 * itself to the network (~5-10 fps).
 */
export const CameraView: React.FC<Props> = ({ robot = 'noma', available = true, rounded = true, style }) => {
  const snapUrl = buildStreamUrl(`/api/camera/snapshot?robot=${robot}`);

  if (!available) {
    return (
      <View style={[styles.wrap, rounded && styles.rounded, styles.placeholder, style]}>
        <Text style={styles.placeholderTitle}>Camera offline</Text>
        <Text style={styles.placeholderSub}>{DISPLAY_NAME[robot]} has no live feed</Text>
      </View>
    );
  }

  const html = `<!doctype html>
<html><head><meta name="viewport" content="width=device-width, initial-scale=1, user-scalable=no">
<style>html,body{margin:0;padding:0;background:#000;height:100%;overflow:hidden}
img{width:100%;height:100%;object-fit:contain;display:block}</style>
</head><body><img id="c" alt="${robot} camera">
<script>
var base=${JSON.stringify(snapUrl)};
var img=document.getElementById('c');
function next(){img.src=base+(base.indexOf('?')<0?'?':'&')+'t='+Date.now();}
img.onload=function(){setTimeout(next,80);};
img.onerror=function(){setTimeout(next,600);};
next();
</script></body></html>`;
  return (
    <View style={[styles.wrap, rounded && styles.rounded, style]}>
      <WebView
        source={{ html, baseUrl: snapUrl }}
        style={styles.web}
        scrollEnabled={false}
        javaScriptEnabled
        domStorageEnabled={false}
        androidLayerType="hardware"
        originWhitelist={['*']}
        mixedContentMode="always"
      />
    </View>
  );
};

const styles = StyleSheet.create({
  wrap: {
    backgroundColor: '#000',
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.border,
  },
  rounded: { borderRadius: radius.card },
  web: { flex: 1, backgroundColor: '#000' },
  placeholder: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
  },
  placeholderTitle: { color: colors.muted, fontSize: 14, fontWeight: '600' },
  placeholderSub: { color: colors.faint, fontSize: 12, marginTop: 4 },
});
