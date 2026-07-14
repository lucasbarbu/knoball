import React from 'react';
import { Text } from 'react-native';
import { NavigationContainer, DarkTheme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useAuth } from '../context/AuthContext';
import { colors } from '../theme/colors';
import { fonts } from '../theme/typography';
import { LoadingState } from '../components/ui';

import { WelcomeScreen } from '../screens/auth/WelcomeScreen';
import { SignInScreen } from '../screens/auth/SignInScreen';
import { SignUpScreen } from '../screens/auth/SignUpScreen';
import { OnboardingScreen } from '../screens/auth/OnboardingScreen';

import { DailyQuizHomeScreen } from '../screens/daily/DailyQuizHomeScreen';
import { DailyQuizPlayScreen } from '../screens/daily/DailyQuizPlayScreen';
import { DailyQuizResultScreen } from '../screens/daily/DailyQuizResultScreen';
import { OfficialRulesScreen } from '../screens/daily/OfficialRulesScreen';

import { DuelsHomeScreen } from '../screens/duels/DuelsHomeScreen';
import { DuelPlayScreen } from '../screens/duels/DuelPlayScreen';
import { DuelResultScreen } from '../screens/duels/DuelResultScreen';
import { InviteFriendScreen } from '../screens/duels/InviteFriendScreen';

import { LeaderboardScreen } from '../screens/leaderboard/LeaderboardScreen';
import { ProfileScreen } from '../screens/profile/ProfileScreen';

import type {
  AuthStackParamList,
  DailyStackParamList,
  DuelsStackParamList,
  MainTabParamList,
  RootStackParamList,
} from './types';

const RootStack = createNativeStackNavigator<RootStackParamList>();
const AuthStack = createNativeStackNavigator<AuthStackParamList>();
const DailyStack = createNativeStackNavigator<DailyStackParamList>();
const DuelsStack = createNativeStackNavigator<DuelsStackParamList>();
const Tab = createBottomTabNavigator<MainTabParamList>();

const navTheme = {
  ...DarkTheme,
  colors: {
    ...DarkTheme.colors,
    background: colors.navyDeep,
    card: colors.navy,
    primary: colors.turfBright,
    text: colors.chalk,
    border: colors.line,
  },
};

function TabIcon({ label, focused }: { label: string; focused: boolean }) {
  const icons: Record<string, string> = {
    Daily: '◆',
    Duels: '⚔',
    Leaderboard: '▣',
    Profile: '●',
  };
  return (
    <Text style={{ color: focused ? colors.turfBright : colors.mute, fontSize: 16 }}>
      {icons[label] ?? '·'}
    </Text>
  );
}

function AuthNavigator() {
  const { needsOnboarding, user } = useAuth();
  return (
    <AuthStack.Navigator screenOptions={{ headerShown: false }}>
      {!user ? (
        <>
          <AuthStack.Screen name="Welcome" component={WelcomeScreen} />
          <AuthStack.Screen name="SignIn" component={SignInScreen} />
          <AuthStack.Screen name="SignUp" component={SignUpScreen} />
        </>
      ) : needsOnboarding ? (
        <AuthStack.Screen name="Onboarding" component={OnboardingScreen} />
      ) : null}
    </AuthStack.Navigator>
  );
}

function DailyNavigator() {
  return (
    <DailyStack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: colors.navy },
        headerTintColor: colors.chalk,
        headerTitleStyle: { fontFamily: fonts.bodyBold },
      }}
    >
      <DailyStack.Screen
        name="DailyHome"
        component={DailyQuizHomeScreen}
        options={{ title: 'Daily Quiz', headerShown: false }}
      />
      <DailyStack.Screen
        name="DailyPlay"
        component={DailyQuizPlayScreen}
        options={{ title: 'Today\'s Quiz', headerBackTitle: 'Back' }}
      />
      <DailyStack.Screen
        name="DailyResult"
        component={DailyQuizResultScreen}
        options={{ title: 'Results', headerBackVisible: false }}
      />
      <DailyStack.Screen
        name="OfficialRules"
        component={OfficialRulesScreen}
        options={{ title: 'Official Rules' }}
      />
    </DailyStack.Navigator>
  );
}

function DuelsNavigator() {
  return (
    <DuelsStack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: colors.duelNight },
        headerTintColor: colors.chalk,
        headerTitleStyle: { fontFamily: fonts.bodyBold },
      }}
    >
      <DuelsStack.Screen
        name="DuelsHome"
        component={DuelsHomeScreen}
        options={{ headerShown: false }}
      />
      <DuelsStack.Screen name="DuelPlay" component={DuelPlayScreen} options={{ title: 'Duel' }} />
      <DuelsStack.Screen
        name="DuelResult"
        component={DuelResultScreen}
        options={{ title: 'Duel Result', headerBackVisible: false }}
      />
      <DuelsStack.Screen
        name="InviteFriend"
        component={InviteFriendScreen}
        options={{ title: 'Challenge Friend' }}
      />
    </DuelsStack.Navigator>
  );
}

function MainTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarStyle: {
          backgroundColor: colors.navy,
          borderTopColor: colors.line,
          height: 64,
          paddingBottom: 8,
          paddingTop: 8,
        },
        tabBarActiveTintColor: colors.turfBright,
        tabBarInactiveTintColor: colors.mute,
        tabBarLabelStyle: { fontFamily: fonts.bodyMedium, fontSize: 11 },
        tabBarIcon: ({ focused }) => <TabIcon label={route.name} focused={focused} />,
      })}
    >
      <Tab.Screen name="Daily" component={DailyNavigator} />
      <Tab.Screen name="Duels" component={DuelsNavigator} />
      <Tab.Screen name="Leaderboard" component={LeaderboardScreen} />
      <Tab.Screen name="Profile" component={ProfileScreen} />
    </Tab.Navigator>
  );
}

export function RootNavigator() {
  const { user, loading, needsOnboarding } = useAuth();

  if (loading) {
    return <LoadingState label="Loading Knoball…" />;
  }

  const authed = !!user && !needsOnboarding;

  return (
    <NavigationContainer theme={navTheme}>
      <RootStack.Navigator screenOptions={{ headerShown: false }}>
        {authed ? (
          <RootStack.Screen name="Main" component={MainTabs} />
        ) : (
          <RootStack.Screen name="Auth" component={AuthNavigator} />
        )}
      </RootStack.Navigator>
    </NavigationContainer>
  );
}
