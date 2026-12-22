import React, { useMemo, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  Image,
  Modal,
  ScrollView,
  StyleSheet,
  Dimensions,
} from 'react-native';
import { Feather, Ionicons } from '@expo/vector-icons';
import SafeScreen from '../../components/layout/SafeScreen';
import useBooking from '../../hooks/useBooking';
import useTheme from '../../hooks/useTheme';
import { WORK_GALLERY_FILTERS, WORK_GALLERY_ITEMS } from '../../data/workGalleryData';

const { width } = Dimensions.get('window');
const CARD_WIDTH = (width - 44) / 2;

const WorkGalleryScreen = ({ navigation }) => {
  const { setBookingField } = useBooking();
  const { theme } = useTheme();
  const { colors } = theme;
  const [activeFilter, setActiveFilter] = useState('All');
  const [selectedItem, setSelectedItem] = useState(null);

  const filteredItems = useMemo(() => {
    if (activeFilter === 'All') return WORK_GALLERY_ITEMS;
    return WORK_GALLERY_ITEMS.filter((item) => item.category === activeFilter);
  }, [activeFilter]);

  const handleBookSimilar = (item) => {
    setSelectedItem(null);
    setBookingField(
      'specialInstructions',
      `Interested in event setup like ${item.title} (${item.category})`
    );
    navigation.navigate('BookingWizard', { screen: 'BookingFlow' });
  };

  return (
    <SafeScreen style={[styles.root, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={[
            styles.backBtn,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
          activeOpacity={0.8}
        >
          <Feather name="arrow-left" size={20} color={colors.textPrimary} />
        </TouchableOpacity>
        <View style={{ flex: 1 }}>
          <Text style={[styles.title, { color: colors.textPrimary }]}>Work Gallery</Text>
          <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
            Explore our recent amazing work done for amazing clients
          </Text>
        </View>
      </View>

      {/* Filter Bar */}
      <View style={styles.filterBarWrap}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterScroll}
        >
          {WORK_GALLERY_FILTERS.map((filter) => {
            const active = activeFilter === filter;
            return (
              <TouchableOpacity
                key={filter}
                activeOpacity={0.85}
                onPress={() => setActiveFilter(filter)}
                style={[
                  styles.filterChip,
                  {
                    backgroundColor: active ? colors.primary : colors.surface,
                    borderColor: active ? colors.primary : colors.border,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.filterText,
                    { color: active ? '#FFFFFF' : colors.textSecondary },
                  ]}
                >
                  {filter}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      {/* 2-Column Gallery Grid */}
      <FlatList
        data={filteredItems}
        keyExtractor={(item) => item.id}
        numColumns={2}
        contentContainerStyle={styles.gridContainer}
        columnWrapperStyle={styles.columnWrapper}
        showsVerticalScrollIndicator={false}
        renderItem={({ item }) => (
          <TouchableOpacity
            activeOpacity={0.88}
            onPress={() => setSelectedItem(item)}
            style={[
              styles.card,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <Image source={{ uri: item.image }} style={styles.cardImage} />
            <View style={styles.cardBody}>
              <Text style={[styles.cardTitle, { color: colors.textPrimary }]} numberOfLines={1}>
                {item.title}
              </Text>
              <Text style={[styles.cardCategory, { color: colors.textSecondary }]} numberOfLines={1}>
                {item.category}
              </Text>
            </View>
          </TouchableOpacity>
        )}
      />

      {/* Lightbox Modal */}
      <Modal
        visible={!!selectedItem}
        transparent
        animationType="fade"
        onRequestClose={() => setSelectedItem(null)}
      >
        <View style={styles.modalBackdrop}>
          <View
            style={[
              styles.modalCard,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <TouchableOpacity
              onPress={() => setSelectedItem(null)}
              style={styles.modalCloseBtn}
            >
              <Feather name="x" size={20} color="#FFFFFF" />
            </TouchableOpacity>

            {selectedItem && (
              <>
                <Image source={{ uri: selectedItem.image }} style={styles.modalImage} />
                <View style={styles.modalContent}>
                  <View style={styles.modalMetaRow}>
                    <Text style={[styles.modalCategory, { color: colors.primary }]}>
                      {selectedItem.category}
                    </Text>
                    <Text style={[styles.modalLocation, { color: colors.textSecondary }]}>
                      {selectedItem.location}
                    </Text>
                  </View>
                  <Text style={[styles.modalTitle, { color: colors.textPrimary }]}>
                    {selectedItem.title}
                  </Text>
                  <Text style={[styles.modalHighlight, { color: colors.textSecondary }]}>
                    {selectedItem.highlight}
                  </Text>

                  <TouchableOpacity
                    activeOpacity={0.88}
                    onPress={() => handleBookSimilar(selectedItem)}
                    style={[styles.bookBtn, { backgroundColor: colors.primary }]}
                  >
                    <Ionicons name="sparkles" size={16} color="#FFFFFF" />
                    <Text style={styles.bookBtnText}>Book Similar Event</Text>
                  </TouchableOpacity>
                </View>
              </>
            )}
          </View>
        </View>
      </Modal>
    </SafeScreen>
  );
};

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#09090B',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 12,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#16161B',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    color: '#FFFFFF',
    fontSize: 22,
    fontWeight: '700',
  },
  subtitle: {
    color: '#8E8E98',
    fontSize: 12,
    marginTop: 2,
  },
  filterBarWrap: {
    marginBottom: 8,
  },
  filterScroll: {
    paddingHorizontal: 16,
    paddingVertical: 6,
    gap: 8,
  },
  filterChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#16161B',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
  },
  filterChipActive: {
    backgroundColor: '#F25C38',
    borderColor: '#F25C38',
  },
  filterText: {
    color: '#D4D4DC',
    fontSize: 12,
    fontWeight: '600',
  },
  filterTextActive: {
    color: '#FFFFFF',
  },
  gridContainer: {
    paddingHorizontal: 16,
    paddingTop: 6,
    paddingBottom: 110,
  },
  columnWrapper: {
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  card: {
    width: CARD_WIDTH,
    borderRadius: 16,
    backgroundColor: '#141418',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
    overflow: 'hidden',
  },
  cardImage: {
    width: '100%',
    height: 112,
    backgroundColor: '#1C1C22',
  },
  cardBody: {
    padding: 10,
  },
  cardTitle: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
  },
  cardCategory: {
    color: '#8E8E98',
    fontSize: 11,
    marginTop: 3,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.85)',
    justifyContent: 'center',
    padding: 18,
  },
  modalCard: {
    backgroundColor: '#141418',
    borderRadius: 22,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
    overflow: 'hidden',
  },
  modalCloseBtn: {
    position: 'absolute',
    top: 12,
    right: 12,
    zIndex: 10,
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(0,0,0,0.65)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalImage: {
    width: '100%',
    height: 210,
  },
  modalContent: {
    padding: 16,
  },
  modalMetaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  modalCategory: {
    color: '#F25C38',
    fontSize: 11,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  modalLocation: {
    color: '#8E8E98',
    fontSize: 11,
  },
  modalTitle: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: '700',
  },
  modalHighlight: {
    color: '#D4D4DC',
    fontSize: 13,
    lineHeight: 19,
    marginTop: 6,
    marginBottom: 16,
  },
  bookBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#F25C38',
    paddingVertical: 13,
    borderRadius: 14,
  },
  bookBtnText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
});

export default WorkGalleryScreen;

