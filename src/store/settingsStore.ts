// Local app settings — persisted to AsyncStorage. Haptics toggle and
// operator profile (name + role). Dark theme is locked on.

import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';

// v2: bumped to drop the old "Marcus B." default in AsyncStorage on existing
// installs so the new operator default (Jana Hazimeh) applies on next hydrate.
const STORAGE_KEY = 'aura.settings.v2';

interface Persisted {
  haptics: boolean;
  operatorName: string;
  operatorRole: string;
}

interface SettingsState extends Persisted {
  hydrated: boolean;
  setHaptics: (b: boolean) => Promise<void>;
  setOperator: (name: string, role: string) => Promise<void>;
  hydrate: () => Promise<void>;
}

const DEFAULTS: Persisted = {
  haptics: true,
  operatorName: 'Jana Hazimeh',
  operatorRole: 'HackMI 2026 demo',
};

async function save(s: Persisted): Promise<void> {
  try { await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(s)); }
  catch { /* swallow — best-effort persistence */ }
}

export const useSettingsStore = create<SettingsState>((set, get) => ({
  ...DEFAULTS,
  hydrated: false,
  setHaptics: async (b) => {
    set({ haptics: b });
    const { operatorName, operatorRole } = get();
    await save({ haptics: b, operatorName, operatorRole });
  },
  setOperator: async (name, role) => {
    set({ operatorName: name, operatorRole: role });
    const { haptics } = get();
    await save({ haptics, operatorName: name, operatorRole: role });
  },
  hydrate: async () => {
    try {
      const raw = await AsyncStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<Persisted>;
        set({
          haptics: parsed.haptics ?? DEFAULTS.haptics,
          operatorName: parsed.operatorName ?? DEFAULTS.operatorName,
          operatorRole: parsed.operatorRole ?? DEFAULTS.operatorRole,
          hydrated: true,
        });
        return;
      }
    } catch {
      /* fall through to defaults */
    }
    set({ hydrated: true });
  },
}));
