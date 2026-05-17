// Card primitive — surface bg + hairline border + soft float shadow.

import React from 'react';
import { StyleSheet, View, type ViewStyle, type StyleProp } from 'react-native';
import { colors, radii, shadow } from '../theme/tokens';

interface Props {
  children: React.ReactNode;
  padding?: number;
  style?: StyleProp<ViewStyle>;
}

export const Card: React.FC<Props> = ({ children, padding = 16, style }) => (
  <View style={[styles.card, shadow.card, { padding }, style]}>
    {children}
  </View>
);

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radii.rCard,
    borderWidth: 1,
    borderColor: colors.hairline,
  },
});

export default Card;
