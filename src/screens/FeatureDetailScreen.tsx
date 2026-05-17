// FEATURE DETAIL — pushed screen. Hero illustration + body + Michigan impact
// callout + demo placeholder + primary CTA that opens Chat seeded with the
// feature's starter prompt.

import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { colors, mono, radii } from '../theme/tokens';
import { TopBar } from '../components/TopBar';
import { Btn } from '../components/Btn';
import { Ico } from '../components/icons/Ico';
import { FeatureHero } from '../components/illustrations/FeatureHero';
import { getFeature } from '../data/features';
import type { RootStackParamList } from '../navigation/RootNavigator';

type Props = NativeStackScreenProps<RootStackParamList, 'FeatureDetail'>;

export const FeatureDetailScreen: React.FC<Props> = ({ route, navigation }) => {
  const f = getFeature(route.params.id);

  const useWithFrankie = () => {
    navigation.navigate('Chat', { robotName: 'Frankie', starter: f.starter });
  };

  return (
    <SafeAreaView edges={['top']} style={styles.safe}>
      <TopBar back center="title" title="" right={[]} onBack={() => navigation.goBack()} />
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={{ paddingHorizontal: 16 }}>
          <FeatureHero id={f.id} title={f.title} />
        </View>
        <View style={{ paddingHorizontal: 20, paddingTop: 20 }}>
          <Text style={styles.kicker}>{f.title.toUpperCase()}</Text>
          <Text style={styles.title}>{f.title}</Text>
          <Text style={styles.sub}>{f.desc}</Text>

          <Text style={styles.body}>{f.body1}</Text>
          <Text style={[styles.body, { marginTop: 12 }]}>{f.body2}</Text>

          <View style={styles.callout}>
            <Text style={styles.calloutKicker}>MICHIGAN IMPACT</Text>
            <View style={styles.metricRow}>
              <Text style={styles.metricBig}>{f.metric}</Text>
              <Text style={styles.metricUnit}>{f.metricUnit}</Text>
            </View>
            <Text style={styles.metricLabel}>{f.metricLabel}</Text>
            <Text style={styles.metricSource}>{f.metricSource}</Text>
          </View>

          <View style={styles.demo}>
            <View style={styles.demoIcon}>
              <Ico name="play" size={14} color={colors.teal} filled />
            </View>
            <Text style={styles.demoText}>Watch the 30-second demo</Text>
            <Ico name="chevR" size={16} color={colors.muted} />
          </View>

          <View style={{ marginTop: 24 }}>
            <Btn variant="primary" full icon="plus" onPress={useWithFrankie}>
              Use this with Frankie
            </Btn>
          </View>
          <Text style={styles.foot}>Opens a new chat, seeded with the starter prompt.</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  scroll: { paddingBottom: 40 },
  kicker: {
    fontSize: 12, lineHeight: 16,
    letterSpacing: 1.7,
    textTransform: 'uppercase',
    color: colors.muted,
    fontWeight: '500',
  },
  title: {
    fontSize: 28, lineHeight: 34, fontWeight: '600',
    color: colors.text, letterSpacing: -0.5, marginTop: 6,
  },
  sub: { fontSize: 15, color: colors.muted, marginTop: 4 },
  body: { fontSize: 15, color: colors.text, lineHeight: 22, marginTop: 18 },
  callout: {
    marginTop: 22,
    backgroundColor: colors.tealDim,
    borderRadius: radii.rCard,
    borderWidth: 1, borderColor: colors.tealEdge,
    padding: 16,
  },
  calloutKicker: {
    fontSize: 12, lineHeight: 16,
    letterSpacing: 2.2,
    textTransform: 'uppercase',
    color: colors.teal,
    fontWeight: '500',
  },
  metricRow: { flexDirection: 'row', alignItems: 'baseline', marginTop: 10 },
  metricBig: {
    fontSize: 28, fontWeight: '600', color: colors.teal, letterSpacing: -0.5,
  },
  metricUnit: { color: colors.muted, fontFamily: mono, fontSize: 11, marginLeft: 10 },
  metricLabel: { color: colors.text, fontSize: 13, lineHeight: 20, marginTop: 6 },
  metricSource: { color: colors.faint, fontFamily: mono, fontSize: 10.5, marginTop: 8 },

  demo: {
    flexDirection: 'row', alignItems: 'center',
    marginTop: 16, paddingHorizontal: 16, paddingVertical: 14,
    borderRadius: radii.rCtrl,
    backgroundColor: colors.surface,
    borderWidth: 1, borderColor: colors.hairline,
  },
  demoIcon: {
    width: 32, height: 32, borderRadius: 16,
    backgroundColor: colors.tealDim,
    borderWidth: 1, borderColor: colors.tealEdge,
    alignItems: 'center', justifyContent: 'center',
    marginRight: 12,
  },
  demoText: { flex: 1, color: colors.text, fontSize: 15 },
  foot: { color: colors.faint, fontSize: 12, textAlign: 'center', marginTop: 10 },
});

export default FeatureDetailScreen;
