import React, { useEffect, useRef, useState } from 'react';
import { View, TouchableOpacity, Animated, Easing, Keyboard, Platform, StyleSheet } from 'react-native';
import { getFocusedRouteNameFromRoute } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import useTheme from '../hooks/useTheme';

import HomeScreen from '../screens/home/HomeScreen';
import MyBookingsScreen from '../screens/mybookings/MyBookingsScreen';
import BookingDetailScreen from '../screens/mybookings/BookingDetailScreen';
import ProfileScreen from '../screens/profile/ProfileScreen';
import BookingNavigator from './BookingNavigator';
import BookShowScreen from '../screens/booking/BookShowScreen';
import AttendShowScreen from '../screens/booking/AttendShowScreen';
import AllCategoriesScreen from '../screens/categories/AllCategoriesScreen';
import WorkGalleryScreen from '../screens/gallery/WorkGalleryScreen';
import ArtistDetailScreen from '../screens/artist/ArtistDetailScreen';
import WishlistScreen from '../screens/wishlist/WishlistScreen';
import {
  SingerCategoryScreen,
  MusicBandCategoryScreen,
  DJCategoryScreen,
  MusicianCategoryScreen,
  ComedianCategoryScreen,
  DancerCategoryScreen,
  EmceeCategoryScreen,
  CelebrityCategoryScreen,
  VarietyArtistCategoryScreen,
  SpeakerCategoryScreen,
  MagicianCategoryScreen,
  DevotionalCategoryScreen,
} from '../screens/categories/CategoryScreens';

const Tab = createBottomTabNavigator();
const HomeStack = createNativeStackNavigator();
const WishlistStack = createNativeStackNavigator();
const CategoriesStack = createNativeStackNavigator();
const BookingsStack = createNativeStackNavigator();

const registerCategoryScreens = (Stack) => (
  <>
    <Stack.Screen name="SingerCategory" component={SingerCategoryScreen} />
    <Stack.Screen name="MusicBandCategory" component={MusicBandCategoryScreen} />
    <Stack.Screen name="DJCategory" component={DJCategoryScreen} />
    <Stack.Screen name="MusicianCategory" component={MusicianCategoryScreen} />
    <Stack.Screen name="ComedianCategory" component={ComedianCategoryScreen} />
    <Stack.Screen name="DancerCategory" component={DancerCategoryScreen} />
    <Stack.Screen name="EmceeCategory" component={EmceeCategoryScreen} />
    <Stack.Screen name="CelebrityCategory" component={CelebrityCategoryScreen} />
    <Stack.Screen name="VarietyArtistCategory" component={VarietyArtistCategoryScreen} />
    <Stack.Screen name="SpeakerCategory" component={SpeakerCategoryScreen} />
    <Stack.Screen name="MagicianCategory" component={MagicianCategoryScreen} />
    <Stack.Screen name="DevotionalCategory" component={DevotionalCategoryScreen} />
  </>
);

// Home tab stack — includes booking flow & 12 category screens
const HomeStackNavigator = () => (
  <HomeStack.Navigator screenOptions={{ headerShown: false }}>
    <HomeStack.Screen name="HomeMain" component={HomeScreen} />
    <HomeStack.Screen name="BookingWizard" component={BookingNavigator} />
    <HomeStack.Screen name="BookShow" component={BookShowScreen} />
    <HomeStack.Screen name="AttendShow" component={AttendShowScreen} />
    <HomeStack.Screen name="WorkGallery" component={WorkGalleryScreen} />
    <HomeStack.Screen name="ArtistDetail" component={ArtistDetailScreen} />
    {registerCategoryScreens(HomeStack)}
  </HomeStack.Navigator>
);

// Wishlist tab stack — saved artists + detail & booking flows
const WishlistStackNavigator = () => (
  <WishlistStack.Navigator screenOptions={{ headerShown: false }}>
    <WishlistStack.Screen name="WishlistMain" component={WishlistScreen} />
    <WishlistStack.Screen name="ArtistDetail" component={ArtistDetailScreen} />
    <WishlistStack.Screen name="BookShow" component={BookShowScreen} />
    <WishlistStack.Screen name="AttendShow" component={AttendShowScreen} />
    <WishlistStack.Screen name="BookingWizard" component={BookingNavigator} />
  </WishlistStack.Navigator>
);

// Categories tab stack — all categories + individual category screens + booking flow
const CategoriesStackNavigator = () => (
  <CategoriesStack.Navigator screenOptions={{ headerShown: false }}>
    <CategoriesStack.Screen name="AllCategoriesMain" component={AllCategoriesScreen} />
    <CategoriesStack.Screen name="BookingWizard" component={BookingNavigator} />
    <CategoriesStack.Screen name="BookShow" component={BookShowScreen} />
    <CategoriesStack.Screen name="AttendShow" component={AttendShowScreen} />
    <CategoriesStack.Screen name="WorkGallery" component={WorkGalleryScreen} />
    <CategoriesStack.Screen name="ArtistDetail" component={ArtistDetailScreen} />
    {registerCategoryScreens(CategoriesStack)}
  </CategoriesStack.Navigator>
);

// Bookings tab stack
const BookingsStackNavigator = () => (
  <BookingsStack.Navigator screenOptions={{ headerShown: false }}>
    <BookingsStack.Screen name="MyBookingsMain" component={MyBookingsScreen} />
    <BookingsStack.Screen name="BookingDetail" component={BookingDetailScreen} />
  </BookingsStack.Navigator>
);

