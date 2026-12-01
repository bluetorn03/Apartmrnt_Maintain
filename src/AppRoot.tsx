import React from 'react';
import { Platform, StatusBar, StyleSheet, View } from 'react-native';
import { NavigationContainer, DefaultTheme, DarkTheme } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { useAppTheme } from './theme';
import { useStore } from './store/store';
import { LoginScreen } from './screens/LoginScreen';
import { HomeScreen } from './screens/HomeScreen';
import { InvoicesScreen } from './screens/InvoicesScreen';
import { InvoiceDetailScreen } from './screens/InvoiceDetailScreen';
import { HelpdeskScreen } from './screens/HelpdeskScreen';
import { TicketDetailScreen } from './screens/TicketDetailScreen';
import { RemindersScreen } from './screens/RemindersScreen';
import { AdminLedgerScreen } from './screens/AdminLedgerScreen';
import { AdminVerificationsScreen } from './screens/AdminVerificationsScreen';
import { ProfileScreen } from './screens/ProfileScreen';
import { Ionicons } from '@expo/vector-icons';
import type { RootStackParamList, TabParamList } from './navigation-types';

const Tab = createBottomTabNavigator<TabParamList>();
const Stack = createNativeStackNavigator<RootStackParamList>();

function TabIcon(name: keyof typeof Ionicons.glyphMap, color: string, size: number) {
  return <Ionicons name={name} color={color} size={size} />;
}

function MainTabs() {
  const theme = useAppTheme();
  const { user } = useStore();
  const isAdmin = user?.role === 'admin';

  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: theme.primary,
        tabBarInactiveTintColor: theme.textMuted,
        tabBarStyle: {
          backgroundColor: theme.surface,
          borderTopColor: theme.border,
          height: Platform.OS === 'ios' ? 88 : 64,
          paddingTop: 6,
        },
        tabBarLabelStyle: { fontSize: 11, fontWeight: '600' },
        sceneStyle: { backgroundColor: theme.background },
      }}
    >
      <Tab.Screen
        name="Home"
        component={HomeScreen}
        options={{
          tabBarIcon: ({ color, size }) => TabIcon('home', color, size),
        }}
      />
      <Tab.Screen
        name="Invoices"
        component={InvoicesScreen}
        options={{
          tabBarIcon: ({ color, size }) => TabIcon('receipt-outline', color, size),
        }}
      />
      {isAdmin ? (
        <Tab.Screen
          name="Admin"
          component={AdminLedgerScreen}
          options={{
            tabBarIcon: ({ color, size }) => TabIcon('shield-checkmark-outline', color, size),
          }}
        />
      ) : null}
      <Tab.Screen
        name="Help"
        component={HelpdeskScreen}
        options={{
          tabBarIcon: ({ color, size }) => TabIcon('construct-outline', color, size),
        }}
      />
      <Tab.Screen
        name="Profile"
        component={ProfileScreen}
        options={{
          tabBarIcon: ({ color, size }) => TabIcon('person-circle-outline', color, size),
        }}
      />
    </Tab.Navigator>
  );
}

export default function AppRoot() {
  const theme = useAppTheme();
  const { stage } = useStore();

  const navTheme = theme.isDark
    ? {
        ...DarkTheme,
        colors: {
          ...DarkTheme.colors,
          background: theme.background,
          card: theme.surface,
          text: theme.textPrimary,
          border: theme.border,
          primary: theme.primary,
          notification: theme.primary,
        },
      }
    : {
        ...DefaultTheme,
        colors: {
          ...DefaultTheme.colors,
          background: theme.background,
          card: theme.surface,
          text: theme.textPrimary,
          border: theme.border,
          primary: theme.primary,
          notification: theme.primary,
        },
      };

  if (stage === 'loading') {
    return <View style={[styles.splash, { backgroundColor: theme.background }]} />;
  }

  return (
    <SafeAreaProvider>
      <StatusBar barStyle={theme.isDark ? 'light-content' : 'dark-content'} />
      <NavigationContainer theme={navTheme}>
        <Stack.Navigator screenOptions={{ headerShown: false }}>
          {stage === 'signedOut' ? (
            <Stack.Screen name="Login" component={LoginScreen} />
          ) : (
            <>
              <Stack.Screen name="Main" component={MainTabs} />
              <Stack.Screen name="InvoiceDetail" component={InvoiceDetailScreen} />
              <Stack.Screen name="TicketDetail" component={TicketDetailScreen} />
              <Stack.Screen name="AdminVerifications" component={AdminVerificationsScreen} />
              <Stack.Screen name="Reminders" component={RemindersScreen} />
            </>
          )}
        </Stack.Navigator>
      </NavigationContainer>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  splash: { flex: 1 },
});
