// Bottom tab bar — custom Ico icons + teal dot for the active tab.
// Drop-in replacement for the default <BottomTabBar>.

import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors } from '../theme/tokens';
import { Ico, type IcoName } from './icons/Ico';

const TAB_META: Record<string, { icon: IcoName; label: string }> = {
  Home: { icon: 'home', label: 'Home' },
  Features: { icon: 'sparkle', label: 'Features' },
  Camera: { icon: 'camera', label: 'Camera' },
  Sessions: { icon: 'list', label: 'Sessions' },
  Settings: { icon: 'gear', label: 'Settings' },
};

export const TabBar: React.FC<BottomTabBarProps> = ({ state, navigation }) => {
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.bar, { paddingBottom: Math.max(insets.bottom, 8) }]}>
      {state.routes.map((route, index) => {
        const meta = TAB_META[route.name] ?? { icon: 'chip', label: route.name };
        const focused = state.index === index;
        return (
          <Pressable
            key={route.key}
            onPress={() => {
              const event = navigation.emit({
                type: 'tabPress',
                target: route.key,
                canPreventDefault: true,
              });
              if (!focused && !event.defaultPrevented) {
                navigation.navigate(route.name as never);
              }
            }}
            style={styles.cell}
          >
            <Ico
              name={meta.icon}
              size={24}
              color={focused ? colors.text : colors.muted}
              stroke={focused ? 1.8 : 1.55}
            />
            <Text style={[styles.label, { color: focused ? colors.text : colors.muted }]}>
              {meta.label}
            </Text>
            <View
              style={[
                styles.dot,
                {
                  backgroundColor: focused ? colors.teal : 'transparent',
                  shadowColor: focused ? colors.teal : 'transparent',
                },
              ]}
            />
          </Pressable>
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    backgroundColor: colors.bg,
    borderTopWidth: 1,
    borderTopColor: colors.hairline,
    paddingTop: 8,
  },
  cell: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    minHeight: 56,
  },
  label: {
    fontSize: 10.5,
    lineHeight: 12,
    fontWeight: '500',
  },
  dot: {
    width: 4, height: 4, borderRadius: 2,
    shadowOpacity: 0.6,
    shadowRadius: 4,
    marginTop: -1,
  },
});

export default TabBar;
