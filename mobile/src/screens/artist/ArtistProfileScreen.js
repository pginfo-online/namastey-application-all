import React, { useCallback, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Image,
  Alert,
  StyleSheet,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Feather } from '@expo/vector-icons';
import SafeScreen from '../../components/layout/SafeScreen';
import useAuth from '../../hooks/useAuth';
import useTheme from '../../hooks/useTheme';
import { showAppAlert } from '../../store/uiStore';
import artistService from '../../services/artist.service';

const ArtistProfileScreen = ({ navigation }) => {
  const { user, logout } = useAuth();
  const { theme, isDark, toggleTheme } = useTheme();
  const { colors } = theme;
  const [artist, setArtist] = useState(null);

  useFocusEffect(
    useCallback(() => {
      artistService
        .getMyProfile()
        .then(setArtist)
        .catch(() => {});
    }, [])
  );

  const handleLogout = () => {
    showAppAlert(
      'Sign Out',
      'Are you sure you want to sign out of Artist Studio?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Sign Out', style: 'destructive', onPress: logout },
      ],
      'danger'
    );
  };

  return (
    <SafeScreen style={{ flex: 1, backgroundColor: colors.background }}>
      <View style={[styles.header, { borderBottomColor: colors.border }]}>
        <Text style={[styles.headerTitle, { color: colors.textPrimary }]}>Artist Profile</Text>
        <TouchableOpacity onPress={toggleTheme}>
          <Feather name={isDark ? 'sun' : 'moon'} size={21} color={colors.primary} />
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <View
          style={[
            styles.profileCard,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <Image
            source={
              artist?.photo?.url
                ? { uri: artist.photo.url }
                : require('../../../assets/images/logo.png')
            }
            style={[styles.photo, { borderColor: colors.primary }]}
          />
          <Text style={[styles.name, { color: colors.textPrimary }]}>
            {artist?.displayName || user?.name}
          </Text>
          <Text style={[styles.specialty, { color: colors.primary }]}>
            {artist?.specialty || 'Artist Performer'}
          </Text>
          <Text style={[styles.meta, { color: colors.textSecondary }]}>
            {artist?.city || 'India'} • ₹{artist?.basePrice || 15000} • {artist?.experienceYears || 1}+ yrs
          </Text>
          {artist?.bio ? (
            <Text style={[styles.bio, { color: colors.textSecondary }]}>{artist.bio}</Text>
          ) : null}
        </View>

        {/* Actions */}
        <TouchableOpacity
          onPress={() => navigation.navigate('ArtistSetup', { artist })}
          style={[
            styles.rowBtn,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <Feather name="edit-3" size={18} color={colors.primary} />
          <Text style={[styles.rowText, { color: colors.textPrimary }]}>
            Edit Artist Details &amp; Photo
          </Text>
          <Feather name="chevron-right" size={18} color={colors.textTertiary} />
        </TouchableOpacity>

        <TouchableOpacity
          onPress={toggleTheme}
          style={[
            styles.rowBtn,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <Feather name={isDark ? 'sun' : 'moon'} size={18} color={colors.primary} />
          <Text style={[styles.rowText, { color: colors.textPrimary }]}>
            Switch to {isDark ? 'Light' : 'Dark'} Mode
          </Text>
          <Feather name="chevron-right" size={18} color={colors.textTertiary} />
        </TouchableOpacity>

        <TouchableOpacity
          onPress={handleLogout}
          style={[
            styles.rowBtn,
            { backgroundColor: colors.surface, borderColor: colors.error + '44' },
          ]}
        >
          <Feather name="log-out" size={18} color={colors.error} />
          <Text style={[styles.rowText, { color: colors.error }]}>Sign Out</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeScreen>
  );
};

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  headerTitle: { fontSize: 20, fontWeight: '800' },
  scroll: { padding: 16, paddingBottom: 110, gap: 12 },
  profileCard: {
    alignItems: 'center',
    padding: 22,
    borderRadius: 22,
    borderWidth: 1,
    marginBottom: 4,
  },
  photo: { width: 96, height: 96, borderRadius: 48, borderWidth: 2.5, marginBottom: 12 },
  name: { fontSize: 21, fontWeight: '800' },
  specialty: { fontSize: 13, fontWeight: '700', marginTop: 2 },
  meta: { fontSize: 12, marginTop: 4 },
  bio: { fontSize: 13, textAlign: 'center', lineHeight: 19, marginTop: 10 },
  rowBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
  },
  rowText: { flex: 1, fontSize: 14, fontWeight: '700' },
});

export default ArtistProfileScreen;

