import React, { useEffect } from 'react';
import { NavigationContainer, DefaultTheme, DarkTheme } from '@react-navigation/native';
import * as ExpoSplashScreen from 'expo-splash-screen';
import useAuthStore from '../store/authStore';
import useWishlistStore from '../store/wishlistStore';
import useTheme from '../hooks/useTheme';
import AuthNavigator from './AuthNavigator';
import MainNavigator from './MainNavigator';
import ArtistNavigator from './ArtistNavigator';
import SplashScreen from '../screens/auth/SplashScreen';
import AppAlertModal from '../components/ui/AppAlertModal';

const AppNavigator = () => {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const user = useAuthStore((s) => s.user);
  const isInitialized = useAuthStore((s) => s.isInitialized);
  const initialize = useAuthStore((s) => s.initialize);
  const loadWishlist = useWishlistStore((s) => s.loadWishlist);
  const { theme, isDark } = useTheme();

  useEffect(() => {
    ExpoSplashScreen.hideAsync().catch(() => {});
    initialize();
    loadWishlist();
  }, []);

  useEffect(() => {
    if (isInitialized) {
      ExpoSplashScreen.hideAsync().catch(() => {});
    }
  }, [isInitialized]);

  const baseTheme = isDark ? DarkTheme : DefaultTheme;
  const navTheme = {
    ...baseTheme,
    colors: {
      ...baseTheme.colors,
      primary: theme.colors.primary,
      background: theme.colors.background,
      card: theme.colors.surface,
      text: theme.colors.textPrimary,
      border: theme.colors.border,
      notification: theme.colors.primary,
    },
  };

  if (!isInitialized) {
    return <SplashScreen />;
  }

  return (
    <NavigationContainer theme={navTheme}>
      {!isAuthenticated ? (
        <AuthNavigator />
      ) : user?.role === 'artist' ? (
        <ArtistNavigator />
      ) : (
        <MainNavigator />
      )}
      <AppAlertModal />
    </NavigationContainer>
  );
};

export default AppNavigator;
