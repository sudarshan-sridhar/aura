// Button — primary / secondary / ghost variants, two sizes.

import React from 'react';
import { Pressable, StyleSheet, Text, View, type ViewStyle } from 'react-native';
import { colors, radius } from '../theme/tokens';
import { Icon, type IconName } from './Icon';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';
export type ButtonSize = 'default' | 'small';

interface Props {
  label: string;
  onPress?: () => void;
  variant?: ButtonVariant;
  size?: ButtonSize;
  icon?: IconName;
  full?: boolean;
  disabled?: boolean;
  style?: ViewStyle;
}

export const Button: React.FC<Props> = ({
  label,
  onPress,
  variant = 'primary',
  size = 'default',
  icon,
  full = false,
  disabled = false,
  style,
}) => {
  const isSmall = size === 'small';
  const height = isSmall ? 36 : 44;
  const padH = isSmall ? 14 : 18;
  const fontSize = isSmall ? 13 : 15;
  const iconSize = isSmall ? 14 : 16;

  let bg: string = 'transparent';
  let fg: string = colors.text;
  let borderColor: string = 'transparent';
  let borderWidth = 0;
  let weight: '500' | '600' = '500';

  if (variant === 'primary') {
    bg = colors.teal;
    fg = '#0A1416';
    weight = '600';
  } else if (variant === 'danger') {
    bg = colors.red;
    fg = '#FFFFFF';
    weight = '600';
  } else if (variant === 'secondary') {
    bg = 'transparent';
    fg = colors.text;
    borderColor = colors.hairlineStrong;
    borderWidth = 1;
  } else {
    // ghost
    bg = 'transparent';
    fg = colors.text;
  }

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [
        styles.base,
        {
          height,
          paddingHorizontal: padH,
          backgroundColor: bg,
          borderColor,
          borderWidth,
          borderRadius: radius.rCtrl,
          opacity: disabled ? 0.5 : pressed ? 0.85 : 1,
          width: full ? '100%' : undefined,
          transform: pressed ? [{ scale: 0.98 }] : undefined,
        },
        style,
      ]}
    >
      <View style={styles.inner}>
        {icon ? <Icon name={icon} size={iconSize} color={fg} stroke={1.8} /> : null}
        <Text style={{ color: fg, fontSize, fontWeight: weight }}>{label}</Text>
      </View>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  base: { alignItems: 'center', justifyContent: 'center' },
  inner: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
});
