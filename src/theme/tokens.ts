// Symbion design tokens — dark theme only. Single bioluminescent teal accent
// (#3DE0C8) over deep blue-black surfaces. "Two robots, one brain": the palette
// reads cool, technical, and alive. The teal token names are preserved so the
// rest of the app keeps compiling; only the values shift to the Symbion hue.

import { Platform } from 'react-native';

export const colors = {
  // surfaces — deep blue-black, slightly cooler than neutral grey
  bg: '#0B0E12',
  surface: '#151A21',
  surface2: '#1F2630',
  hairline: 'rgba(224,236,238,0.07)',
  hairlineStrong: 'rgba(224,236,238,0.12)',

  // text
  text: '#E9EEF0',
  muted: '#93A0A6',
  faint: 'rgba(147,160,166,0.55)',

  // accent — Symbion bioluminescent teal
  teal: '#3DE0C8',
  tealDim: 'rgba(61,224,200,0.14)',
  tealEdge: 'rgba(61,224,200,0.36)',

  // semantic
  red: '#E5484D',
  green: '#3DDC84',
  amber: '#F5A623',

  // legacy aliases (kept so existing imports keep compiling)
  panel: '#151A21',
  panel2: '#1F2630',
  accent: '#3DE0C8',
  accentDim: 'rgba(61,224,200,0.14)',
  danger: '#E5484D',
  ok: '#3DDC84',
  warn: '#F5A623',
  border: 'rgba(224,236,238,0.07)',
} as const;

// Aliases for design naming.
export const A = colors;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
  // 4-step grid step names for explicit access
  s4: 4,
  s8: 8,
  s12: 12,
  s16: 16,
  s20: 20,
  s24: 24,
  s32: 32,
} as const;

export const radii = {
  rCtrl: 12,
  rCard: 16,
  rSheet: 24,
  rPill: 999,
} as const;

// Legacy radius alias (some existing components import this).
export const radius = {
  rCtrl: 12,
  rCard: 16,
  rSheet: 24,
  rPill: 999,
  pill: 999,
  card: 16,
  control: 12,
  sm: 8,
} as const;

// Type scale objects matching the design's t12..t28.
export const t12 = { fontSize: 12, lineHeight: 16 } as const;
export const t13 = { fontSize: 13, lineHeight: 18 } as const;
export const t15 = { fontSize: 15, lineHeight: 22 } as const;
export const t18 = { fontSize: 18, lineHeight: 24 } as const;
export const t22 = { fontSize: 22, lineHeight: 28 } as const;
export const t28 = { fontSize: 28, lineHeight: 34 } as const;

export const typeScale = { t12, t13, t15, t18, t22, t28 } as const;

// Font family constants — set after expo-font loads them.
// Falls back to system fonts so the app still renders during the loader.
export const font = {
  sans: Platform.select({ ios: 'System', android: 'sans-serif', default: 'System' }) as string,
  sansMedium: 'Inter_500Medium',
  sansSemi: 'Inter_600SemiBold',
  sansBold: 'Inter_700Bold',
  sansReg: 'Inter_400Regular',
  mono: 'JetBrainsMono_400Regular',
  monoMed: 'JetBrainsMono_500Medium',
} as const;

// Mono font family alias. Falls back to system mono until JetBrains loads.
export const mono = Platform.select({
  ios: 'Menlo',
  android: 'monospace',
  default: 'monospace',
}) as string;

// Legacy `type` object kept for old imports.
export const type = {
  display: { fontSize: 28, fontWeight: '600' as const, color: colors.text, letterSpacing: -0.5 },
  h1: { fontSize: 22, fontWeight: '600' as const, color: colors.text, letterSpacing: -0.3 },
  h2: { fontSize: 18, fontWeight: '600' as const, color: colors.text },
  body: { fontSize: 15, fontWeight: '400' as const, color: colors.text },
  bodyMuted: { fontSize: 15, fontWeight: '400' as const, color: colors.muted },
  caption: { fontSize: 12, fontWeight: '500' as const, color: colors.muted },
  label: { fontSize: 13, fontWeight: '600' as const, color: colors.text },
} as const;

export const shadow = {
  card: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.18,
    shadowRadius: 28,
    elevation: 4,
  },
  estop: {
    shadowColor: '#E5484D',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.35,
    shadowRadius: 30,
    elevation: 8,
  },
  modal: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 30 },
    shadowOpacity: 0.55,
    shadowRadius: 80,
    elevation: 24,
  },
} as const;

// Common kicker text style (uppercase, tracked).
export const kickerStyle = {
  fontSize: 12,
  lineHeight: 16,
  letterSpacing: 1.7,
  textTransform: 'uppercase' as const,
  color: colors.muted,
  fontWeight: '500' as const,
};
