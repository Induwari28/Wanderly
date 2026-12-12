import React from 'react';
import { NavigationContainer, DefaultTheme, DarkTheme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { useAppSelector } from '../app/hooks';
import { LoginScreen } from '../features/auth/LoginScreen';
import { RegisterScreen } from '../features/auth/RegisterScreen';
import { WelcomeScreen } from '../features/auth/WelcomeScreen';
import { CountryDetailScreen } from '../features/countries/CountryDetailScreen';
import { CountryListScreen } from '../features/countries/CountryListScreen';
import { FavouritesScreen } from '../features/favourites/FavouritesScreen';
import { JournalHomeScreen } from '../features/journal/JournalHomeScreen';
import { NoteEditorScreen } from '../features/journal/NoteEditorScreen';
import { SettingsScreen } from '../features/settings/SettingsScreen';
import { useAppTheme } from '../theme/useAppTheme';
import {
  AuthStackParamList,
  ExploreStackParamList,
  FavouritesStackParamList,
  JournalStackParamList,
  RootTabParamList,
} from './types';

const AuthStack = createNativeStackNavigator<AuthStackParamList>();
const ExploreStack = createNativeStackNavigator<ExploreStackParamList>();
const FavouritesStack = createNativeStackNavigator<FavouritesStackParamList>();
const JournalStack = createNativeStackNavigator<JournalStackParamList>();
const Tab = createBottomTabNavigator<RootTabParamList>();

const AuthNavigator: React.FC = () => (
  <AuthStack.Navigator screenOptions={{ headerShown: false }}>
    <AuthStack.Screen name="Welcome" component={WelcomeScreen} />
    <AuthStack.Screen name="Login" component={LoginScreen} />
    <AuthStack.Screen name="Register" component={RegisterScreen} />
  </AuthStack.Navigator>
);

const ExploreNavigator: React.FC = () => (
  <ExploreStack.Navigator screenOptions={{ headerShown: false }}>
    <ExploreStack.Screen name="CountryList" component={CountryListScreen} />
    <ExploreStack.Screen name="CountryDetail" component={CountryDetailScreen} />
    <ExploreStack.Screen name="NoteEditor" component={NoteEditorScreen} />
  </ExploreStack.Navigator>
);

const FavouritesNavigator: React.FC = () => (
  <FavouritesStack.Navigator screenOptions={{ headerShown: false }}>
    <FavouritesStack.Screen name="FavouritesHome" component={FavouritesScreen} />
    <FavouritesStack.Screen name="CountryDetail" component={CountryDetailScreen} />
    <FavouritesStack.Screen name="NoteEditor" component={NoteEditorScreen} />
  </FavouritesStack.Navigator>
);

const JournalNavigator: React.FC = () => (
  <JournalStack.Navigator screenOptions={{ headerShown: false }}>
    <JournalStack.Screen name="JournalHome" component={JournalHomeScreen} />
    <JournalStack.Screen name="CountryDetail" component={CountryDetailScreen} />
    <JournalStack.Screen name="NoteEditor" component={NoteEditorScreen} />
  </JournalStack.Navigator>
);

export const RootNavigator: React.FC = () => {
  const { colors, isDark } = useAppTheme();
  const user = useAppSelector((state) => state.auth.user);

  const navTheme = {
    ...(isDark ? DarkTheme : DefaultTheme),
    colors: {
      ...(isDark ? DarkTheme.colors : DefaultTheme.colors),
      background: colors.background,
      card: colors.surface,
      text: colors.text,
      border: colors.border,
      primary: colors.primary,
    },
  };

  return (
    <NavigationContainer theme={navTheme}>
      {!user ? (
        <AuthNavigator />
      ) : (
        <Tab.Navigator
          screenOptions={({ route }) => ({
            headerShown: false,
            tabBarActiveTintColor: colors.primary,
            tabBarInactiveTintColor: colors.textMuted,
            tabBarStyle: {
              backgroundColor: colors.surface,
              borderTopColor: colors.border,
              minHeight: 64,
              paddingBottom: 8,
              paddingTop: 6,
            },
            tabBarLabelStyle: {
              fontSize: 11,
              fontWeight: '700',
              marginBottom: 2,
            },
            tabBarIcon: ({ focused, color, size }) => {
              let iconName: keyof typeof Ionicons.glyphMap = 'compass-outline';
              if (route.name === 'ExploreTab') {
                iconName = focused ? 'compass' : 'compass-outline';
              } else if (route.name === 'FavouritesTab') {
                iconName = focused ? 'bookmark' : 'bookmark-outline';
              } else if (route.name === 'JournalTab') {
                iconName = focused ? 'journal' : 'journal-outline';
              } else if (route.name === 'SettingsTab') {
                iconName = focused ? 'settings' : 'settings-outline';
              }
              return <Ionicons name={iconName} size={size} color={color} />;
            },
          })}
        >
          <Tab.Screen
            name="ExploreTab"
            component={ExploreNavigator}
            options={{ title: 'Explore' }}
          />
          <Tab.Screen
            name="FavouritesTab"
            component={FavouritesNavigator}
            options={{ title: 'Passport' }}
          />
          <Tab.Screen
            name="JournalTab"
            component={JournalNavigator}
            options={{ title: 'Scrapbook' }}
          />
          <Tab.Screen
            name="SettingsTab"
            component={SettingsScreen}
            options={{ title: 'Settings' }}
          />
        </Tab.Navigator>
      )}
    </NavigationContainer>
  );
};