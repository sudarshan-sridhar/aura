// SETTINGS — table-style. Profile / Connection / Robots / App / About.
// Connection: mono URL input + teal Test button. Online pill + latency.

import React, { useCallback, useEffect, useState } from 'react';
import {
  Alert, KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView,
  StyleSheet, Switch, Text, TextInput, View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, mono, radii } from '../theme/tokens';
import { TopBar } from '../components/TopBar';
import { StatusPill } from '../components/StatusPill';
import { Ico } from '../components/icons/Ico';
import { getHealth } from '../api/symbion';
import { usePiStore } from '../store/piStore';
import { useSettingsStore } from '../store/settingsStore';

type EditField = 'name' | 'role' | null;

export const SettingsScreen: React.FC = () => {
  const piUrl = usePiStore((s) => s.piUrl);
  const setPiUrl = usePiStore((s) => s.setPiUrl);
  const setHealth = usePiStore((s) => s.setHealth);
  const health = usePiStore((s) => s.health);
  const lastHealth = usePiStore((s) => s.lastHealth);
  const haptics = useSettingsStore((s) => s.haptics);
  const setHaptics = useSettingsStore((s) => s.setHaptics);
  const operatorName = useSettingsStore((s) => s.operatorName);
  const operatorRole = useSettingsStore((s) => s.operatorRole);
  const setOperator = useSettingsStore((s) => s.setOperator);
  const hydrate = useSettingsStore((s) => s.hydrate);

  const [draft, setDraft] = useState(piUrl);
  const [latency, setLatency] = useState<number | null>(null);
  const [testing, setTesting] = useState(false);
  const [editing, setEditing] = useState<EditField>(null);
  const [editValue, setEditValue] = useState('');

  const nomaReachable = lastHealth?.robots?.noma?.reachable ?? false;
  const nyxReachable = lastHealth?.robots?.nyx?.reachable ?? false;

  useEffect(() => { void hydrate(); }, [hydrate]);
  useEffect(() => { setDraft(piUrl); }, [piUrl]);

  const openEdit = useCallback((field: 'name' | 'role') => {
    setEditing(field);
    setEditValue(field === 'name' ? operatorName : operatorRole);
  }, [operatorName, operatorRole]);

  const saveEdit = useCallback(async () => {
    const trimmed = editValue.trim();
    if (!trimmed) { setEditing(null); return; }
    if (editing === 'name') await setOperator(trimmed, operatorRole);
    if (editing === 'role') await setOperator(operatorName, trimmed);
    setEditing(null);
  }, [editing, editValue, operatorName, operatorRole, setOperator]);

  const onTest = useCallback(async () => {
    setTesting(true);
    setLatency(null);
    try {
      await setPiUrl(draft);
      const start = Date.now();
      const h = await getHealth();
      const dur = Date.now() - start;
      setLatency(dur);
      setHealth(h.ok ? 'online' : 'offline', h);
    } catch (e) {
      setHealth('offline', null);
      Alert.alert('Connection test failed', e instanceof Error ? e.message : String(e));
    } finally {
      setTesting(false);
    }
  }, [draft, setHealth, setPiUrl]);

  return (
    <SafeAreaView edges={['top']} style={styles.safe}>
      <TopBar />
      <ScrollView contentContainerStyle={styles.scroll}>
        <Text style={styles.kicker}>SYSTEM</Text>
        <Text style={styles.display}>Settings</Text>

        <Section title="Profile">
          <RowText label="Operator name" value={operatorName} onPress={() => openEdit('name')} />
          <RowText label="Role" value={operatorRole} last onPress={() => openEdit('role')} />
        </Section>

        <Section title="Connection">
          <View style={[styles.row, styles.lastRow, { alignItems: 'flex-start', paddingTop: 16 }]}>
            <View style={{ flex: 1 }}>
              <Text style={styles.rowKicker}>ORCHESTRATOR URL</Text>
              <View style={styles.urlRow}>
                <TextInput
                  value={draft}
                  onChangeText={setDraft}
                  autoCapitalize="none"
                  autoCorrect={false}
                  style={styles.urlInput}
                  selectionColor={colors.teal}
                  placeholder="http://10.175.2.103:8000"
                  placeholderTextColor={colors.faint}
                />
                <Pressable
                  onPress={onTest}
                  disabled={testing}
                  style={[styles.testBtn, testing && { opacity: 0.6 }]}
                >
                  <Text style={styles.testBtnText}>{testing ? '...' : 'Test'}</Text>
                </Pressable>
              </View>
              <View style={styles.testStatus}>
                <StatusPill status={health === 'online' ? 'Online' : 'Offline'} />
                <Text style={styles.testLatency}>
                  {latency != null ? `${latency} ms` : '-'}
                  {lastHealth?.mode ? ` · ${lastHealth.mode}` : ''}
                </Text>
              </View>
            </View>
          </View>
        </Section>

        <Section title="Connected robots">
          <View style={styles.row}>
            <View style={styles.armTile}>
              <Ico name="armSigil" size={18} color={colors.teal} stroke={1.5} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.rowLabel}>Noma</Text>
              <Text style={styles.rowSub}>Rolling arm · MasterPi · {nomaReachable ? 'reachable' : 'offline'}</Text>
            </View>
          </View>
          <View style={[styles.row, styles.lastRow, { alignItems: 'center' }]}>
            <View style={styles.armTile}>
              <Ico name="armSigil" size={18} color={colors.teal} stroke={1.5} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.rowLabel}>Nyxie</Text>
              <Text style={styles.rowSub}>Walking hexapod · Freenove · {nyxReachable ? 'reachable' : 'offline'}</Text>
            </View>
          </View>
        </Section>

        <Section title="App">
          <RowToggle label="Dark theme" locked value />
          <RowToggle label="Haptics" value={haptics} onChange={(v) => { void setHaptics(v); }} />
          <RowText label="Version" value="Symbion 0.1.0" last />
        </Section>

        <Section title="About">
          <RowText label="App description" value="Read more" />
          <RowText label="Credits" value="" />
          <RowText label="Privacy" value="" last />
        </Section>

        <Text style={styles.foot}>Symbion · Two robots, one brain</Text>
      </ScrollView>

      <Modal
        visible={editing !== null}
        transparent
        animationType="fade"
        onRequestClose={() => setEditing(null)}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.editScrim}
        >
          <View style={styles.editCard}>
            <Text style={styles.editKicker}>
              {editing === 'name' ? 'OPERATOR NAME' : 'ROLE'}
            </Text>
            <TextInput
              value={editValue}
              onChangeText={setEditValue}
              autoFocus
              autoCorrect={false}
              style={styles.editInput}
              selectionColor={colors.teal}
              placeholderTextColor={colors.faint}
              placeholder={editing === 'name' ? 'Your name' : 'Your role'}
              returnKeyType="done"
              onSubmitEditing={() => { void saveEdit(); }}
            />
            <View style={styles.editBtnRow}>
              <Pressable onPress={() => setEditing(null)} style={styles.editCancel}>
                <Text style={styles.editCancelText}>Cancel</Text>
              </Pressable>
              <Pressable onPress={() => { void saveEdit(); }} style={styles.editSave}>
                <Text style={styles.editSaveText}>Save</Text>
              </Pressable>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </SafeAreaView>
  );
};

