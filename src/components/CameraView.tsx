import React from 'react';
import { StyleSheet, View } from 'react-native';
import { WebView } from 'react-native-webview';
import { colors, radius } from '../theme/tokens';
import { buildStreamUrl } from '../api/client';

interface Props {
  rounded?: boolean;
  style?: object;
}

/**
 * Renders the Frankie MJPEG HTTP stream via a WebView. The simplest cross
 * platform way to handle multipart-replace MJPEG in RN without writing a
 * native module: drop an <img> tag with the stream URL inside a tiny HTML
 * shell and let the browser decode the multipart boundary.
 */
export const CameraView: React.FC<Props> = ({ rounded = true, style }) => {
  const streamUrl = buildStreamUrl('/api/camera/stream');
  const html = `<!doctype html>
<html><head><meta name="viewport" content="width=device-width, initial-scale=1, user-scalable=no">
<style>html,body{margin:0;padding:0;background:#000;height:100%;overflow:hidden}
img{width:100%;height:100%;object-fit:contain;display:block}</style>
</head><body><img src="${streamUrl}" alt="Frankie camera"></body></html>`;
  return (
    <View style={[styles.wrap, rounded && styles.rounded, style]}>
      <WebView
        source={{ html, baseUrl: streamUrl }}
        style={styles.web}
        scrollEnabled={false}
        javaScriptEnabled={false}
        domStorageEnabled={false}
        androidLayerType="hardware"
        originWhitelist={['*']}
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
});