const AnimatedTabButton = ({ routeName, isFocused, onPress, onLongPress, inactiveColor }) => {
  const rotateAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(1)).current;

  const triggerRotate = () => {
    rotateAnim.setValue(0);
    Animated.parallel([
      Animated.timing(rotateAnim, {
        toValue: 1,
        duration: 520,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.sequence([
        Animated.timing(scaleAnim, {
          toValue: 0.88,
          duration: 110,
          useNativeDriver: true,
        }),
        Animated.spring(scaleAnim, {
          toValue: 1,
          tension: 120,
          friction: 7,
          useNativeDriver: true,
        }),
      ]),
    ]).start();
  };

  useEffect(() => {
    if (isFocused) {
      triggerRotate();
    }
  }, [isFocused]);

  const spin = rotateAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  const isCenter = routeName === 'Categories';

  let iconName = 'home';
  if (routeName === 'Home') iconName = 'home';
  else if (routeName === 'Wishlist') iconName = 'heart';
  else if (routeName === 'Categories') iconName = 'grid-outline';
  else if (routeName === 'MyBookings') iconName = 'calendar';
  else if (routeName === 'Profile') iconName = 'person-circle';

  const iconColor = isCenter
    ? '#FFFFFF'
    : isFocused
    ? '#F25C38'
    : inactiveColor || '#FFFFFF';

  return (
    <TouchableOpacity
      activeOpacity={0.85}
      onPress={() => {
        triggerRotate();
        onPress();
      }}
      onLongPress={onLongPress}
      style={[
        styles.tabButton,
        isCenter && styles.centerButtonWrap,
        !isCenter && isFocused && styles.activeSideCircle,
      ]}
    >
      <Animated.View
        style={[
          isCenter ? styles.centerPurpleCircle : styles.sideIconWrap,
          isCenter && isFocused && styles.centerPurpleCircleActive,
          { transform: [{ rotate: spin }, { scale: scaleAnim }] },
        ]}
      >
        <Ionicons
          name={iconName}
          size={isCenter ? 24 : 22}
          color={iconColor}
        />
      </Animated.View>
    </TouchableOpacity>
  );
};

const HIDE_TAB_ROUTES = new Set([
  'BookingWizard',
  'BookShow',
  'AttendShow',
  'BookingDetail',
  'WorkGallery',
  'BookingFlow',
  'PackageSelect',
  'ThemeSelect',
  'BookingSummary',
  'BookingConfirm',
]);

const CustomFloatingTabBar = ({ state, navigation }) => {
  const insets = useSafeAreaInsets();
  const { theme } = useTheme();
  const { colors } = theme;
  const bottomInset = Math.max(insets.bottom, 0);
  const [keyboardVisible, setKeyboardVisible] = useState(false);

  useEffect(() => {
    const showEvent = Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow';
    const hideEvent = Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide';
    const sub1 = Keyboard.addListener(showEvent, () => setKeyboardVisible(true));
    const sub2 = Keyboard.addListener(hideEvent, () => setKeyboardVisible(false));
    return () => {
      sub1.remove();
      sub2.remove();
    };
  }, []);

  const currentTabRoute = state.routes[state.index];
  const nestedRouteName = getFocusedRouteNameFromRoute(currentTabRoute);
  if (keyboardVisible || (nestedRouteName && HIDE_TAB_ROUTES.has(nestedRouteName))) {
    return null;
  }

  return (
    <View style={[styles.dockWrapper, { bottom: bottomInset + 14 }]}>
      <View
        style={[
          styles.dockPill,
          { backgroundColor: colors.surface, borderColor: colors.border },
        ]}
      >
        {state.routes.map((route, index) => {
          const isFocused = state.index === index;

          const onPress = () => {
            const event = navigation.emit({
              type: 'tabPress',
              target: route.key,
              canPreventDefault: true,
            });
            if (!isFocused && !event.defaultPrevented) {
              navigation.navigate(route.name);
            }
          };

          const onLongPress = () => {
            navigation.emit({
              type: 'tabLongPress',
              target: route.key,
            });
          };

          return (
            <AnimatedTabButton
              key={route.key}
              routeName={route.name}
              isFocused={isFocused}
              inactiveColor={colors.textSecondary}
              onPress={onPress}
              onLongPress={onLongPress}
            />
          );
        })}
      </View>
    </View>
  );
};

const MainNavigator = () => {
  return (
    <Tab.Navigator
      tabBar={(props) => <CustomFloatingTabBar {...props} />}
      screenOptions={{ headerShown: false }}
    >
      <Tab.Screen name="Home" component={HomeStackNavigator} />
      <Tab.Screen name="Wishlist" component={WishlistStackNavigator} />
      <Tab.Screen name="Categories" component={CategoriesStackNavigator} />
      <Tab.Screen name="MyBookings" component={BookingsStackNavigator} />
      <Tab.Screen name="Profile" component={ProfileScreen} />
    </Tab.Navigator>
  );
};

const styles = StyleSheet.create({
  dockWrapper: {
    position: 'absolute',
    left: 22,
    right: 22,
    alignItems: 'center',
  },
  dockPill: {
    width: '100%',
    height: 64,
    borderRadius: 32,
    backgroundColor: '#18181D',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingHorizontal: 10,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.55,
    shadowRadius: 20,
    elevation: 16,
  },
  tabButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  activeSideCircle: {
    backgroundColor: '#0D0D11',
  },
  sideIconWrap: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  centerButtonWrap: {
    width: 60,
    height: 60,
    marginTop: -26,
  },
  centerPurpleCircle: {
    width: 58,
    height: 58,
    borderRadius: 29,
    backgroundColor: '#7C3AED',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: '#0D0D11',
    shadowColor: '#7C3AED',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.45,
    shadowRadius: 12,
    elevation: 12,
  },
  centerPurpleCircleActive: {
    backgroundColor: '#8B5CF6',
  },
});

export default MainNavigator;