const Section: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => (
  <View style={{ marginBottom: 22 }}>
    <Text style={[styles.kicker, { paddingHorizontal: 4, marginBottom: 8 }]}>{title.toUpperCase()}</Text>
    <View style={styles.sectionBody}>{children}</View>
  </View>
);

const RowText: React.FC<{
  label: string;
  value: string;
  last?: boolean;
  onPress?: () => void;
}> = ({ label, value, last, onPress }) => {
  const inner = (
    <>
      <Text style={styles.rowLabel}>{label}</Text>
      {value ? <Text style={styles.rowValue}>{value}</Text> : null}
      <Ico name="chevR" size={16} color={colors.faint} />
    </>
  );
  if (!onPress) {
    return <View style={[styles.row, last ? styles.lastRow : null]}>{inner}</View>;
  }
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.row, last ? styles.lastRow : null, pressed && { opacity: 0.7 }]}
    >
      {inner}
    </Pressable>
  );
};

const RowToggle: React.FC<{
  label: string;
  value: boolean;
  locked?: boolean;
  onChange?: (v: boolean) => void;
}> = ({ label, value, locked, onChange }) => (
  <View style={styles.row}>
    <Text style={styles.rowLabel}>{label}</Text>
    {locked ? <Text style={styles.rowLocked}>Locked</Text> : null}
    <Switch
      value={value}
      onValueChange={onChange}
      disabled={locked}
      trackColor={{ true: colors.teal, false: colors.surface2 }}
      thumbColor="#fff"
    />
  </View>
);

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  scroll: { paddingHorizontal: 20, paddingTop: 16, paddingBottom: 40 },
  kicker: {
    fontSize: 12, lineHeight: 16,
    letterSpacing: 1.7, textTransform: 'uppercase',
    color: colors.muted, fontWeight: '500', marginBottom: 8,
  },
  display: {
    fontSize: 28, lineHeight: 34, fontWeight: '600',
    color: colors.text, letterSpacing: -0.5, marginBottom: 22,
  },
  sectionBody: {
    backgroundColor: colors.surface,
    borderRadius: radii.rCard,
    borderWidth: 1, borderColor: colors.hairline,
    overflow: 'hidden',
  },
  row: {
    flexDirection: 'row', alignItems: 'center',
    minHeight: 52,
    paddingVertical: 12, paddingHorizontal: 14,
    borderBottomWidth: 1, borderBottomColor: colors.hairline,
  },
  lastRow: { borderBottomWidth: 0 },
  rowLabel: { flex: 1, color: colors.text, fontSize: 15 },
  rowValue: { color: colors.muted, fontSize: 15, marginRight: 6 },
  rowLocked: { color: colors.faint, fontSize: 12, marginRight: 10 },
  rowSub: { color: colors.muted, fontSize: 12, marginTop: 2, fontFamily: mono },
  rowKicker: {
    fontSize: 10.5, color: colors.muted, letterSpacing: 1.6,
    textTransform: 'uppercase', fontWeight: '500', marginBottom: 6,
  },
  urlRow: { flexDirection: 'row', alignItems: 'center' },
  urlInput: {
    flex: 1, color: colors.text,
    paddingHorizontal: 12, paddingVertical: 9, height: 38,
    fontFamily: mono, fontSize: 13,
    backgroundColor: colors.bg,
    borderWidth: 1, borderColor: colors.hairline,
    borderRadius: radii.rCtrl,
  },
  testBtn: {
    marginLeft: 10,
    paddingHorizontal: 14, height: 38,
    borderRadius: radii.rCtrl,
    backgroundColor: colors.teal,
    alignItems: 'center', justifyContent: 'center',
  },
  testBtnText: { color: '#0A1416', fontWeight: '600', fontSize: 13 },
  testStatus: { flexDirection: 'row', alignItems: 'center', marginTop: 10 },
  testLatency: { color: colors.muted, fontFamily: mono, fontSize: 11, marginLeft: 8 },
  armTile: {
    width: 36, height: 36, borderRadius: 10,
    backgroundColor: colors.surface2,
    borderWidth: 1, borderColor: colors.hairline,
    alignItems: 'center', justifyContent: 'center',
    marginRight: 12,
  },
  foot: { color: colors.faint, fontSize: 12, textAlign: 'center', marginTop: 22 },

  editScrim: {
    flex: 1, backgroundColor: 'rgba(4,6,9,0.75)',
    alignItems: 'center', justifyContent: 'center',
    paddingHorizontal: 24,
  },
  editCard: {
    width: '100%', maxWidth: 360,
    backgroundColor: colors.surface,
    borderRadius: radii.rCard,
    borderWidth: 1, borderColor: colors.hairlineStrong,
    padding: 18,
  },
  editKicker: {
    fontSize: 11, color: colors.muted,
    letterSpacing: 1.7, textTransform: 'uppercase',
    fontWeight: '500', marginBottom: 10,
  },
  editInput: {
    backgroundColor: colors.bg,
    borderWidth: 1, borderColor: colors.hairline,
    borderRadius: radii.rCtrl,
    paddingHorizontal: 12, paddingVertical: 12,
    fontSize: 15, color: colors.text,
  },
  editBtnRow: {
    flexDirection: 'row', justifyContent: 'flex-end',
    gap: 10, marginTop: 14,
  },
  editCancel: {
    paddingHorizontal: 16, paddingVertical: 10,
    borderRadius: radii.rCtrl,
  },
  editCancelText: { color: colors.muted, fontSize: 14, fontWeight: '500' },
  editSave: {
    paddingHorizontal: 18, paddingVertical: 10,
    borderRadius: radii.rCtrl,
    backgroundColor: colors.teal,
  },
  editSaveText: { color: '#0A1416', fontSize: 14, fontWeight: '600' },
});

export default SettingsScreen;
