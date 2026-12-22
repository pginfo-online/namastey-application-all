import React, { useEffect, useRef } from 'react';
import { Animated, Image, Pressable, StyleSheet, Text, View } from 'react-native';
import useTheme from '../../hooks/useTheme';

const CategoryGridTile = ({ category, index, onPress }) => {
  const { theme } = useTheme();
  const { colors } = theme;
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const enterAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(enterAnim, {
      toValue: 1,
      duration: 360,
      delay: Math.min(index * 45, 420),
      useNativeDriver: true,
    }).start();
  }, [index]);

  const handlePressIn = () => {
    Animated.spring(scaleAnim, {
      toValue: 0.93,
      tension: 120,
      friction: 8,
      useNativeDriver: true,
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(scaleAnim, {
      toValue: 1,
      tension: 120,
      friction: 8,
      useNativeDriver: true,
    }).start();
  };

  const translateY = enterAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [14, 0],
  });

  return (
    <Animated.View
      style={[
        styles.wrapper,
        {
          opacity: enterAnim,
          transform: [{ translateY }, { scale: scaleAnim }],
        },
      ]}
    >
      <Pressable
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        style={[
          styles.tile,
          { backgroundColor: colors.surface, borderColor: colors.border },
        ]}
      >
        <View
          style={[
            styles.imageWrap,
            { borderColor: category.accentColor + '44' },
          ]}
        >
          <Image source={{ uri: category.image }} style={styles.image} />
        </View>
        <Text style={[styles.title, { color: colors.textPrimary }]} numberOfLines={1}>
          {category.title}
        </Text>
        <Text style={[styles.subtitle, { color: colors.textSecondary }]} numberOfLines={1}>
          {category.subtitle}
        </Text>
      </Pressable>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    width: '31.5%',
    marginBottom: 10,
  },
  tile: {
    backgroundColor: '#121216',
    borderRadius: 20,
    padding: 8,
    paddingBottom: 11,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.09)',
  },
  imageWrap: {
    width: '100%',
    height: 74,
    borderRadius: 14,
    overflow: 'hidden',
    borderWidth: 1,
    marginBottom: 8,
    backgroundColor: '#1C1C22',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  title: {
    color: '#FFFFFF',
    fontSize: 12.5,
    fontWeight: '600',
    letterSpacing: -0.1,
    textAlign: 'center',
  },
  subtitle: {
    color: '#71717A',
    fontSize: 10,
    marginTop: 2,
    textAlign: 'center',
  },
});

export default CategoryGridTile;

