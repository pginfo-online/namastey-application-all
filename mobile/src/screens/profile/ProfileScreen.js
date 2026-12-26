import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Alert,
  KeyboardAvoidingView,
  StyleSheet,
  Platform,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { LinearGradient } from 'expo-linear-gradient';
import * as ImagePicker from 'expo-image-picker';
import { Feather, Ionicons } from '@expo/vector-icons';
import Avatar from '../../components/ui/Avatar';
import Input from '../../components/ui/Input';
import Button from '../../components/ui/Button';
import Card from '../../components/ui/Card';
import PhotoConfirmModal from '../../components/ui/PhotoConfirmModal';
import useTheme from '../../hooks/useTheme';
import useAuth from '../../hooks/useAuth';
import useToast from '../../hooks/useToast';
import useWishlistStore from '../../store/wishlistStore';
import { showAppAlert } from '../../store/uiStore';
import api from '../../services/api';
import {
  normalizeIndianMobile,
  validateImageAsset,
  validateMobile,
  validateName,
} from '../../utils/validators';

const ProfileScreen = ({ navigation }) => {
  const { theme, isDark, toggleTheme } = useTheme();
  const { colors, spacing } = theme;
  const { user, logout, updateUser } = useAuth();
  const wishlistCount = useWishlistStore((s) => s.items.length);
  const toast = useToast();
  const insets = useSafeAreaInsets();

  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(user?.name || '');
  const [mobile, setMobile] = useState(user?.mobile || '');
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [pendingAsset, setPendingAsset] = useState(null);

  React.useEffect(() => {
    setName(user?.name || '');
    setMobile(user?.mobile || '');
  }, [user?.name, user?.mobile]);

  const handleSave = async () => {
    const cleanName = name.trim();
    const cleanMobile = normalizeIndianMobile(mobile);
    if (!validateName(cleanName)) {
      return toast.error('Name must be between 2 and 50 characters');
    }
    if (!validateMobile(cleanMobile)) {
      return toast.error('Enter a valid 10-digit Indian mobile number');
    }
    setSaving(true);
    try {
      const res = await api.put('/users/profile', { name: cleanName, mobile: cleanMobile });
      updateUser(res.data.user);
      toast.success('Profile updated!');
      setEditing(false);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed');
    } finally {
      setSaving(false);
    }
  };

  const handlePhotoUpload = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      return toast.error('Permission denied to access photos');
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: false,
      quality: 0.8,
    });
    if (!result.canceled && result.assets?.[0]) {
      const imgErr = validateImageAsset(result.assets[0]);
      if (imgErr) return toast.error(imgErr);
      setPendingAsset(result.assets[0]);
    }
  };

  const handleConfirmPhoto = async (asset) => {
    const imgErr = validateImageAsset(asset);
    if (imgErr) return toast.error(imgErr);
    const formData = new FormData();
    formData.append('photo', {
      uri: asset.uri,
      type: asset.mimeType || 'image/jpeg',
      name: asset.fileName || 'profile.jpg',
    });

    setUploading(true);
    try {
      const res = await api.post('/users/profile-photo', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      updateUser(res.data.user);
      toast.success('Photo updated!');
      setPendingAsset(null);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Photo upload failed');
    } finally {
      setUploading(false);
    }
  };

  const handleLogout = () => {
    showAppAlert(
      'Sign Out',
      'Are you sure you want to sign out of Namastey?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Sign Out', style: 'destructive', onPress: logout },
      ],
      'danger'
    );
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <StatusBar style={isDark ? 'light' : 'dark'} />

      {/* Header with Theme Toggle */}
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
        <Text style={[styles.headerTitle, { color: colors.textPrimary }]}>Profile</Text>
        <TouchableOpacity
          onPress={toggleTheme}
          activeOpacity={0.75}
          style={[
            styles.themeBtn,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
          accessibilityLabel="Toggle light or dark mode"
        >
          <Feather name={isDark ? 'sun' : 'moon'} size={18} color={colors.primary} />
          <Text style={[styles.themeLabel, { color: colors.textPrimary }]}>
            {isDark ? 'Light' : 'Dark'}
          </Text>
        </TouchableOpacity>
      </View>

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
        <ScrollView
          contentContainerStyle={styles.scroll}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* Gradient Hero Profile Card */}
          <LinearGradient
            colors={isDark ? ['#2A1812', '#17141A'] : ['#FF6B35', '#D94B1C']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={[
              styles.heroCard,
              { borderColor: isDark ? colors.primary + '55' : 'transparent' },
            ]}
          >
            <TouchableOpacity onPress={handlePhotoUpload} activeOpacity={0.85}>
              <View style={styles.avatarRing}>
                <Avatar
                  uri={user?.profilePhoto?.url}
                  name={user?.name}
                  size={88}
                />
              </View>
              <View style={[styles.cameraBtn, { backgroundColor: colors.primary }]}>
                <Feather name={uploading ? 'loader' : 'camera'} size={14} color="#fff" />
              </View>
            </TouchableOpacity>

            <Text style={styles.userName}>{user?.name || 'Namastey Member'}</Text>
            <Text style={styles.userEmail}>{user?.email}</Text>

            <View style={styles.rolePill}>
              <Ionicons name="sparkles" size={12} color="#FFFFFF" />
              <Text style={styles.rolePillText}>
                {user?.role === 'artist' ? 'Verified Artist' : 'Namastey Welcomer'}
              </Text>
            </View>
          </LinearGradient>

          {/* Quick Shortcuts: Wish List & My Bookings */}
          <View style={styles.quickGrid}>
            <TouchableOpacity
              activeOpacity={0.88}
              onPress={() => navigation.navigate('Wishlist')}
              style={[
                styles.quickCard,
                { backgroundColor: colors.surface, borderColor: colors.border },
              ]}
            >
              <View style={[styles.quickIcon, { backgroundColor: '#F25C3820' }]}>
                <Ionicons name="heart" size={20} color="#F25C38" />
              </View>
              <Text style={[styles.quickValue, { color: colors.textPrimary }]}>
                {wishlistCount}
              </Text>
              <Text style={[styles.quickLabel, { color: colors.textSecondary }]}>
                Wish Booking List
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              activeOpacity={0.88}
              onPress={() => navigation.navigate('MyBookings')}
              style={[
                styles.quickCard,
                { backgroundColor: colors.surface, borderColor: colors.border },
              ]}
            >
              <View style={[styles.quickIcon, { backgroundColor: '#3B82F620' }]}>
                <Ionicons name="calendar" size={20} color="#3B82F6" />
              </View>
              <Text style={[styles.quickValue, { color: colors.textPrimary }]}>View</Text>
              <Text style={[styles.quickLabel, { color: colors.textSecondary }]}>
                My Bookings
              </Text>
            </TouchableOpacity>
          </View>

          {/* Personal Info Form */}
          <View style={{ paddingHorizontal: spacing[4], marginTop: spacing[4] }}>
            <Card>
              <View style={styles.cardHeaderRow}>
                <Text style={[styles.cardTitle, { color: colors.textPrimary }]}>
                  Personal Info
                </Text>
                {!editing && (
                  <TouchableOpacity
                    onPress={() => setEditing(true)}
                    style={[styles.editChip, { backgroundColor: colors.primary + '18' }]}
                  >
                    <Feather name="edit-2" size={13} color={colors.primary} />
                    <Text style={[styles.editChipText, { color: colors.primary }]}>Edit</Text>
                  </TouchableOpacity>
                )}
              </View>

              <Input
                label="Full Name"
                value={name}
                onChangeText={setName}
                placeholder="Your full name"
                editable={editing}
                autoCapitalize="words"
                leftIcon={<Feather name="user" size={16} color={colors.textTertiary} />}
              />
              <Input
                label="Email"
                value={user?.email || ''}
                editable={false}
                leftIcon={<Feather name="mail" size={16} color={colors.textTertiary} />}
                style={{ opacity: 0.65 }}
              />
              <Input
                label="Mobile Number"
                value={mobile}
                onChangeText={setMobile}
                keyboardType="phone-pad"
                maxLength={10}
                editable={editing}
                leftIcon={<Feather name="phone" size={16} color={colors.textTertiary} />}
                style={{ marginBottom: editing ? spacing[3] : 0 }}
              />

              {editing && (
                <View style={styles.editButtons}>
                  <Button
                    title="Save Changes"
                    onPress={handleSave}
                    loading={saving}
                    style={{ flex: 1, marginRight: 8 }}
                  />
                  <Button
                    title="Cancel"
                    variant="secondary"
                    onPress={() => {
                      setName(user?.name || '');
                      setMobile(user?.mobile || '');
                      setEditing(false);
                    }}
                    style={{ flex: 1 }}
                  />
                </View>
              )}
            </Card>

            {/* Sign Out */}
            <Button
              title="Sign Out"
              variant="danger"
              onPress={handleLogout}
              leftIcon={<Feather name="log-out" size={18} color={colors.error} />}
              style={{ marginTop: spacing[5] }}
            />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      <PhotoConfirmModal
        visible={Boolean(pendingAsset)}
        asset={pendingAsset}
        uploading={uploading}
        onConfirm={handleConfirmPhoto}
        onChangePhoto={handlePhotoUpload}
        onClose={() => setPendingAsset(null)}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  headerTitle: { fontSize: 26, fontWeight: '800', letterSpacing: -0.5 },
  themeBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 18,
    borderWidth: 1,
  },
  themeLabel: { fontSize: 12, fontWeight: '700' },
  scroll: { flexGrow: 1, paddingBottom: 140 },
  heroCard: {
    marginHorizontal: 16,
    marginTop: 16,
    borderRadius: 24,
    paddingVertical: 24,
    paddingHorizontal: 18,
    alignItems: 'center',
    borderWidth: 1,
  },
  avatarRing: {
    padding: 3,
    borderRadius: 50,
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.45)',
  },
  cameraBtn: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#fff',
  },
  userName: {
    fontSize: 22,
    fontWeight: '800',
    color: '#FFFFFF',
    marginTop: 12,
    letterSpacing: -0.3,
  },
  userEmail: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.8)',
    marginTop: 2,
  },
  rolePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginTop: 10,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 14,
    backgroundColor: 'rgba(0,0,0,0.28)',
  },
  rolePillText: { color: '#FFFFFF', fontSize: 11, fontWeight: '700' },
  quickGrid: {
    flexDirection: 'row',
    gap: 12,
    paddingHorizontal: 16,
    marginTop: 14,
  },
  quickCard: {
    flex: 1,
    padding: 15,
    borderRadius: 20,
    borderWidth: 1,
    gap: 4,
  },
  quickIcon: {
    width: 36,
    height: 36,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  quickValue: { fontSize: 20, fontWeight: '800' },
  quickLabel: { fontSize: 12, fontWeight: '600' },
  cardHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  cardTitle: { fontSize: 16, fontWeight: '800' },
  editChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
  },
  editChipText: { fontSize: 12, fontWeight: '700' },
  editButtons: { flexDirection: 'row', marginTop: 4 },
});

export default ProfileScreen;
