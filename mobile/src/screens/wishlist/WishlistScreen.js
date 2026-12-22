import React, { useEffect } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  Image,
  StyleSheet,
} from 'react-native';
import { Feather, Ionicons } from '@expo/vector-icons';
import SafeScreen from '../../components/layout/SafeScreen';
import useTheme from '../../hooks/useTheme';
import useToast from '../../hooks/useToast';
import useWishlistStore from '../../store/wishlistStore';

const WishlistScreen = ({ navigation }) => {
  const { theme } = useTheme();
  const { colors } = theme;
  const toast = useToast();

  const items = useWishlistStore((s) => s.items);
  const loaded = useWishlistStore((s) => s.loaded);
  const loadWishlist = useWishlistStore((s) => s.loadWishlist);
  const toggleWishlist = useWishlistStore((s) => s.toggleWishlist);

  useEffect(() => {
    if (!loaded) loadWishlist();
  }, [loaded]);

  const handleRemove = async (artist) => {
    await toggleWishlist(artist);
    toast.info(`Removed ${artist.name} from Wish List`);
  };

  return (
    <SafeScreen style={[styles.root, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { borderBottomColor: colors.border }]}>
        <View>
          <Text style={[styles.title, { color: colors.textPrimary }]}>Wish Booking List</Text>
          <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
            Your saved artists ready for show or welcome booking
          </Text>
        </View>
        <View style={[styles.countBadge, { backgroundColor: colors.primary + '20' }]}>
          <Text style={[styles.countText, { color: colors.primary }]}>{items.length}</Text>
        </View>
      </View>

      <FlatList
        data={items}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={[styles.emptyCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <Ionicons name="heart-outline" size={44} color={colors.primary} />
            <Text style={[styles.emptyTitle, { color: colors.textPrimary }]}>
              Your Wish List is Empty
            </Text>
            <Text style={[styles.emptySub, { color: colors.textSecondary }]}>
              Tap the heart icon on any artist card to save them here for quick booking later.
            </Text>
            <TouchableOpacity
              onPress={() => navigation.navigate('Categories')}
              style={[styles.exploreBtn, { backgroundColor: colors.primary }]}
            >
              <Text style={styles.exploreBtnText}>Explore Artists</Text>
            </TouchableOpacity>
          </View>
        }
        renderItem={({ item }) => (
          <TouchableOpacity
            activeOpacity={0.88}
            onPress={() => navigation.navigate('ArtistDetail', { artist: item })}
            style={[
              styles.card,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <Image
              source={{ uri: item.avatar || item.image }}
              style={styles.avatar}
            />
            <View style={{ flex: 1 }}>
              <View style={styles.nameRow}>
                <Text style={[styles.name, { color: colors.textPrimary }]} numberOfLines={1}>
                  {item.name}
                </Text>
                <View style={styles.ratingPill}>
                  <Ionicons name="star" size={11} color="#FACC15" />
                  <Text style={styles.ratingText}>{Number(item.rating || 4.8).toFixed(1)}</Text>
                </View>
              </View>
              <Text style={[styles.specialty, { color: colors.primary }]} numberOfLines={1}>
                {item.specialty || item.role}
              </Text>
              <Text style={[styles.meta, { color: colors.textSecondary }]} numberOfLines={1}>
                <Feather name="map-pin" size={11} color={colors.textSecondary} /> {item.city || 'India'} •{' '}
                {item.price || item.priceLabel || '₹15,000'}
              </Text>
            </View>

            <TouchableOpacity
              onPress={() => handleRemove(item)}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              style={[styles.heartBtn, { backgroundColor: '#F25C3818' }]}
            >
              <Ionicons name="heart" size={20} color="#F25C38" />
            </TouchableOpacity>
          </TouchableOpacity>
        )}
      />
    </SafeScreen>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  title: { fontSize: 22, fontWeight: '800' },
  subtitle: { fontSize: 12, marginTop: 2 },
  countBadge: {
    minWidth: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 10,
  },
  countText: { fontSize: 14, fontWeight: '800' },
  list: { padding: 16, paddingBottom: 120, gap: 12 },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 13,
    borderRadius: 18,
    borderWidth: 1,
  },
  avatar: { width: 62, height: 62, borderRadius: 16, backgroundColor: '#1C1C22' },
  nameRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  name: { fontSize: 16, fontWeight: '800', flex: 1 },
  ratingPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: 'rgba(250,204,21,0.14)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 8,
  },
  ratingText: { color: '#FACC15', fontSize: 11, fontWeight: '700' },
  specialty: { fontSize: 12.5, fontWeight: '700', marginTop: 2 },
  meta: { fontSize: 12, marginTop: 3 },
  heartBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyCard: {
    marginTop: 40,
    padding: 28,
    borderRadius: 22,
    borderWidth: 1,
    alignItems: 'center',
    gap: 10,
  },
  emptyTitle: { fontSize: 18, fontWeight: '800' },
  emptySub: { fontSize: 13, textAlign: 'center', lineHeight: 19 },
  exploreBtn: {
    marginTop: 6,
    paddingHorizontal: 22,
    paddingVertical: 12,
    borderRadius: 16,
  },
  exploreBtnText: { color: '#FFFFFF', fontSize: 13, fontWeight: '800' },
});

export default WishlistScreen;

