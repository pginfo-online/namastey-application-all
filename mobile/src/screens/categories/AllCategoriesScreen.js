import React, { useMemo, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  Image,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { Feather } from '@expo/vector-icons';
import useTheme from '../../hooks/useTheme';
import { WELCOME_CATEGORIES } from '../../data/categoriesData';
import CategoryGridTile from '../../components/home/CategoryGridTile';

const AllCategoriesScreen = ({ navigation }) => {
  const insets = useSafeAreaInsets();
  const { theme, isDark } = useTheme();
  const { colors } = theme;
  const [query, setQuery] = useState('');

  const filteredCategories = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return WELCOME_CATEGORIES;
    return WELCOME_CATEGORIES.filter(
      (c) =>
        c.title.toLowerCase().includes(q) ||
        c.subtitle.toLowerCase().includes(q) ||
        c.tagline.toLowerCase().includes(q)
    );
  }, [query]);

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <StatusBar style={isDark ? 'light' : 'dark'} />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.scrollContent,
          {
            paddingTop: insets.top + 14,
            paddingBottom: insets.bottom + 110,
          },
        ]}
      >
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={[styles.title, { color: colors.textPrimary }]}>Categories</Text>
            <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
              Choose live talent &amp; welcome experiences
            </Text>
          </View>
          <View
            style={[
              styles.countPill,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <Text style={[styles.countText, { color: colors.textPrimary }]}>
              {WELCOME_CATEGORIES.length} Acts
            </Text>
          </View>
        </View>

        {/* Search */}
        <View
          style={[
            styles.searchBox,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <Feather name="search" size={16} color={colors.textSecondary} />
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="Search singers, DJs, bands, emcees..."
            placeholderTextColor={colors.textTertiary}
            style={[styles.searchInput, { color: colors.textPrimary }]}
          />
          {query.length > 0 && (
            <TouchableOpacity onPress={() => setQuery('')}>
              <Feather name="x" size={16} color="#8E8E98" />
            </TouchableOpacity>
          )}
        </View>

        {/* 3-Column Animated Grid */}
        <View style={styles.grid}>
          {filteredCategories.map((category, index) => (
            <CategoryGridTile
              key={category.id}
              category={category}
              index={index}
              onPress={() => navigation.navigate(category.screenName)}
            />
          ))}
        </View>

        {/* Detailed Category Highlights */}
        <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>
          Featured Highlights
        </Text>
        {filteredCategories.map((category) => (
          <TouchableOpacity
            key={`row-${category.id}`}
            style={[
              styles.detailCard,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
            activeOpacity={0.85}
            onPress={() => navigation.navigate(category.screenName)}
          >
            <Image source={{ uri: category.image }} style={styles.detailImg} />
            <View style={styles.detailBody}>
              <View style={styles.detailTopRow}>
                <Text style={[styles.detailTitle, { color: colors.textPrimary }]}>
                  {category.title}
                </Text>
                <Text
                  style={[
                    styles.detailBadge,
                    { color: category.accentColor },
                  ]}
                >
                  {category.artists.length} Verified
                </Text>
              </View>
              <Text style={[styles.detailTagline, { color: colors.textSecondary }]} numberOfLines={2}>
                {category.tagline}
              </Text>
            </View>
            <Feather name="chevron-right" size={18} color={colors.textTertiary} />
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000000',
  },
  scrollContent: {
    paddingHorizontal: 18,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  title: {
    color: '#FFFFFF',
    fontSize: 24,
    fontWeight: '700',
    letterSpacing: -0.4,
  },
  subtitle: {
    color: '#8E8E98',
    fontSize: 13,
    marginTop: 2,
  },
  countPill: {
    backgroundColor: '#141418',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.10)',
  },
  countText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '600',
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#121216',
    borderRadius: 18,
    paddingHorizontal: 14,
    height: 44,
    gap: 10,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.10)',
    marginBottom: 18,
  },
  searchInput: {
    flex: 1,
    color: '#FFFFFF',
    fontSize: 14,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  sectionTitle: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '600',
    letterSpacing: -0.3,
    marginTop: 18,
    marginBottom: 12,
  },
  detailCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#121216',
    borderRadius: 20,
    padding: 12,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
    gap: 12,
  },
  detailImg: {
    width: 56,
    height: 56,
    borderRadius: 14,
    backgroundColor: '#1C1C22',
  },
  detailBody: {
    flex: 1,
  },
  detailTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  detailTitle: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
  detailBadge: {
    fontSize: 11,
    fontWeight: '600',
  },
  detailTagline: {
    color: '#8E8E98',
    fontSize: 12,
    lineHeight: 17,
    marginTop: 3,
  },
});

export default AllCategoriesScreen;

