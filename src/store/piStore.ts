import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEY = 'aura.piUrl';
const DEFAULT_PI_URL = 'http://35.16.5.239:8000';

export type HealthStatus = 'online' | 'offline' | 'unknown';

export interface HealthPayload {
  status?: string;
  mode?: string | null;
  camera?: string;
  workspace?: string;
  kinematics?: string;
  claude?: string;
  granite?: string;
  router?: string;
}

interface PiState {
  piUrl: string;
  health: HealthStatus;
  lastHealth: HealthPayload | null;
  activeMode: string | null;
  availableModes: string[];
  setPiUrl: (url: string) => Promise<void>;
  loadPiUrl: () => Promise<void>;
  setHealth: (h: HealthStatus, payload?: HealthPayload | null) => void;
  setModes: (available: string[], active: string | null) => void;
}

export const usePiStore = create<PiState>((set) => ({
  piUrl: DEFAULT_PI_URL,
  health: 'unknown',
  lastHealth: null,
  activeMode: null,
  availableModes: [],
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
}));

export { DEFAULT_PI_URL };
