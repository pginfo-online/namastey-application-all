import React, { useCallback, useMemo, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  StyleSheet,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import SafeScreen from '../../components/layout/SafeScreen';
import useTheme from '../../hooks/useTheme';
import useToast from '../../hooks/useToast';
import artistService from '../../services/artist.service';

const FILTERS = [
  { id: 'all', label: 'All' },
  { id: 'upcoming', label: 'Upcoming / Requests' },
  { id: 'previous', label: 'Previous Shows' },
  { id: 'cancelled', label: 'Cancelled' },
];

const ArtistShowsScreen = () => {
  const { theme } = useTheme();
  const { colors } = theme;
  const toast = useToast();

  const [shows, setShows] = useState([]);
  const [filter, setFilter] = useState('all');
  const [refreshing, setRefreshing] = useState(false);

  const loadShows = async () => {
    setRefreshing(true);
    try {
      const list = await artistService.getArtistShows();
      setShows(list || []);
    } catch {
      toast.error('Could not load show requests');
    } finally {
      setRefreshing(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadShows();
    }, [])
  );

  const filtered = useMemo(() => {
    if (filter === 'upcoming') {
      return shows.filter((s) => s.status === 'confirmed' || s.status === 'pending');
    }
    if (filter === 'previous') {
      return shows.filter((s) => s.status === 'completed');
    }
    if (filter === 'cancelled') {
      return shows.filter((s) => s.status === 'cancelled');
    }
    return shows;
  }, [shows, filter]);

  const handleStatus = async (id, status) => {
    try {
      await artistService.updateShowStatus(id, status);
      toast.success(`Show updated to ${status}`);
      loadShows();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Status update failed');
    }
  };

  return (
    <SafeScreen style={{ flex: 1, backgroundColor: colors.background }}>
      <View style={[styles.header, { borderBottomColor: colors.border }]}>
        <Text style={[styles.title, { color: colors.textPrimary }]}>Show Requests &amp; History</Text>
        <Text style={[styles.sub, { color: colors.textSecondary }]}>
          Approve upcoming shows or review completed events
        </Text>
      </View>

      {/* Filter Pills */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.filterRow}
        style={{ flexGrow: 0 }}
      >
        {FILTERS.map((f) => {
          const active = filter === f.id;
          return (
            <TouchableOpacity
              key={f.id}
              onPress={() => setFilter(f.id)}
              style={[
                styles.chip,
                {
                  backgroundColor: active ? colors.primary : colors.surface,
                  borderColor: active ? colors.primary : colors.border,
                },
              ]}
            >
              <Text
                style={[
                  styles.chipText,
                  { color: active ? '#FFFFFF' : colors.textSecondary },
                ]}
              >
                {f.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      <FlatList
        data={filtered}
        keyExtractor={(item) => item._id}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={loadShows} />}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Ionicons name="calendar-outline" size={34} color={colors.textTertiary} />
            <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
              No shows in this category yet.
            </Text>
          </View>
        }
        renderItem={({ item }) => (
          <View
            style={[
              styles.card,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <View style={styles.topRow}>
              <Text style={[styles.code, { color: colors.primary }]}>{item.bookingCode}</Text>
              <Text style={[styles.status, { color: colors.textPrimary }]}>{item.status}</Text>
            </View>
            <Text style={[styles.eventTitle, { color: colors.textPrimary }]}>
              {item.eventType} — {item.customerName}
            </Text>
            <Text style={[styles.meta, { color: colors.textSecondary }]}>
              📍 {item.venue}, {item.city}
            </Text>
            <Text style={[styles.meta, { color: colors.textSecondary }]}>
              🗓 {item.eventDate} • {item.eventTime} • {item.durationHours}h • {item.guestCount} guests
            </Text>
            <Text style={[styles.meta, { color: colors.textSecondary }]}>
              📞 {item.customerMobile} • Fee: ₹{item.artistFee || item.totalAmount} ({item.paymentStatus})
            </Text>

            {item.status !== 'completed' && item.status !== 'cancelled' && (
              <View style={styles.actions}>
                {item.status === 'pending' && (
                  <TouchableOpacity
                    onPress={() => handleStatus(item._id, 'confirmed')}
                    style={[styles.btn, { backgroundColor: '#22C55E' }]}
                  >
                    <Text style={styles.btnText}>Approve</Text>
                  </TouchableOpacity>
                )}
                <TouchableOpacity
                  onPress={() => handleStatus(item._id, 'completed')}
                  style={[styles.btn, { backgroundColor: '#3B82F6' }]}
                >
                  <Text style={styles.btnText}>Mark Done</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => handleStatus(item._id, 'cancelled')}
                  style={[styles.btn, { backgroundColor: '#EF4444' }]}
                >
                  <Text style={styles.btnText}>Decline</Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
        )}
      />
    </SafeScreen>
  );
};

const styles = StyleSheet.create({
  header: {
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  title: { fontSize: 20, fontWeight: '800' },
  sub: { fontSize: 12, marginTop: 2 },
  filterRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 16,
    borderWidth: 1,
  },
  chipText: { fontSize: 12, fontWeight: '700' },
  list: { paddingHorizontal: 16, paddingBottom: 110, gap: 12 },
  card: { padding: 15, borderRadius: 18, borderWidth: 1, gap: 5 },
  topRow: { flexDirection: 'row', justifyContent: 'space-between' },
  code: { fontSize: 12, fontWeight: '800' },
  status: { fontSize: 11, fontWeight: '800', textTransform: 'uppercase' },
  eventTitle: { fontSize: 15, fontWeight: '800', marginTop: 2 },
  meta: { fontSize: 12 },
  actions: { flexDirection: 'row', gap: 8, marginTop: 8 },
  btn: { flex: 1, paddingVertical: 9, borderRadius: 10, alignItems: 'center' },
  btnText: { color: '#FFFFFF', fontSize: 12, fontWeight: '700' },
  empty: { alignItems: 'center', paddingTop: 60, gap: 8 },
  emptyText: { fontSize: 13 },
});

export default ArtistShowsScreen;

