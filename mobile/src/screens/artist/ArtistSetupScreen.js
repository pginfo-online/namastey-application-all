import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Image,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { Feather, Ionicons } from '@expo/vector-icons';
import SafeScreen from '../../components/layout/SafeScreen';
import Input from '../../components/ui/Input';
import Button from '../../components/ui/Button';
import PhotoConfirmModal from '../../components/ui/PhotoConfirmModal';
import useAuth from '../../hooks/useAuth';
import useTheme from '../../hooks/useTheme';
import useToast from '../../hooks/useToast';
import artistService from '../../services/artist.service';
import { WELCOME_CATEGORIES } from '../../data/categoriesData';

const ArtistSetupScreen = ({ navigation, route }) => {
  const { user, logout } = useAuth();
  const { theme, isDark, toggleTheme } = useTheme();
  const { colors } = theme;
  const toast = useToast();

  const existing = route?.params?.artist || null;
  const [isEditing, setIsEditing] = useState(Boolean(existing?.isProfileComplete));

  const [category, setCategory] = useState(existing?.category || 'singer');
  const [displayName, setDisplayName] = useState(existing?.displayName || user?.name || '');
  const [specialty, setSpecialty] = useState(existing?.specialty || '');
  const [city, setCity] = useState(existing?.city || 'Mumbai');
  const [experienceYears, setExperienceYears] = useState(
    existing?.experienceYears ? String(existing.experienceYears) : '3'
  );
  const [basePrice, setBasePrice] = useState(
    existing?.basePrice ? String(existing.basePrice) : '15000'
  );
  const [bio, setBio] = useState(existing?.bio || '');
  const [languages, setLanguages] = useState(
    existing?.languages?.length ? existing.languages.join(', ') : 'Hindi, English'
  );
  const [specialties, setSpecialties] = useState(
    existing?.specialties?.length ? existing.specialties.join(', ') : 'VIP Welcome, Live Show'
  );
  const [photoAsset, setPhotoAsset] = useState(null);
  const [existingPhotoUrl, setExistingPhotoUrl] = useState(existing?.photo?.url || '');
  const [pendingAsset, setPendingAsset] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!existing) {
      artistService
        .getMyProfile()
        .then((a) => {
          if (a) {
            if (a.isProfileComplete) setIsEditing(true);
            if (a.category) setCategory(a.category);
            if (a.displayName) setDisplayName(a.displayName);
            if (a.specialty) setSpecialty(a.specialty);
            if (a.city) setCity(a.city);
            if (a.experienceYears) setExperienceYears(String(a.experienceYears));
            if (a.basePrice) setBasePrice(String(a.basePrice));
            if (a.bio) setBio(a.bio);
            if (a.languages?.length) setLanguages(a.languages.join(', '));
            if (a.specialties?.length) setSpecialties(a.specialties.join(', '));
            if (a.photo?.url) setExistingPhotoUrl(a.photo.url);
          }
        })
        .catch(() => {});
    }
  }, []);

  const pickPhoto = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      return toast.error('Photo library permission is required');
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: false,
      quality: 0.8,
    });
    if (!result.canceled && result.assets?.[0]) {
      const picked = result.assets[0];
      const mime = String(picked.mimeType || '').toLowerCase();
      if (mime && !['image/jpeg', 'image/jpg', 'image/png', 'image/webp'].includes(mime)) {
        return toast.error('Only JPG, PNG, or WebP images are supported');
      }
      if (typeof picked.fileSize === 'number' && picked.fileSize > 5 * 1024 * 1024) {
        return toast.error('Artist photo must be 5 MB or smaller');
      }
      setPendingAsset(picked);
    }
  };

  const handleSave = async () => {
    if (!photoAsset && !existingPhotoUrl) {
      return toast.error('Artist profile photo is compulsory');
    }
    if (displayName.trim().length < 2) {
      return toast.error('Display name must be at least 2 characters');
    }
    if (specialty.trim().length < 3) {
      return toast.error('Specialty must be at least 3 characters');
    }
    if (!city.trim()) {
      return toast.error('Please enter your primary city');
    }
    if (bio.trim().length < 10) {
      return toast.error('Bio must be at least 10 characters');
    }
    const expYears = Number(experienceYears);
    if (!Number.isFinite(expYears) || expYears < 0 || expYears > 70) {
      return toast.error('Experience years must be between 0 and 70');
    }
    if (!Number(basePrice) || Number(basePrice) < 500) {
      return toast.error('Enter a valid base price (minimum ₹500)');
    }

    const formData = new FormData();
    formData.append('category', category);
    formData.append('displayName', displayName.trim());
    formData.append('specialty', specialty.trim());
    formData.append('city', city.trim());
    formData.append('experienceYears', String(Math.max(0, Number(experienceYears) || 1)));
    formData.append('basePrice', String(Number(basePrice)));
    formData.append('bio', bio.trim());
    formData.append('languages', languages);
    formData.append('specialties', specialties);

    if (photoAsset) {
      formData.append('photo', {
        uri: photoAsset.uri,
        type: photoAsset.mimeType || 'image/jpeg',
        name: photoAsset.fileName || 'artist-photo.jpg',
      });
    }

    setSaving(true);
    try {
      const saved = await artistService.saveMyProfile(formData);
      toast.success('Artist profile saved & published!');
      if (isEditing && navigation.canGoBack()) {
        navigation.goBack();
      } else {
        navigation.replace('ArtistTabs', { artist: saved });
      }
    } catch (err) {
      toast.error(err.response?.data?.message || err.message || 'Could not save artist profile');
    } finally {
      setSaving(false);
    }
  };

  const previewUri = photoAsset?.uri || existingPhotoUrl;

  return (
    <SafeScreen style={{ flex: 1, backgroundColor: colors.background }}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
        {/* Top Bar */}
        <View
          style={[
            styles.topBar,
            { borderBottomColor: colors.border, backgroundColor: colors.background },
          ]}
        >
          {isEditing && navigation.canGoBack() ? (
            <TouchableOpacity onPress={() => navigation.goBack()} style={styles.iconBtn}>
              <Feather name="arrow-left" size={20} color={colors.textPrimary} />
            </TouchableOpacity>
          ) : (
            <View style={{ width: 36 }} />
          )}
          <Text style={[styles.headerTitle, { color: colors.textPrimary }]}>
            {isEditing ? 'Edit Artist Profile' : 'Artist Onboarding'}
          </Text>
          <View style={{ flexDirection: 'row', gap: 10 }}>
            <TouchableOpacity onPress={toggleTheme} style={styles.iconBtn}>
              <Feather name={isDark ? 'sun' : 'moon'} size={19} color={colors.primary} />
            </TouchableOpacity>
            {!isEditing && (
              <TouchableOpacity onPress={logout} style={styles.iconBtn}>
                <Feather name="log-out" size={18} color={colors.error} />
              </TouchableOpacity>
            )}
          </View>
        </View>

        <ScrollView
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Compulsory Photo Picker */}
          <View style={styles.photoSection}>
            <TouchableOpacity
              onPress={pickPhoto}
              activeOpacity={0.85}
              style={[
                styles.photoRing,
                { backgroundColor: colors.surface, borderColor: colors.primary },
              ]}
            >
              {previewUri ? (
                <Image source={{ uri: previewUri }} style={styles.photoImg} />
              ) : (
                <View style={styles.photoPlaceholder}>
                  <Ionicons name="camera" size={32} color={colors.primary} />
                  <Text style={[styles.photoHint, { color: colors.textSecondary }]}>
                    Add Photo *
                  </Text>
                </View>
              )}
            </TouchableOpacity>
            <Text style={[styles.photoCaption, { color: colors.textSecondary }]}>
              Compulsory artist portrait (shown on Namastey App &amp; Website)
            </Text>
          </View>

          {/* Category Picker */}
          <Text style={[styles.sectionLabel, { color: colors.textPrimary }]}>
            Select Your Category *
          </Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.catScroll}
          >
            {WELCOME_CATEGORIES.map((cat) => {
              const active = category === cat.id;
              return (
                <TouchableOpacity
                  key={cat.id}
                  onPress={() => setCategory(cat.id)}
                  style={[
                    styles.catChip,
                    {
                      backgroundColor: active ? colors.primary : colors.surface,
                      borderColor: active ? colors.primary : colors.border,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.catChipText,
                      { color: active ? '#FFFFFF' : colors.textPrimary },
                    ]}
                  >
                    {cat.title}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>

          {/* Form Fields */}
          <View
            style={[
              styles.card,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <Input
              label="Stage / Display Name *"
              value={displayName}
              onChangeText={setDisplayName}
              placeholder="e.g. Aarav Mehta"
            />
            <Input
              label="Specialty / Title *"
              value={specialty}
              onChangeText={setSpecialty}
              placeholder="e.g. Sufi & Acoustic Vocalist"
            />
            <Input
              label="Base City *"
              value={city}
              onChangeText={setCity}
              placeholder="e.g. Mumbai"
            />

            <View style={styles.row2}>
              <View style={{ flex: 1 }}>
                <Input
                  label="Experience (Years)"
                  value={experienceYears}
                  onChangeText={setExperienceYears}
                  keyboardType="numeric"
                  placeholder="3"
                />
              </View>
              <View style={{ flex: 1 }}>
                <Input
                  label="Base Price (₹) *"
                  value={basePrice}
                  onChangeText={setBasePrice}
                  keyboardType="numeric"
                  placeholder="15000"
                />
              </View>
            </View>

            <Input
              label="About / Bio *"
              value={bio}
              onChangeText={setBio}
              placeholder="Describe your performance style, past shows, and vibe..."
              multiline
              numberOfLines={3}
            />
            <Input
              label="Languages (comma separated)"
              value={languages}
              onChangeText={setLanguages}
              placeholder="Hindi, English, Punjabi"
            />
            <Input
              label="Specialties (comma separated)"
              value={specialties}
              onChangeText={setSpecialties}
              placeholder="Airport VIP Welcome, Sangeet Night, Corporate Gala"
            />

            <Button
              title={isEditing ? 'Save Changes' : 'Publish & Open Dashboard'}
              onPress={handleSave}
              loading={saving}
              style={{ marginTop: 8 }}
            />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      <PhotoConfirmModal
        visible={Boolean(pendingAsset)}
        asset={pendingAsset}
        onConfirm={(asset) => {
          setPhotoAsset(asset);
          setPendingAsset(null);
        }}
        onChangePhoto={pickPhoto}
        onClose={() => setPendingAsset(null)}
      />
    </SafeScreen>
  );
};

const styles = StyleSheet.create({
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  iconBtn: { padding: 6 },
  headerTitle: { fontSize: 17, fontWeight: '800' },
  scroll: { padding: 16, paddingBottom: 40 },
  photoSection: { alignItems: 'center', marginBottom: 20 },
  photoRing: {
    width: 112,
    height: 112,
    borderRadius: 56,
    borderWidth: 2.5,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  photoImg: { width: '100%', height: '100%' },
  photoPlaceholder: { alignItems: 'center', justifyContent: 'center', gap: 4 },
  photoHint: { fontSize: 11, fontWeight: '700' },
  photoCaption: { fontSize: 12, marginTop: 8, textAlign: 'center' },
  sectionLabel: { fontSize: 14, fontWeight: '700', marginBottom: 8 },
  catScroll: { gap: 8, paddingBottom: 14 },
  catChip: {
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 20,
    borderWidth: 1,
  },
  catChipText: { fontSize: 12, fontWeight: '700' },
  card: {
    borderRadius: 20,
    borderWidth: 1,
    padding: 16,
  },
  row2: { flexDirection: 'row', gap: 10 },
});

export default ArtistSetupScreen;

