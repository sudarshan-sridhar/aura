import { api } from './client';

export interface ModeResponse {
  spoken: string;
  action_taken: string;
  visual: string | null;
  next_state: Record<string, unknown>;
}

export interface CommandResponse extends ModeResponse {
  session_id?: string;
}

export interface StoredMessage {
  id: number;
  robot_id: string;
  session_id: string;
  turn_index: number;
  role: 'user' | 'assistant';
  content: string;
  model_used: string | null;
  action_taken: string | null;
  created_at: string;
}

export interface SessionSummary {
  session_id: string;
  first_user_message: string | null;
  last_updated: string;
  message_count: number;
}

export function sendCommand(text: string, sessionId?: string): Promise<CommandResponse> {
  return api<CommandResponse>('/api/command', {
    method: 'POST',
    body: { text, session_id: sessionId },
    timeoutMs: 30000,
  });
}

export function listSessions(): Promise<{ sessions: SessionSummary[] }> {
  return api<{ sessions: SessionSummary[] }>('/api/chat/sessions');
}

export function getSession(sessionId: string): Promise<{ messages: StoredMessage[] }> {
  return api<{ messages: StoredMessage[] }>(`/api/chat/${encodeURIComponent(sessionId)}`);
}
