// Symbion wordmark — spaced uppercase. Used in TopBar center and Drawer header.

import React from 'react';
import { Text } from 'react-native';
import { colors } from '../theme/tokens';

interface Props {
  size?: number;
  color?: string;
}

export const Wordmark: React.FC<Props> = ({ size = 14, color = colors.text }) => (
  <Text
    style={{
      fontSize: size,
      fontWeight: '600',
      color,
      letterSpacing: size * 0.22,
      paddingLeft: size * 0.22,
    }}
  >
    SYMBION
  </Text>
);

export default Wordmark;
