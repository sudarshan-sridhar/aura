// FEATURES — list of capability cards. Tap → push FeatureDetail.

import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { colors, radii } from '../theme/tokens';
import { TopBar } from '../components/TopBar';
import { Card } from '../components/Card';
import { Ico, type IcoName } from '../components/icons/Ico';
import { FEATURES, type FeatureMeta } from '../data/features';
import type { RootStackParamList } from '../navigation/RootNavigator';

type Nav = NativeStackNavigationProp<RootStackParamList>;

interface Props { navigation: Nav }

export const FeaturesScreen: React.FC<Props> = ({ navigation }) => (
  <SafeAreaView edges={['top']} style={styles.safe}>
    <TopBar />
    <ScrollView contentContainerStyle={styles.scroll}>
      <Text style={styles.kicker}>CAPABILITIES</Text>
      <Text style={styles.display}>Features</Text>

      <View style={{ gap: 12 }}>
        {FEATURES.map((f) => (
          <Pressable
            key={f.id}
            onPress={() => navigation.navigate('FeatureDetail', { id: f.id })}
          >
            <FeatureCard f={f} />
          </Pressable>
        ))}
      </View>

      <View style={styles.more}>
        <Ico name="bolt" size={14} color={colors.faint} />
        <Text style={styles.moreText}>More capabilities ship with firmware 2.x</Text>
      </View>
    </ScrollView>
  </SafeAreaView>
);

const FeatureCard: React.FC<{ f: FeatureMeta }> = ({ f }) => (
  <Card padding={16} style={styles.card}>
    <View style={styles.iconTile}>
      <Ico name={f.icon as IcoName} size={22} color={colors.teal} stroke={1.7} />
    </View>
    <View style={{ flex: 1 }}>
      <Text style={styles.cardTitle}>{f.title}</Text>
      <Text style={styles.cardDesc}>{f.desc}</Text>
    </View>
    <View style={styles.info}>
      <Ico name="info" size={14} color={colors.muted} stroke={1.5} />
    </View>
  </Card>
);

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
  display: {
    fontSize: 28, lineHeight: 34, fontWeight: '600',
    color: colors.text, letterSpacing: -0.5, marginBottom: 22,
  },
  card: { flexDirection: 'row', alignItems: 'center' },
  iconTile: {
    width: 44, height: 44, borderRadius: 12,
    backgroundColor: colors.tealDim,
    borderWidth: 1, borderColor: colors.tealEdge,
    alignItems: 'center', justifyContent: 'center',
    marginRight: 14,
  },
  cardTitle: {
    fontSize: 18, lineHeight: 24, fontWeight: '600',
    color: colors.text, letterSpacing: -0.2,
  },
  cardDesc: { fontSize: 13, color: colors.muted, marginTop: 2 },
  info: { position: 'absolute', top: 12, right: 12, opacity: 0.5 },
  more: {
    marginTop: 12,
    paddingHorizontal: 16, paddingVertical: 14,
    borderRadius: radii.rCard,
    borderWidth: 1, borderColor: colors.hairline,
    borderStyle: 'dashed',
    flexDirection: 'row', alignItems: 'center',
  },
  moreText: { color: colors.faint, fontSize: 13, marginLeft: 10 },
});

export default FeaturesScreen;
