import { usePiStore } from '../store/piStore';
import { ApiError } from './client';

export interface VoiceResponse {
  transcript: string;
}

/**
 * Uploads a recorded audio file URI (from expo-av) to the Pi's Whisper proxy.
 * Returns the transcribed text.
 */
export async function transcribe(audioUri: string): Promise<VoiceResponse> {
  const piUrl = usePiStore.getState().piUrl.replace(/\/+$/, '');
  const form = new FormData();
  // RN FormData expects this exact { uri, name, type } shape for files.
  // The cast is needed because TS DOM FormData typings don't match RN's.
  form.append('audio', {
    uri: audioUri,
    name: 'audio.m4a',
    type: 'audio/m4a',
  } as unknown as Blob);

  const res = await fetch(`${piUrl}/api/voice`, {
    method: 'POST',
    body: form as unknown as BodyInit,
  });
  const text = await res.text();
  let data: unknown = null;
  try {
    data = JSON.parse(text);
  } catch {
    data = text;
  }
  if (!res.ok) {
    throw new ApiError(res.status, data, `voice upload failed ${res.status}`);
  }
  return data as VoiceResponse;
}
