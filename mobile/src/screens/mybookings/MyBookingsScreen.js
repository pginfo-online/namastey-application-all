import React, { useState, useCallback } from 'react';
import {
  View, Text, FlatList, RefreshControl, TouchableOpacity, StyleSheet,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import useTheme from '../../hooks/useTheme';
import useBooking from '../../hooks/useBooking';
import useToast from '../../hooks/useToast';
import BookingCard from '../../components/booking/BookingCard';
import Badge from '../../components/ui/Badge';
import EmptyState from '../../components/layout/EmptyState';
import { showAppAlert } from '../../store/uiStore';
import { formatPrice } from '../../utils/formatters';

const MyBookingsScreen = ({ navigation }) => {
  const { theme, isDark } = useTheme();
  const { colors, spacing, borderRadius } = theme;
  const { bookings, shows = [], isLoading, fetchBookings, cancelShowBooking } = useBooking();
  const toast = useToast();
  const insets = useSafeAreaInsets();
  const [activeTab, setActiveTab] = useState('welcomes');

  useFocusEffect(
    useCallback(() => {
      fetchBookings();
    }, [])
  );

  const handleRefresh = useCallback(() => {
    fetchBookings();
  }, []);

  const handleCancelShow = (showId) => {
    showAppAlert(
      'Cancel Show Booking',
      'Are you sure you want to cancel this show booking?',
      [
        { text: 'Keep It', style: 'cancel' },
        {
          text: 'Cancel Show',
          style: 'destructive',
          onPress: async () => {
            const res = await cancelShowBooking(showId);
            if (res.success) toast.success('Show booking cancelled');
            else toast.error(res.message || 'Could not cancel show');
          },
        },
      ],
      'danger'
    );
  };

  const renderItem = ({ item }) => (
    <BookingCard
      booking={item}
      onPress={() => navigation.navigate('BookingDetail', { id: item._id })}
    />
  );

  const renderShowItem = ({ item }) => {
    const isPass =
      item.bookingKind === 'attend_show' ||
      /live show pass/i.test(item.eventType || '');
    return (
      <View
        style={[
          styles.showCard,
          {
            backgroundColor: colors.card,
            borderRadius: borderRadius.xl,
            borderColor: colors.border,
          },
        ]}
      >
        <View style={styles.showTopRow}>
          <Text style={[styles.showCode, { color: colors.primary }]}>
            {item.bookingCode || 'SHOW'}
          </Text>
          <View style={styles.badgeGroup}>
            <View style={[styles.kindBadge, { backgroundColor: colors.primary + '18' }]}>
              <Text style={[styles.kindText, { color: colors.primary }]}>
                {isPass ? 'Ticket Pass' : 'Function Show'}
              </Text>
            </View>
            <Badge status={item.status} size="sm" />
          </View>
        </View>

        <Text style={[styles.showArtist, { color: colors.textPrimary }]}>
          {item.artistName || 'Live Artist'} • {item.eventType || 'Live Show'}
        </Text>
        <Text style={[styles.showMeta, { color: colors.textSecondary }]}>
          {item.venue ? `${item.venue}, ` : ''}{item.city} • {item.eventDate} at {item.eventTime}
        </Text>

        <View style={styles.showFooter}>
          <Text style={[styles.showPrice, { color: colors.primary }]}>
            {formatPrice(item.totalAmount || 0)} ({item.paymentStatus || 'pending'})
          </Text>
          {item.status !== 'cancelled' && item.status !== 'completed' && (
            <TouchableOpacity onPress={() => handleCancelShow(item._id)}>
              <Text style={[styles.cancelText, { color: colors.error || '#EF4444' }]}>
                Cancel
              </Text>
            </TouchableOpacity>
          )}
        </View>
      </View>
    );
  };

  const listData = activeTab === 'welcomes' ? bookings : shows;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <StatusBar style={isDark ? 'light' : 'dark'} />

      {/* Header */}
      <View
        style={[
          styles.header,
          {
            paddingTop: insets.top + spacing[3],
            paddingHorizontal: spacing[4],
            paddingBottom: spacing[3],
            backgroundColor: colors.background,
            borderBottomWidth: StyleSheet.hairlineWidth,
            borderBottomColor: colors.border,
          },
        ]}
      >
        <Text style={[styles.headerTitle, { color: colors.textPrimary }]}>
          My Bookings
        </Text>
        <Text style={[styles.headerCount, { color: colors.textSecondary }]}>
          {bookings.length} welcome{bookings.length === 1 ? '' : 's'} • {shows.length} show{shows.length === 1 ? '' : 's'}
        </Text>

        <View style={styles.tabRow}>
          {[
            { id: 'welcomes', label: `Welcomes (${bookings.length})` },
            { id: 'shows', label: `Shows & Passes (${shows.length})` },
          ].map((tab) => {
            const active = activeTab === tab.id;
            return (
              <TouchableOpacity
                key={tab.id}
                onPress={() => setActiveTab(tab.id)}
                style={[
                  styles.tabBtn,
                  {
                    backgroundColor: active ? colors.primary : colors.surface,
                    borderColor: active ? colors.primary : colors.border,
                  },
                ]}
              >
                <Text style={[styles.tabText, { color: active ? '#fff' : colors.textSecondary }]}>
                  {tab.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>

      <FlatList
        data={listData}
        keyExtractor={(item, idx) => item._id || item.bookingCode || String(idx)}
        renderItem={activeTab === 'welcomes' ? renderItem : renderShowItem}
        contentContainerStyle={[
          styles.list,
          { paddingHorizontal: spacing[4], paddingBottom: spacing[10] },
        ]}
        refreshControl={
          <RefreshControl
            refreshing={isLoading}
            onRefresh={handleRefresh}
            tintColor={colors.primary}
            colors={[colors.primary]}
          />
        }
        ListEmptyComponent={
          !isLoading && (
            <EmptyState
              icon="calendar"
              title={activeTab === 'welcomes' ? 'No bookings yet' : 'No shows or passes yet'}
              subtitle={
                activeTab === 'welcomes'
                  ? 'Book your first warm Indian welcome and it will appear here.'
                  : 'Explore artists to arrange a show or reserve live show tickets.'
              }
              actionLabel={activeTab === 'welcomes' ? 'Book Now' : 'Explore Artists'}
              onAction={() => navigation.getParent()?.navigate('Home')}
            />
          )
        }
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {},
  headerTitle: { fontSize: 28, fontWeight: '800', letterSpacing: -0.5 },
  headerCount: { fontSize: 13, marginTop: 2 },
  tabRow: { flexDirection: 'row', gap: 8, marginTop: 12 },
  tabBtn: { paddingVertical: 8, paddingHorizontal: 14, borderRadius: 20, borderWidth: 1 },
  tabText: { fontSize: 12, fontWeight: '700' },
  list: { paddingTop: 16 },
  showCard: { borderWidth: 1, padding: 16, marginBottom: 12 },
  showTopRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  showCode: { fontSize: 13, fontWeight: '700' },
  badgeGroup: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  kindBadge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 10 },
  kindText: { fontSize: 10, fontWeight: '700' },
  showArtist: { fontSize: 16, fontWeight: '700', marginBottom: 4 },
  showMeta: { fontSize: 12, marginBottom: 10 },
  showFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  showPrice: { fontSize: 16, fontWeight: '800' },
  cancelText: { fontSize: 13, fontWeight: '700' },
});

export default MyBookingsScreen;
