// Btn — primary / secondary / ghost / danger button.
// Primary = teal pill, dark text. Secondary = transparent + hairline border.
// Optional leading icon. Fires haptic on press when settings allow.

import React, { useCallback } from 'react';
import { Pressable, StyleSheet, Text, View, type ViewStyle, type StyleProp } from 'react-native';
import * as Haptics from 'expo-haptics';
import { colors, radii } from '../theme/tokens';
import { Ico, type IcoName } from './icons/Ico';
import { useSettingsStore } from '../store/settingsStore';

export type BtnVariant = 'primary' | 'secondary' | 'ghost' | 'danger';

interface Props {
  variant?: BtnVariant;
  children: React.ReactNode;
  icon?: IcoName;
  full?: boolean;
  small?: boolean;
  onPress?: () => void;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
}

export const Btn: React.FC<Props> = ({
  variant = 'primary',
  children,
  icon,
  full = false,
  small = false,
  onPress,
  disabled = false,
  style,
}) => {
  const hapticsOn = useSettingsStore((s) => s.haptics);

  const handle = useCallback(() => {
    if (disabled || !onPress) return;
    if (hapticsOn) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => undefined);
    }
    onPress();
  }, [disabled, hapticsOn, onPress]);

  const isPrimary = variant === 'primary';
  const isDanger = variant === 'danger';
  const isGhost = variant === 'ghost';

  const bg = isPrimary
    ? colors.teal
    : isDanger
      ? colors.red
      : 'transparent';
  const fg = isPrimary || isDanger ? '#0A1416' : colors.text;
  const fgDanger = isDanger ? '#fff' : fg;
  const border = !isPrimary && !isDanger && !isGhost ? colors.hairlineStrong : 'transparent';

  return (
    <Pressable
      onPress={handle}
      disabled={disabled}
      style={({ pressed }) => [
        styles.base,
        small ? styles.small : styles.tall,
        full && { alignSelf: 'stretch' },
        { backgroundColor: bg, borderColor: border },
        pressed && styles.pressed,
        disabled && styles.disabled,
        style,
      ]}
    >
      {icon ? (
        <View style={{ marginRight: 8 }}>
          <Ico
            name={icon}
            size={small ? 14 : 16}
            color={isDanger ? '#fff' : isPrimary ? '#0A1416' : colors.text}
            stroke={1.8}
          />
        </View>
      ) : null}
      <Text
        style={[
          styles.label,
          small ? styles.labelSm : styles.labelMd,
          isPrimary && { color: '#0A1416', fontWeight: '600' },
          isDanger && { color: '#fff', fontWeight: '600' },
          !isPrimary && !isDanger && { color: colors.text, fontWeight: '500' },
        ]}
      >
        {children}
      </Text>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  base: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radii.rCtrl,
    borderWidth: 1,
  },
  tall: { height: 44, paddingHorizontal: 18 },
  small: { height: 36, paddingHorizontal: 14 },
  pressed: { opacity: 0.85, transform: [{ scale: 0.98 }] },
  disabled: { opacity: 0.5 },
  label: { textAlign: 'center' },
  labelMd: { fontSize: 15, lineHeight: 22 },
  labelSm: { fontSize: 13, lineHeight: 18 },
});

export default Btn;
