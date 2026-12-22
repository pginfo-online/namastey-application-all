import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  ActivityIndicator,
  StyleSheet,
  Image,
  Animated,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { LinearGradient } from 'expo-linear-gradient';

/**
 * SplashScreen — obsidian luxury launch screen shown during auth initialization
 */
const SplashScreen = () => {
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.86)).current;
  const slideAnim = useRef(new Animated.Value(16)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 550,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        tension: 60,
        friction: 8,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 550,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  return (
    <LinearGradient
      colors={['#071126', '#000000', '#050508']}
      start={{ x: 0.5, y: 0 }}
      end={{ x: 0.5, y: 1 }}
      style={styles.container}
    >
      <StatusBar style="light" />
      <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
        <View style={styles.centerContent}>
          {/* Glowing Logo Emblem */}
          <Animated.View
            style={[
              styles.logoHalo,
              {
                opacity: fadeAnim,
                transform: [{ scale: scaleAnim }],
              },
            ]}
          >
            <View style={styles.logoFrame}>
              <Image
                source={require('../../../assets/images/logo.png')}
                style={styles.logo}
                resizeMode="cover"
              />
            </View>
          </Animated.View>

          {/* Brand Name & Tagline */}
          <Animated.View
            style={[
              styles.textGroup,
              {
                opacity: fadeAnim,
                transform: [{ translateY: slideAnim }],
              },
            ]}
          >
            <View style={styles.pillBadge}>
              <Text style={styles.pillBadgeText}>
                BOOK A WELCOME • LIVE ARTISTS
              </Text>
            </View>
            <Text style={styles.title}>Namastey</Text>
            <Text style={styles.tagline}>Welcome like never before</Text>
          </Animated.View>
        </View>

        {/* Bottom Loader */}
        <Animated.View style={[styles.footer, { opacity: fadeAnim }]}>
          <ActivityIndicator size="small" color="#60A5FA" />
          <Text style={styles.loadingText}>Preparing your experience...</Text>
        </Animated.View>
      </SafeAreaView>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  safe: {
    flex: 1,
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 32,
  },
  centerContent: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  logoHalo: {
    width: 146,
    height: 146,
    borderRadius: 42,
    backgroundColor: 'rgba(56, 189, 248, 0.10)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(96, 165, 250, 0.25)',
    shadowColor: '#38BDF8',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.45,
    shadowRadius: 24,
    elevation: 16,
    marginBottom: 28,
  },
  logoFrame: {
    width: 124,
    height: 124,
    borderRadius: 34,
    overflow: 'hidden',
    backgroundColor: '#000000',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.16)',
  },
  logo: {
    width: '100%',
    height: '100%',
  },
  textGroup: {
    alignItems: 'center',
  },
  pillBadge: {
    backgroundColor: 'rgba(96, 165, 250, 0.12)',
    borderWidth: 1,
    borderColor: 'rgba(96, 165, 250, 0.25)',
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 14,
    marginBottom: 14,
  },
  pillBadgeText: {
    color: '#93C5FD',
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1.4,
  },
  title: {
    fontSize: 40,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: -0.8,
  },
  tagline: {
    fontSize: 15,
    color: '#8E8E98',
    marginTop: 8,
    fontWeight: '400',
    letterSpacing: 0.4,
  },
  footer: {
    alignItems: 'center',
    gap: 10,
    paddingBottom: 12,
  },
  loadingText: {
    color: '#6E6E78',
    fontSize: 12,
    fontWeight: '500',
    letterSpacing: 0.3,
  },
});

export default SplashScreen;
