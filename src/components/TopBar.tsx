// Symbion TopBar — hamburger (or back) / center wordmark or title / right glyphs.
// Uses safe-area inset for the top so the bar drops below the status bar.

import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import type { DrawerNavigationProp } from '@react-navigation/drawer';
import { colors } from '../theme/tokens';
import { Ico, type IcoName } from './icons/Ico';
import { Wordmark } from './Wordmark';

interface Props {
  center?: 'wordmark' | 'title';
  title?: string;
  right?: IcoName[];
  back?: boolean;
  onBack?: () => void;
  onMenu?: () => void;
  onRightPress?: (name: IcoName) => void;
}

export const TopBar: React.FC<Props> = ({
  center = 'wordmark',
  title,
  right = ['search', 'bell'],
  back = false,
  onBack,
  onMenu,
  onRightPress,
}) => {
  const insets = useSafeAreaInsets();
  // Drawer nav may not exist for pushed screens — guard with try/catch.
  const nav = useNavigation<DrawerNavigationProp<Record<string, undefined>>>();

  const handleLeft = () => {
    if (back) { (onBack ?? nav.goBack)(); return; }
    if (onMenu) { onMenu(); return; }
    // openDrawer only exists on drawer-aware screens. Guard at runtime.
    const anyNav = nav as unknown as { openDrawer?: () => void };
    anyNav.openDrawer?.();
  };

  return (
    <View style={[styles.bar, { paddingTop: insets.top || 12 }]}>
      <Pressable style={styles.side} onPress={handleLeft} hitSlop={8}>
        <Ico name={back ? 'back' : 'menu'} size={22} color={colors.text} />
      </Pressable>

      <View style={styles.center}>
        {center === 'wordmark'
          ? <Wordmark size={20} />
          : <Text style={styles.title}>{title}</Text>}
      </View>

      <View style={styles.rightWrap}>
        {right.map((r) => (
          <Pressable
            key={r}
            onPress={() => onRightPress?.(r)}
            hitSlop={8}
            style={{ paddingHorizontal: 4 }}
          >
            <Ico name={r} size={20} color={colors.muted} />
          </Pressable>
        ))}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  bar: {
    height: 56 + 0, // content height; insets.top added at runtime
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'flex-end',
    paddingBottom: 6,
  },
  side: {
    width: 44, height: 44,
    alignItems: 'flex-start',
    justifyContent: 'center',
  },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', height: 44 },
  rightWrap: {
    width: 60, height: 44,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: 6,
  },
  title: { color: colors.text, fontSize: 15, fontWeight: '600' },
});

export default TopBar;
