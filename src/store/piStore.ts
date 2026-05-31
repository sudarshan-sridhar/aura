import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { HealthResponse } from '../api/symbion';

const STORAGE_KEY = 'symbion.serverUrl';
// Laptop orchestrator on the demo hotspot. Editable in Settings (Test button).
const DEFAULT_PI_URL = 'http://10.175.2.103:8000';

export type HealthStatus = 'online' | 'offline' | 'unknown';

interface PiState {
  piUrl: string;
  health: HealthStatus;
  lastHealth: HealthResponse | null;
  activeMode: string | null;
  availableModes: string[];
  activeLlm: string | null;
  availableLlms: string[];
  setPiUrl: (url: string) => Promise<void>;
  loadPiUrl: () => Promise<void>;
  setHealth: (h: HealthStatus, payload?: HealthResponse | null) => void;
  setModes: (available: string[], active: string | null) => void;
  setLlms: (available: string[], active: string | null) => void;
}

export const usePiStore = create<PiState>((set) => ({
  piUrl: DEFAULT_PI_URL,
  health: 'unknown',
  lastHealth: null,
  activeMode: null,
  availableModes: [],
  activeLlm: null,
  availableLlms: [],
  setPiUrl: async (url: string) => {
    const clean = url.trim().replace(/\/+$/, '');
    await AsyncStorage.setItem(STORAGE_KEY, clean);
    set({ piUrl: clean });
  },
  loadPiUrl: async () => {
    const stored = await AsyncStorage.getItem(STORAGE_KEY);
    if (stored && stored.length > 0) {
      set({ piUrl: stored });
    }
  },
  setHealth: (h, payload) => set({ health: h, lastHealth: payload ?? null }),
  setModes: (available, active) => set({ availableModes: available, activeMode: active }),
  setLlms: (available, active) => set({ availableLlms: available, activeLlm: active }),
}));

export { DEFAULT_PI_URL };
