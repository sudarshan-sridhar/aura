// Root navigation. Drawer wraps the tab navigator. Tabs use custom <TabBar>
// (Ico icons). Push stack hosts Chat, Manual, and FeatureDetail.

import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createDrawerNavigator } from '@react-navigation/drawer';
import { HomeScreen } from '../screens/HomeScreen';
import { FeaturesScreen } from '../screens/FeaturesScreen';
import { CameraScreen } from '../screens/CameraScreen';
import { SessionsScreen } from '../screens/SessionsScreen';
import { SettingsScreen } from '../screens/SettingsScreen';
import { ChatScreen } from '../screens/ChatScreen';
import { ManualControlScreen } from '../screens/ManualControlScreen';
import { FeatureDetailScreen } from '../screens/FeatureDetailScreen';
import { DrawerContent } from './DrawerContent';
import { TabBar } from '../components/TabBar';
import { colors } from '../theme/tokens';
import type { FeatureId } from '../data/features';

export type RootStackParamList = {
  Tabs: undefined;
  Chat: { robotName?: string; sessionId?: string; starter?: string };
  Manual: { robotName?: string };
  FeatureDetail: { id: FeatureId };
};

export type TabParamList = {
  Home: undefined;
  Features: undefined;
  Camera: undefined;
  Sessions: undefined;
  Settings: undefined;
};

export type DrawerParamList = {
  Main: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();
const Tabs = createBottomTabNavigator<TabParamList>();
const Drawer = createDrawerNavigator<DrawerParamList>();

const TabsNavigator: React.FC = () => (
  <Tabs.Navigator
    initialRouteName="Home"
    screenOptions={{ headerShown: false }}
    tabBar={(props) => <TabBar {...props} />}
  >
    <Tabs.Screen name="Home" component={HomeScreen} />
    <Tabs.Screen name="Features" component={FeaturesScreen} />
    <Tabs.Screen name="Camera" component={CameraScreen} />
    <Tabs.Screen name="Sessions" component={SessionsScreen} />
    <Tabs.Screen name="Settings" component={SettingsScreen} />
  </Tabs.Navigator>
);

const DrawerNavigator: React.FC = () => (
  <Drawer.Navigator
    drawerContent={(props) => <DrawerContent {...props} />}
    screenOptions={{
      headerShown: false,
      drawerStyle: { backgroundColor: colors.bg, width: 318 },
      drawerType: 'slide',
      overlayColor: 'rgba(0,0,0,0.45)',
    }}
  >
    <Drawer.Screen name="Main" component={TabsNavigator} />
  </Drawer.Navigator>
);

export const RootNavigator: React.FC = () => (
  <Stack.Navigator
    screenOptions={{
      headerShown: false,
      contentStyle: { backgroundColor: colors.bg },
    }}
  >
    <Stack.Screen name="Tabs" component={DrawerNavigator} />
    <Stack.Screen name="Chat" component={ChatScreen} />
    <Stack.Screen name="Manual" component={ManualControlScreen} />
    <Stack.Screen name="FeatureDetail" component={FeatureDetailScreen} />
  </Stack.Navigator>
);
