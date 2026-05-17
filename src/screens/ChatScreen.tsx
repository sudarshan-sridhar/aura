// CHAT — per-robot session, pushed. Header / camera preview / conversation /
// composer. Voice via Whisper on hold-to-record. E-stop FAB bottom-right.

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
import { sendCommand, getSession } from '../api/chat';
import { setMode } from '../api/health';
import { transcribe } from '../api/voice';
import { useChatStore, type ChatMessage } from '../store/chatStore';
import type { RootStackParamList } from '../navigation/RootNavigator';

type Props = NativeStackScreenProps<RootStackParamList, 'Chat'>;

const newId = (): string => `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

// Module-level stable reference so the selector below doesn't return a new
// [] on every render — React's useSyncExternalStore treats that as a change
// and re-renders forever.
const EMPTY_MESSAGES: ChatMessage[] = [];

const STARTERS = [
  { icon: 'cube' as const, text: 'Find me the defective part' },
  { icon: 'tool' as const, text: 'Hand me the M6 hex key' },
  { icon: 'sparkle' as const, text: 'What is on the bench right now?' },
  { icon: 'pin' as const, text: 'Pick up the red cube' },
];

export const ChatScreen: React.FC<Props> = ({ route, navigation }) => {
  const robotName = route.params?.robotName ?? 'Frankie';
  const incomingSessionId = route.params?.sessionId;
  const starter = route.params?.starter;

  const sessionRef = useRef<string>(incomingSessionId ?? `s-${Date.now().toString(36)}`);
  const sessionId = sessionRef.current;

  const messages = useChatStore((s) => s.messagesBySession[sessionId] ?? EMPTY_MESSAGES);
  const appendMessage = useChatStore((s) => s.appendMessage);
  const setMessages = useChatStore((s) => s.setMessages);
  const draft = useChatStore((s) => s.draft);
  const setDraft = useChatStore((s) => s.setDraft);
  const isSending = useChatStore((s) => s.isSending);
  const setSending = useChatStore((s) => s.setSending);
  const isRecording = useChatStore((s) => s.isRecording);
  const setRecording = useChatStore((s) => s.setRecording);

  const recordingRef = useRef<Audio.Recording | null>(null);
  const scrollRef = useRef<ScrollView | null>(null);
  const [camOn, setCamOn] = useState(true);
  const [composerHeight, setComposerHeight] = useState(44);

  useEffect(() => {
    navigation.setOptions({ headerShown: false });
  }, [navigation]);

  // Enter free mode on mount; load existing session messages if given.
  useEffect(() => {
    setMode('free').catch(() => undefined);
    if (incomingSessionId) {
      getSession(incomingSessionId)
        .then((r) => {
          const msgs: ChatMessage[] = (r.messages ?? []).map((m) => ({
            id: String(m.id),
            role: m.role,
            text: m.content,
            modelUsed: m.model_used ?? undefined,
            timestamp: Date.parse(m.created_at) || Date.now(),
          }));
          setMessages(sessionId, msgs);
        })
        .catch(() => undefined);
    }
    // Auto-seed the composer with the starter prompt if pushed from FeatureDetail.
    if (starter) setDraft(starter);
  }, [incomingSessionId, setMessages, sessionId, starter, setDraft]);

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
    const userMsg: ChatMessage = { id: newId(), role: 'user', text: trimmed, timestamp: Date.now() };
    appendMessage(sessionId, userMsg);
    try {
      const res = await sendCommand(trimmed, sessionId);
      const model = (res.next_state?.model_used as string | undefined) ?? 'Granite';
      const botMsg: ChatMessage = {
        id: newId(),
        role: 'assistant',
        text: res.spoken,
        modelUsed: model,
        timestamp: Date.now(),
      };
      appendMessage(sessionId, botMsg);
      speakReply(res.spoken);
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
  }, [appendMessage, isSending, sessionId, setDraft, setSending, speakReply]);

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
      // Per spec: drop transcript into composer, do NOT auto-send.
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
      'Play this reply with Frankie\'s voice?',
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
          <View style={styles.headerDot} />
          <Text style={styles.headerSub}>online</Text>
        </View>
        <Pressable onPress={() => setCamOn((v) => !v)} style={styles.camChip}>
          <Ico name="camera" size={13} color={colors.teal} stroke={1.7} />
          <Text style={styles.camChipText}>{camOn ? 'On' : 'Off'}</Text>
        </Pressable>
      </View>

      {camOn ? (
        <View style={styles.camPreview}>
          <CameraView />
          <View style={styles.camPreviewPill}>
            <View style={styles.camPreviewDot} />
            <Text style={styles.camPreviewText}>Tap to expand</Text>
          </View>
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
                </View>
                {m.role === 'assistant' && m.modelUsed ? (
                  <View style={styles.modelBadge}>
                    <View style={styles.modelDot} />
                    <Text style={styles.modelText}>{m.modelUsed}</Text>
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
                <Text style={styles.recText}>00:03 · listening</Text>
              </View>
            ) : (
              <TextInput
                value={draft}
                onChangeText={setDraft}
                placeholder="Tell Frankie what to do"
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
    height: 120, marginHorizontal: 16, marginTop: 12, marginBottom: 4,
    borderRadius: radii.rCard,
    overflow: 'hidden',
    borderWidth: 1, borderColor: colors.hairline,
  },
  camPreviewPill: {
    position: 'absolute', top: 8, left: 8,
    flexDirection: 'row', alignItems: 'center', gap: 6,
    paddingHorizontal: 8, paddingVertical: 3,
    backgroundColor: 'rgba(15,17,21,0.7)',
    borderWidth: 1, borderColor: colors.hairlineStrong,
    borderRadius: radii.rPill,
  },
  camPreviewDot: { width: 5, height: 5, borderRadius: 3, backgroundColor: colors.green },
  camPreviewText: { color: colors.text, fontSize: 11, fontWeight: '500' },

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
    maxWidth: '78%',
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
