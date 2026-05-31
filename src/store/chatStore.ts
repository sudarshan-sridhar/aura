import { create } from 'zustand';
import type { CommandPlan } from '../api/symbion';

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  modelUsed?: string;
  // Robot the brain chose to act, surfaced as a small label on the bubble.
  robot?: string;
  // Full plan returned by /api/command (reasoning, action, params, etc.).
  plan?: CommandPlan;
  timestamp: number;
}

interface ChatState {
  draft: string;
  isRecording: boolean;
  isSending: boolean;
  messagesBySession: Record<string, ChatMessage[]>;
  setDraft: (s: string) => void;
  setRecording: (b: boolean) => void;
  setSending: (b: boolean) => void;
  appendMessage: (sessionId: string, msg: ChatMessage) => void;
  setMessages: (sessionId: string, msgs: ChatMessage[]) => void;
  getMessages: (sessionId: string) => ChatMessage[];
}

export const useChatStore = create<ChatState>((set, get) => ({
  draft: '',
  isRecording: false,
  isSending: false,
  messagesBySession: {},
  setDraft: (s) => set({ draft: s }),
  setRecording: (b) => set({ isRecording: b }),
  setSending: (b) => set({ isSending: b }),
  appendMessage: (sessionId, msg) =>
    set((state) => {
      const cur = state.messagesBySession[sessionId] ?? [];
      return {
        messagesBySession: {
          ...state.messagesBySession,
          [sessionId]: [...cur, msg],
        },
      };
    }),
  setMessages: (sessionId, msgs) =>
    set((state) => ({
      messagesBySession: { ...state.messagesBySession, [sessionId]: msgs },
    })),
  getMessages: (sessionId) => get().messagesBySession[sessionId] ?? [],
}));
