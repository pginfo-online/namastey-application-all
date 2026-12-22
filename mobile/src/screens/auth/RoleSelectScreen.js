import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Image,
  ScrollView,
  StyleSheet,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Feather, Ionicons } from '@expo/vector-icons';
import SafeScreen from '../../components/layout/SafeScreen';
import useTheme from '../../hooks/useTheme';

const RoleSelectScreen = ({ navigation }) => {
  const { theme, isDark, toggleTheme } = useTheme();
  const { colors } = theme;

  return (
    <SafeScreen style={[styles.root, { backgroundColor: colors.background }]}>
      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        {/* Top Bar with Theme Toggle */}
        <View style={styles.topRow}>
          <View style={styles.brandRow}>
            <Image
              source={require('../../../assets/images/logo.png')}
              style={[styles.logo, { borderColor: colors.border }]}
            />
            <Text style={[styles.brandName, { color: colors.textPrimary }]}>Namastey</Text>
          </View>

          <TouchableOpacity
            onPress={toggleTheme}
            activeOpacity={0.8}
            style={[
              styles.themeBtn,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <Feather
              name={isDark ? 'sun' : 'moon'}
              size={18}
              color={colors.primary}
            />
            <Text style={[styles.themeText, { color: colors.textPrimary }]}>
              {isDark ? 'Light' : 'Dark'}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Hero Heading */}
        <View style={styles.heroWrap}>
          <Text style={[styles.eyebrow, { color: colors.primary }]}>
            WELCOME LIKE NEVER BEFORE
          </Text>
          <Text style={[styles.title, { color: colors.textPrimary }]}>
            How would you like to use Namastey?
          </Text>
          <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
            Choose your experience to continue—book curated welcomes &amp; live artists, or
            showcase your talent and manage your shows.
          </Text>
        </View>

        {/* Card 1: Welcomer / User */}
        <TouchableOpacity
          activeOpacity={0.9}
          onPress={() => navigation.navigate('Register', { selectedRole: 'customer' })}
          style={[
            styles.roleCard,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <LinearGradient
            colors={['#FF6B35', '#E05520']}
            style={styles.iconCircle}
          >
            <Ionicons name="sparkles" size={26} color="#FFFFFF" />
          </LinearGradient>

          <View style={styles.roleBody}>
            <View style={styles.roleHeaderRow}>
              <Text style={[styles.roleTitle, { color: colors.textPrimary }]}>
                Join as a Welcomer
              </Text>
              <View style={[styles.badge, { backgroundColor: colors.primary + '22' }]}>
                <Text style={[styles.badgeText, { color: colors.primary }]}>User</Text>
              </View>
            </View>
            <Text style={[styles.roleDesc, { color: colors.textSecondary }]}>
              Book airport VIP welcomes, explore 12 live artist categories, and reserve live shows.
            </Text>
          </View>

          <Feather name="chevron-right" size={22} color={colors.textTertiary} />
        </TouchableOpacity>

        {/* Card 2: Register as an Artist */}
        <TouchableOpacity
          activeOpacity={0.9}
          onPress={() => navigation.navigate('Register', { selectedRole: 'artist' })}
          style={[
            styles.roleCard,
            { backgroundColor: colors.surface, borderColor: colors.primary + '66' },
          ]}
        >
          <LinearGradient
            colors={['#8B5CF6', '#6D28D9']}
            style={styles.iconCircle}
          >
            <Ionicons name="mic" size={26} color="#FFFFFF" />
          </LinearGradient>

          <View style={styles.roleBody}>
            <View style={styles.roleHeaderRow}>
              <Text style={[styles.roleTitle, { color: colors.textPrimary }]}>
                Register as an Artist
              </Text>
              <View style={[styles.badge, { backgroundColor: '#8B5CF622' }]}>
                <Text style={[styles.badgeText, { color: '#8B5CF6' }]}>Performer</Text>
              </View>
            </View>
            <Text style={[styles.roleDesc, { color: colors.textSecondary }]}>
              Upload your photo &amp; portfolio, go live on Namastey, and approve show requests from your dashboard.
            </Text>
          </View>

          <Feather name="chevron-right" size={22} color={colors.textTertiary} />
        </TouchableOpacity>

        {/* Already have an account */}
        <View style={styles.signInBox}>
          <Text style={[styles.signInPrompt, { color: colors.textSecondary }]}>
            Already have a Namastey account?
          </Text>
          <TouchableOpacity
            activeOpacity={0.85}
            onPress={() => navigation.navigate('Login')}
            style={[
              styles.signInBtn,
              { backgroundColor: colors.surfaceElevated, borderColor: colors.border },
            ]}
          >
            <Text style={[styles.signInBtnText, { color: colors.textPrimary }]}>
              Sign In to Existing Account
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeScreen>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1 },
  scroll: {
    flexGrow: 1,
    paddingHorizontal: 20,
    paddingTop: 14,
    paddingBottom: 36,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 28,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  logo: {
    width: 40,
    height: 40,
    borderRadius: 12,
    borderWidth: 1,
  },
  brandName: {
    fontSize: 22,
    fontWeight: '800',
    letterSpacing: -0.3,
  },
  themeBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
  },
  themeText: {
    fontSize: 12,
    fontWeight: '700',
  },
  heroWrap: {
    marginBottom: 26,
  },
  eyebrow: {
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1.5,
    marginBottom: 8,
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    lineHeight: 34,
  },
  subtitle: {
    fontSize: 14,
    lineHeight: 20,
    marginTop: 8,
  },
  roleCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    padding: 18,
    borderRadius: 22,
    borderWidth: 1.5,
    marginBottom: 16,
  },
  iconCircle: {
    width: 54,
    height: 54,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  roleBody: {
    flex: 1,
  },
  roleHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 4,
  },
  roleTitle: {
    fontSize: 17,
    fontWeight: '800',
  },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
  },
  badgeText: {
    fontSize: 10,
    fontWeight: '800',
    textTransform: 'uppercase',
  },
  roleDesc: {
    fontSize: 12.5,
    lineHeight: 18,
  },
  signInBox: {
    marginTop: 18,
    alignItems: 'center',
    gap: 12,
  },
  signInPrompt: {
    fontSize: 13,
  },
  signInBtn: {
    width: '100%',
    paddingVertical: 14,
    borderRadius: 16,
    borderWidth: 1,
    alignItems: 'center',
  },
  signInBtnText: {
    fontSize: 14,
    fontWeight: '700',
  },
});

export default RoleSelectScreen;

