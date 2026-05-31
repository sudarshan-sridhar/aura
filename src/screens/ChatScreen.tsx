// COMMAND — per-robot command console, pushed. Header / camera preview /
// conversation / composer. Sends natural language to POST /api/command and
// renders the brain's plan (reasoning, robot, action, speech). Voice via
// hold-to-record (best effort; falls through if the orchestrator lacks STT).
// E-stop FAB bottom-right.

import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Alert, KeyboardAvoidingView, Platform, Pressable, ScrollView,
  StyleSheet, Text, TextInput, View, type NativeSyntheticEvent, type TextInputContentSizeChangeEventData,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as Speech from 'expo-speech';
import { Audio } from 'expo-av';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { colors, mono, radii } from '../theme/tokens';
import { Ico } from '../components/icons/Ico';
import { CameraView } from '../components/CameraView';
import { EStopFab } from '../components/EStopFab';
import { sendCommand, getHealth, type CommandPlan, type RobotId } from '../api/symbion';
import { transcribe } from '../api/voice';
import { useChatStore, type ChatMessage } from '../store/chatStore';
import type { RootStackParamList } from '../navigation/RootNavigator';

type Props = NativeStackScreenProps<RootStackParamList, 'Chat'>;

const newId = (): string => `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

// Module-level stable reference so the selector below doesn't return a new
// [] on every render — useSyncExternalStore treats that as a change.
const EMPTY_MESSAGES: ChatMessage[] = [];

const STARTERS = [
  { icon: 'pin' as const, text: 'Find the duck and rescue it' },
  { icon: 'sparkle' as const, text: 'What do you see right now?' },
  { icon: 'cube' as const, text: 'Pick up the object in front of you' },
  { icon: 'tool' as const, text: 'Wave hello' },
];

export const ChatScreen: React.FC<Props> = ({ route, navigation }) => {
  const robotName = route.params?.robotName ?? 'Noma';
  const robotId: RobotId = robotName.toLowerCase().startsWith('nyx') ? 'nyx' : 'noma';
  const starter = route.params?.starter;

  const sessionRef = useRef<string>(`s-${robotId}`);
  const sessionId = sessionRef.current;

  const messages = useChatStore((s) => s.messagesBySession[sessionId] ?? EMPTY_MESSAGES);
  const appendMessage = useChatStore((s) => s.appendMessage);
  const draft = useChatStore((s) => s.draft);
  const setDraft = useChatStore((s) => s.setDraft);
  const isSending = useChatStore((s) => s.isSending);
  const setSending = useChatStore((s) => s.setSending);
  const isRecording = useChatStore((s) => s.isRecording);
  const setRecording = useChatStore((s) => s.setRecording);

  const recordingRef = useRef<Audio.Recording | null>(null);
  const scrollRef = useRef<ScrollView | null>(null);
  const [camOn, setCamOn] = useState(true);
  const [camLive, setCamLive] = useState(false);
  const [composerHeight, setComposerHeight] = useState(44);

  useEffect(() => {
    navigation.setOptions({ headerShown: false });
  }, [navigation]);

  // Seed the composer from a starter prompt, and check whether this robot's
  // camera is reachable so we do not spin a dead WebView. Only Noma has a
  // working camera — Nyxie's onboard feed is dead, so force it offline.
  useEffect(() => {
    if (starter) setDraft(starter);
    if (robotId !== 'noma') { setCamLive(false); return; }
    getHealth()
      .then((h) => setCamLive(h.robots?.noma?.reachable ?? false))
      .catch(() => setCamLive(false));
  }, [starter, setDraft, robotId]);

  useEffect(() => {
    requestAnimationFrame(() => scrollRef.current?.scrollToEnd({ animated: true }));
  }, [messages.length]);

  const speakReply = useCallback((text: string) => {
    const t = text.length > 600 ? text.slice(0, 600) : text;
    Speech.stop();
    Speech.speak(t, { rate: 1.0, pitch: 1.0 });
  }, []);

  const onSend = useCallback(async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || isSending) return;
    setDraft('');
    setSending(true);
    appendMessage(sessionId, { id: newId(), role: 'user', text: trimmed, timestamp: Date.now() });
    try {
      const res = await sendCommand(trimmed, { robot: robotId });
      const plan: CommandPlan | undefined = res.result?.plan;
      const speech = plan?.speech ?? 'Plan received.';
      const model = plan?._model ?? plan?._provider ?? res.llm ?? undefined;
      appendMessage(sessionId, {
        id: newId(),
        role: 'assistant',
        text: speech,
        modelUsed: model,
        robot: plan?.robot,
        plan,
        timestamp: Date.now(),
      });
      speakReply(speech);
    } catch (e) {
      appendMessage(sessionId, {
        id: newId(),
        role: 'assistant',
        text: `(error) ${e instanceof Error ? e.message : 'unknown'}`,
        timestamp: Date.now(),
      });
    } finally {
      setSending(false);
    }
  }, [appendMessage, isSending, sessionId, setDraft, setSending, speakReply, robotId]);

  const startRecording = useCallback(async () => {
    try {
      const { granted } = await Audio.requestPermissionsAsync();
      if (!granted) return;
      await Audio.setAudioModeAsync({ allowsRecordingIOS: true, playsInSilentModeIOS: true });
      const rec = new Audio.Recording();
      await rec.prepareToRecordAsync(Audio.RecordingOptionsPresets.HIGH_QUALITY);
      await rec.startAsync();
      recordingRef.current = rec;
      setRecording(true);
    } catch (e) {
      console.warn('record start failed', e);
      setRecording(false);
    }
  }, [setRecording]);

  const stopRecordingAndTranscribe = useCallback(async () => {
    const rec = recordingRef.current;
    if (!rec) { setRecording(false); return; }
    try {
      await rec.stopAndUnloadAsync();
      const uri = rec.getURI();
      recordingRef.current = null;
      setRecording(false);
      if (!uri) return;
      const { transcript } = await transcribe(uri);
      if (transcript) setDraft(transcript);
    } catch (e) {
      console.warn('record stop failed', e);
      setRecording(false);
    }
  }, [setDraft, setRecording]);

  const onLongPressBubble = useCallback((m: ChatMessage) => {
    if (m.role !== 'assistant') return;
    Alert.alert(
      'Replay',
      'Play this reply aloud?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Replay', onPress: () => speakReply(m.text) },
      ],
    );
  }, [speakReply]);

  return (
    <SafeAreaView edges={['top']} style={styles.safe}>
      <View style={styles.header}>
        <Pressable onPress={() => navigation.goBack()} style={styles.back} hitSlop={8}>
          <Ico name="back" size={22} color={colors.text} />
        </Pressable>
        <View style={styles.headerCenter}>
          <Text style={styles.headerName}>{robotName}</Text>
          <View style={[styles.headerDot, { backgroundColor: camLive ? colors.green : colors.muted }]} />
          <Text style={styles.headerSub}>{camLive ? 'online' : 'offline'}</Text>
        </View>
        <Pressable onPress={() => setCamOn((v) => !v)} style={styles.camChip}>
          <Ico name="camera" size={13} color={colors.teal} stroke={1.7} />
          <Text style={styles.camChipText}>{camOn ? 'On' : 'Off'}</Text>
        </Pressable>
      </View>

      {camOn ? (
        <View style={styles.camPreview}>
          <CameraView robot={robotId} available={camLive} rounded={false} style={{ flex: 1 }} />
        </View>
      ) : null}

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 60 : 0}
      >
        <ScrollView
          ref={scrollRef}
          style={{ flex: 1 }}
          contentContainerStyle={{ padding: 16, paddingBottom: 100 }}
        >
          {messages.length === 0 ? (
            <>
              <Text style={styles.startKicker}>START WITH</Text>
              <View style={styles.starterGrid}>
                {STARTERS.map((s) => (
                  <Pressable
                    key={s.text}
                    style={styles.starterTile}
                    onPress={() => onSend(s.text)}
                  >
                    <Ico name={s.icon} size={18} color={colors.teal} stroke={1.7} />
                    <Text style={styles.starterText}>{s.text}</Text>
                  </Pressable>
                ))}
              </View>
            </>
          ) : (
            messages.map((m) => (
              <Pressable
                key={m.id}
                onLongPress={() => onLongPressBubble(m)}
                style={[
                  styles.bubbleRow,
                  m.role === 'user' ? { justifyContent: 'flex-end' } : { justifyContent: 'flex-start' },
                ]}
              >
                <View
                  style={[
                    styles.bubble,
                    m.role === 'user' ? styles.bubbleMe : styles.bubbleThem,
                  ]}
                >
                  <Text style={styles.bubbleText}>{m.text}</Text>
                  {m.plan ? <PlanCard plan={m.plan} /> : null}
                </View>
                {m.role === 'assistant' && (m.modelUsed || m.robot) ? (
                  <View style={styles.modelBadge}>
                    <View style={styles.modelDot} />
                    <Text style={styles.modelText}>
                      {[m.robot, m.modelUsed].filter(Boolean).join(' · ')}
                    </Text>
                  </View>
                ) : null}
              </Pressable>
            ))
          )}
        </ScrollView>

        <View style={styles.composer}>
          <View style={styles.inputWrap}>
            {isRecording ? (
              <View style={styles.recordingInline}>
                <View style={styles.recDot} />
                <Text style={styles.recText}>listening</Text>
              </View>
            ) : (
              <TextInput
                value={draft}
                onChangeText={setDraft}
                placeholder={`Tell ${robotName} what to do`}
                placeholderTextColor={colors.muted}
                style={[styles.input, { height: Math.min(120, Math.max(44, composerHeight)) }]}
                multiline
                onContentSizeChange={(e: NativeSyntheticEvent<TextInputContentSizeChangeEventData>) =>
                  setComposerHeight(e.nativeEvent.contentSize.height + 24)
                }
                editable={!isSending}
              />
            )}
          </View>

          {draft.trim() && !isRecording ? (
            <Pressable onPress={() => onSend(draft)} style={styles.send}>
              <Ico name="send" size={18} color="#0A1416" stroke={2} filled />
            </Pressable>
          ) : null}

          <Pressable
            onPressIn={startRecording}
            onPressOut={stopRecordingAndTranscribe}
            style={[styles.mic, isRecording && styles.micActive]}
            hitSlop={8}
          >
            <Ico name="mic" size={18} color={isRecording ? '#fff' : colors.text} stroke={1.8} />
          </Pressable>
        </View>
      </KeyboardAvoidingView>

      <EStopFab />
    </SafeAreaView>
  );
};

const PlanCard: React.FC<{ plan: CommandPlan }> = ({ plan }) => (
  <View style={styles.plan}>
    {plan.reasoning ? (
      <>
        <Text style={styles.planKicker}>REASONING</Text>
        <Text style={styles.planText}>{plan.reasoning}</Text>
      </>
    ) : null}
    <View style={styles.planMeta}>
      {plan.robot ? <Text style={styles.planTag}>{`robot: ${plan.robot}`}</Text> : null}
      {plan.action ? <Text style={styles.planTag}>{`action: ${plan.action}`}</Text> : null}
    </View>
  </View>
);

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  header: {
    flexDirection: 'row', alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1, borderBottomColor: colors.hairline,
    backgroundColor: colors.bg,
  },
  back: { width: 56, height: 44, alignItems: 'center', justifyContent: 'center' },
  headerCenter: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 8 },
  headerName: { color: colors.text, fontSize: 15, fontWeight: '600' },
  headerDot: {
    width: 6, height: 6, borderRadius: 3, backgroundColor: colors.green,
    shadowColor: colors.green, shadowOpacity: 0.6, shadowRadius: 4,
  },
  headerSub: { color: colors.muted, fontSize: 12 },
  camChip: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    paddingHorizontal: 10, paddingVertical: 6,
    borderRadius: radii.rPill,
    backgroundColor: colors.surface,
    borderWidth: 1, borderColor: colors.hairline,
    marginRight: 16,
  },
  camChipText: { color: colors.text, fontSize: 12 },

  camPreview: {
    height: 150, marginHorizontal: 16, marginTop: 12, marginBottom: 4,
    borderRadius: radii.rCard,
    overflow: 'hidden',
    borderWidth: 1, borderColor: colors.hairline,
  },

  startKicker: {
    color: colors.muted, fontSize: 12,
    letterSpacing: 1.7, textTransform: 'uppercase', fontWeight: '500',
    marginTop: 10, marginBottom: 12,
  },
  starterGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  starterTile: {
    width: '48%',
    backgroundColor: colors.surface,
    borderRadius: radii.rCard,
    borderWidth: 1, borderColor: colors.hairline,
    padding: 14, minHeight: 100,
    justifyContent: 'space-between',
  },
  starterText: { color: colors.text, fontSize: 15, lineHeight: 20 },

  bubbleRow: { marginBottom: 10, flexDirection: 'column' },
  bubble: {
    maxWidth: '86%',
    paddingHorizontal: 14, paddingVertical: 10,
    borderRadius: 16,
    borderWidth: 1,
  },
  bubbleMe: {
    alignSelf: 'flex-end',
    backgroundColor: colors.tealDim,
    borderColor: colors.tealEdge,
    borderBottomRightRadius: 6,
  },
  bubbleThem: {
    alignSelf: 'flex-start',
    backgroundColor: colors.surface,
    borderColor: colors.hairline,
    borderBottomLeftRadius: 6,
  },
  bubbleText: { color: colors.text, fontSize: 15, lineHeight: 21 },

  plan: {
    marginTop: 10, paddingTop: 10,
    borderTopWidth: 1, borderTopColor: colors.hairline,
  },
  planKicker: {
    color: colors.muted, fontSize: 10, letterSpacing: 1.6,
    textTransform: 'uppercase', fontWeight: '500', marginBottom: 4,
  },
  planText: { color: colors.muted, fontSize: 13, lineHeight: 19 },
  planMeta: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 8 },
  planTag: { color: colors.teal, fontFamily: mono, fontSize: 11 },

  modelBadge: {
    flexDirection: 'row', alignItems: 'center',
    marginTop: 4, marginLeft: 2,
    alignSelf: 'flex-start',
  },
  modelDot: { width: 4, height: 4, borderRadius: 2, backgroundColor: colors.teal, marginRight: 5 },
  modelText: { color: colors.muted, fontFamily: mono, fontSize: 10.5 },

  composer: {
    flexDirection: 'row', alignItems: 'flex-end', gap: 10,
    paddingHorizontal: 12, paddingTop: 10, paddingBottom: 28,
    borderTopWidth: 1, borderTopColor: colors.hairline,
    backgroundColor: colors.bg,
  },
  inputWrap: {
    flex: 1,
    backgroundColor: colors.surface,
    borderRadius: 22,
    borderWidth: 1, borderColor: colors.hairlineStrong,
    paddingHorizontal: 14, paddingVertical: 4,
    minHeight: 44,
    justifyContent: 'center',
  },
  input: {
    color: colors.text,
    fontSize: 15, lineHeight: 22,
    minHeight: 44, maxHeight: 120,
    padding: 0,
  },
  recordingInline: { flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 44 },
  recDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: colors.red },
  recText: { color: colors.text, fontFamily: mono, fontSize: 13 },

  send: {
    width: 44, height: 44, borderRadius: 22,
    backgroundColor: colors.teal,
    alignItems: 'center', justifyContent: 'center',
  },
  mic: {
    width: 44, height: 44, borderRadius: 22,
    backgroundColor: colors.surface,
    borderWidth: 1, borderColor: colors.hairlineStrong,
    alignItems: 'center', justifyContent: 'center',
  },
  micActive: { backgroundColor: colors.red, borderColor: colors.red },
});

export default ChatScreen;
