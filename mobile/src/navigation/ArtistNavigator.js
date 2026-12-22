import React, { useEffect, useState } from 'react';
import { View, ActivityIndicator, Text } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import ArtistDashboardScreen from '../screens/artist/ArtistDashboardScreen';
import ArtistShowsScreen from '../screens/artist/ArtistShowsScreen';
import ArtistProfileScreen from '../screens/artist/ArtistProfileScreen';
import ArtistSetupScreen from '../screens/artist/ArtistSetupScreen';
import useTheme from '../hooks/useTheme';
import artistService from '../services/artist.service';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

const ArtistTabs = () => {
  const { theme } = useTheme();
  const { colors } = theme;
  const insets = useSafeAreaInsets();

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textTertiary,
        tabBarStyle: {
          backgroundColor: colors.surface,
          borderTopColor: colors.border,
          height: 62 + insets.bottom,
          paddingBottom: Math.max(8, insets.bottom),
          paddingTop: 6,
        },
        tabBarIcon: ({ color, size }) => {
          let iconName = 'grid';
          if (route.name === 'ArtistDashboard') iconName = 'stats-chart';
          else if (route.name === 'ArtistShows') iconName = 'calendar';
          else if (route.name === 'ArtistProfile') iconName = 'person-circle';
          return <Ionicons name={iconName} size={size} color={color} />;
        },
      })}
    >
      <Tab.Screen
        name="ArtistDashboard"
        component={ArtistDashboardScreen}
        options={{ tabBarLabel: 'Dashboard' }}
      />
      <Tab.Screen
        name="ArtistShows"
        component={ArtistShowsScreen}
        options={{ tabBarLabel: 'Shows' }}
      />
      <Tab.Screen
        name="ArtistProfile"
        component={ArtistProfileScreen}
        options={{ tabBarLabel: 'Profile' }}
      />
    </Tab.Navigator>
  );
};

const ArtistNavigator = () => {
  const { theme } = useTheme();
  const { colors } = theme;
  const [initialRoute, setInitialRoute] = useState(null);
  const [artistProfile, setArtistProfile] = useState(null);

  useEffect(() => {
    artistService
      .getMyProfile()
      .then((profile) => {
        setArtistProfile(profile);
        setInitialRoute(profile?.isProfileComplete ? 'ArtistTabs' : 'ArtistSetup');
      })
      .catch(() => setInitialRoute('ArtistSetup'));
  }, []);

  if (!initialRoute) {
    return (
      <View
        style={{
          flex: 1,
          backgroundColor: colors.background,
          alignItems: 'center',
          justifyContent: 'center',
          gap: 10,
        }}
      >
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={{ color: colors.textSecondary, fontSize: 13 }}>
          Loading Artist Studio...
        </Text>
      </View>
    );
  }

  return (
    <Stack.Navigator
      initialRouteName={initialRoute}
      screenOptions={{ headerShown: false }}
    >
      <Stack.Screen name="ArtistTabs" component={ArtistTabs} />
      <Stack.Screen
        name="ArtistSetup"
        component={ArtistSetupScreen}
        initialParams={{ artist: artistProfile }}
      />
    </Stack.Navigator>
  );
};

export default ArtistNavigator;

