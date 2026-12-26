import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  View, Text, ScrollView, KeyboardAvoidingView,
  Platform, TouchableOpacity, StyleSheet, ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Feather } from '@expo/vector-icons';
import Input from '../../components/ui/Input';
import Button from '../../components/ui/Button';
import useAuth from '../../hooks/useAuth';
import useToast from '../../hooks/useToast';
import useTheme from '../../hooks/useTheme';
import useSmsOtpHelper from '../../hooks/useSmsOtpHelper';
import authService from '../../services/auth.service';
import { getRecentMobiles, saveRecentMobile } from '../../utils/mobileSuggestions';
import {
  extractSixDigitOtp,
  normalizeIndianMobile,
  validateEmail,
  validateMobile,
  validateName,
  validatePassword,
} from '../../utils/validators';

const RegisterScreen = ({ navigation, route }) => {
  const { theme } = useTheme();
  const { colors, spacing } = theme;
  const { register, isLoading } = useAuth();
  const toast = useToast();

  const initialRole = route?.params?.selectedRole === 'artist' ? 'artist' : 'customer';
  const [selectedRole, setSelectedRole] = useState(initialRole);
  const [form, setForm] = useState({ name: '', email: '', mobile: '', password: '' });
  const [otp, setOtp] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [otpVerified, setOtpVerified] = useState(false);
  const [otpLoading, setOtpLoading] = useState(false);
  const [cooldown, setCooldown] = useState(0);
  const [devOtpHint, setDevOtpHint] = useState('');
  const [recentMobiles, setRecentMobiles] = useState([]);
  const [errors, setErrors] = useState({});
  const lastAutoOtpRef = useRef('');
  const otpInputRef = useRef(null);
  const phoneHintTriedRef = useRef(false);

  const handleIncomingSmsOtp = useCallback((code) => {
    setOtp(extractSixDigitOtp(code));
  }, []);

  const { hasNativeSmsSupport, requestPhoneNumberHint } = useSmsOtpHelper({
    active: otpSent && !otpVerified,
    onOtpReceived: handleIncomingSmsOtp,
  });

  useEffect(() => {
    getRecentMobiles().then(setRecentMobiles);
  }, []);

  useEffect(() => {
    if (otpSent && !otpVerified) {
      const t = setTimeout(() => otpInputRef.current?.focus(), 200);
      return () => clearTimeout(t);
    }
    return undefined;
  }, [otpSent, otpVerified]);

  useEffect(() => {
    if (cooldown <= 0) return undefined;
    const t = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [cooldown]);

  const update = (key, val) => {
    setForm((p) => ({ ...p, [key]: val }));
    if (key === 'mobile') {
      setOtpVerified(false);
      setOtpSent(false);
      setOtp('');
      setDevOtpHint('');
      lastAutoOtpRef.current = '';
    }
  };

  const handleSendOtp = async () => {
    const mobile = form.mobile.trim();
    if (!validateMobile(mobile)) {
      setErrors((e) => ({ ...e, mobile: 'Enter a valid 10-digit mobile number' }));
      return;
    }
    setErrors((e) => ({ ...e, mobile: undefined, otp: undefined }));
    setOtpLoading(true);
    try {
      const data = await authService.sendOtp(mobile, 'register');
      setOtpSent(true);
      setOtpVerified(false);
      lastAutoOtpRef.current = '';
      setCooldown(30);
      setDevOtpHint(data?.devOtp || '');
      toast.success(`OTP sent to +91 ${mobile}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to send OTP');
    } finally {
      setOtpLoading(false);
    }
  };

  const handleVerifyOtp = async (codeOverride) => {
    const mobile = form.mobile.trim();
    const code = (typeof codeOverride === 'string' ? codeOverride : otp).trim();
    if (!/^\d{6}$/.test(code)) {
      setErrors((e) => ({ ...e, otp: 'Enter the 6-digit SMS OTP' }));
      return;
    }
    setErrors((e) => ({ ...e, otp: undefined }));
    setOtpLoading(true);
    try {
      await authService.verifyOtp(mobile, code, 'register');
      await saveRecentMobile(mobile);
      setOtpVerified(true);
      toast.success('Mobile number verified!');
    } catch (err) {
      lastAutoOtpRef.current = '';
      toast.error(err.response?.data?.message || 'Invalid OTP');
    } finally {
      setOtpLoading(false);
    }
  };

  // Auto-verify OTP as soon as all 6 digits are filled (via SMS autofill, paste, or typing)
  useEffect(() => {
    if (
      otpSent &&
      !otpVerified &&
      !otpLoading &&
      /^\d{6}$/.test(otp) &&
      otp !== lastAutoOtpRef.current
    ) {
      lastAutoOtpRef.current = otp;
      handleVerifyOtp(otp);
    }
  }, [otp, otpSent, otpVerified, otpLoading]);

  const validate = () => {
    const e = {};
    if (!validateName(form.name)) e.name = 'Name must be at least 2 characters';
    if (!form.email.trim()) e.email = 'Email is required';
    else if (!validateEmail(form.email)) e.email = 'Enter a valid email';
    if (!form.mobile.trim()) e.mobile = 'Mobile is required';
    else if (!validateMobile(form.mobile)) e.mobile = 'Enter a valid 10-digit mobile number';
    if (!otpVerified) e.otp = 'Please verify your mobile number via SMS OTP';
    if (!validatePassword(form.password)) e.password = 'Minimum 6 characters';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleRegister = async () => {
    if (!validate()) return;
    const result = await register({
      name: form.name.trim(),
      email: form.email.toLowerCase().trim(),
      mobile: form.mobile.trim(),
      password: form.password,
      role: selectedRole,
    });
    if (result.success) {
      toast.success(
        selectedRole === 'artist'
          ? 'Artist account created! Complete your profile 🎨'
          : 'Account created! Welcome 🙏'
      );
    } else {
      toast.error(result.message);
    }
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }} edges={['top', 'bottom']}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
        <ScrollView
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Header */}
          <LinearGradient
            colors={colors.gradientHero}
            style={styles.hero}
          >
            <TouchableOpacity
              onPress={() => navigation.goBack()}
              style={{ position: 'absolute', top: 16, left: 16, padding: 8 }}
            >
              <Feather name="arrow-left" size={22} color="#fff" />
            </TouchableOpacity>
            <Text style={styles.heroEmoji}>{selectedRole === 'artist' ? '🎤' : '✨'}</Text>
            <Text style={styles.heroTitle}>
              {selectedRole === 'artist' ? 'Artist Sign Up' : 'Join Namastey'}
            </Text>
            <Text style={styles.heroSubtitle}>
              {selectedRole === 'artist'
                ? 'Create your performer account'
                : 'Create your welcomer account'}
            </Text>
          </LinearGradient>

          {/* Form */}
          <View style={[styles.formCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            {/* Role Toggle */}
            <View
              style={{
                flexDirection: 'row',
                backgroundColor: colors.background,
                borderRadius: 14,
                padding: 4,
                marginBottom: 16,
                borderWidth: 1,
                borderColor: colors.border,
              }}
            >
              {[
                { id: 'customer', label: 'Welcomer' },
                { id: 'artist', label: 'Artist' },
              ].map((r) => {
                const active = selectedRole === r.id;
                return (
                  <TouchableOpacity
                    key={r.id}
                    onPress={() => setSelectedRole(r.id)}
                    style={{
                      flex: 1,
                      paddingVertical: 9,
                      borderRadius: 10,
                      alignItems: 'center',
                      backgroundColor: active ? colors.primary : 'transparent',
                    }}
                  >
                    <Text
                      style={{
                        fontSize: 13,
                        fontWeight: '700',
                        color: active ? '#FFFFFF' : colors.textSecondary,
                      }}
                    >
                      {r.label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
            <Input
              label="Full Name"
              value={form.name}
              onChangeText={(v) => update('name', v)}
              placeholder="Your full name"
              autoCapitalize="words"
              leftIcon={<Feather name="user" size={18} color={colors.textTertiary} />}
              errorMessage={errors.name}
            />
            <Input
              label="Email"
              value={form.email}
              onChangeText={(v) => update('email', v)}
              placeholder="you@example.com"
              keyboardType="email-address"
              autoCapitalize="none"
              leftIcon={<Feather name="mail" size={18} color={colors.textTertiary} />}
              errorMessage={errors.email}
            />
            <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 8 }}>
              <View style={{ flex: 1 }}>
                <Input
                  label="Mobile Number"
                  value={form.mobile}
                  onChangeText={(v) => update('mobile', normalizeIndianMobile(v))}
                  onFocus={async () => {
                    if (hasNativeSmsSupport && !form.mobile && !phoneHintTriedRef.current) {
                      phoneHintTriedRef.current = true;
                      const picked = await requestPhoneNumberHint();
                      if (picked) update('mobile', picked);
                    }
                  }}
                  placeholder="10-digit mobile number"
                  keyboardType="phone-pad"
                  textContentType="telephoneNumber"
                  autoComplete="tel"
                  importantForAutofill="yes"
                  maxLength={16}
                  editable={!otpVerified}
                  leftIcon={<Feather name="phone" size={18} color={colors.textTertiary} />}
                  rightAction={
                    hasNativeSmsSupport && !otpVerified ? (
                      <TouchableOpacity
                        onPress={async () => {
                          const picked = await requestPhoneNumberHint();
                          if (picked) update('mobile', picked);
                        }}
                        hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                      >
                        <Feather name="smartphone" size={16} color={colors.primary} />
                      </TouchableOpacity>
                    ) : null
                  }
                  errorMessage={errors.mobile}
                />
              </View>
              {!otpVerified && (
                <TouchableOpacity
                  onPress={handleSendOtp}
                  disabled={otpLoading || cooldown > 0}
                  style={{
                    marginTop: 22,
                    height: 48,
                    paddingHorizontal: 14,
                    borderRadius: 12,
                    backgroundColor: cooldown > 0 ? colors.border : colors.primary,
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  {otpLoading ? (
                    <ActivityIndicator size="small" color="#fff" />
                  ) : (
                    <Text style={{ color: '#fff', fontWeight: '700', fontSize: 12 }}>
                      {cooldown > 0 ? `${cooldown}s` : otpSent ? 'Resend' : 'Send OTP'}
                    </Text>
                  )}
                </TouchableOpacity>
              )}
            </View>

            {!otpVerified && recentMobiles.length > 0 && (
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: -8, marginBottom: 12 }}>
                {recentMobiles.map((num) => (
                  <TouchableOpacity
                    key={num}
                    onPress={() => update('mobile', num)}
                    style={{
                      flexDirection: 'row',
                      alignItems: 'center',
                      gap: 4,
                      paddingHorizontal: 10,
                      paddingVertical: 5,
                      borderRadius: 999,
                      borderWidth: 1,
                      borderColor: colors.border,
                      backgroundColor: colors.background,
                    }}
                  >
                    <Feather name="smartphone" size={12} color={colors.primary} />
                    <Text style={{ fontSize: 12, color: colors.textSecondary }}>+91 {num}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            )}

            {otpSent && !otpVerified && (
              <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 8 }}>
                <View style={{ flex: 1 }}>
                  <Input
                    ref={otpInputRef}
                    label="SMS OTP"
                    value={otp}
                    onChangeText={(v) => setOtp(extractSixDigitOtp(v))}
                    placeholder="Auto-fills 6-digit SMS OTP"
                    keyboardType="number-pad"
                    autoFocus
                    textContentType="oneTimeCode"
                    autoComplete="sms-otp"
                    importantForAutofill="yes"
                    leftIcon={<Feather name="shield" size={18} color={colors.textTertiary} />}
                    errorMessage={errors.otp}
                  />
                </View>
                <TouchableOpacity
                  onPress={() => handleVerifyOtp()}
                  disabled={otpLoading || otp.length !== 6}
                  style={{
                    marginTop: 22,
                    height: 48,
                    paddingHorizontal: 14,
                    borderRadius: 12,
                    backgroundColor: otp.length === 6 ? '#10B981' : colors.border,
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Text style={{ color: '#fff', fontWeight: '700', fontSize: 12 }}>Verify</Text>
                </TouchableOpacity>
              </View>
            )}

            {otpVerified && (
              <View
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 6,
                  marginBottom: 12,
                  paddingHorizontal: 12,
                  paddingVertical: 8,
                  borderRadius: 10,
                  backgroundColor: 'rgba(16,185,129,0.12)',
                }}
              >
                <Feather name="check-circle" size={16} color="#10B981" />
                <Text style={{ color: '#10B981', fontSize: 12, fontWeight: '700' }}>
                  Mobile +91 {form.mobile} verified via SMS OTP
                </Text>
              </View>
            )}

            {!!devOtpHint && !otpVerified && (
              <Text style={{ color: colors.textSecondary, fontSize: 12, marginBottom: 10 }}>
                Dev Mode OTP: <Text style={{ color: colors.primary, fontWeight: '700' }}>{devOtpHint}</Text>
              </Text>
            )}
            <Input
              label="Password"
              value={form.password}
              onChangeText={(v) => update('password', v)}
              placeholder="Minimum 6 characters"
              secureTextEntry
              leftIcon={<Feather name="lock" size={18} color={colors.textTertiary} />}
              errorMessage={errors.password}
            />
            <Button
              title="Create Account"
              onPress={handleRegister}
              loading={isLoading}
              style={{ marginTop: spacing[2] }}
            />
            <View style={styles.bottomRow}>
              <Text style={[styles.bottomText, { color: colors.textSecondary }]}>
                Already have an account?
              </Text>
              <TouchableOpacity onPress={() => navigation.goBack()}>
                <Text style={[styles.linkText, { color: colors.primary }]}>
                  {' '}Sign In
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  scroll: { flexGrow: 1, paddingBottom: 40 },
  hero: {
    height: 220,
    alignItems: 'center',
    justifyContent: 'center',
    borderBottomLeftRadius: 32,
    borderBottomRightRadius: 32,
  },
  heroEmoji: { fontSize: 48, marginBottom: 8 },
  heroTitle: {
    fontSize: 34,
    fontWeight: '800',
    color: '#fff',
    letterSpacing: -0.5,
  },
  heroSubtitle: {
    fontSize: 15,
    color: 'rgba(255,255,255,0.8)',
    marginTop: 4,
  },
  formCard: {
    marginTop: -24,
    marginHorizontal: 20,
    borderRadius: 24,
    padding: 24,
    borderWidth: 1,
  },
  bottomRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 24,
  },
  bottomText: { fontSize: 14 },
  linkText: { fontSize: 14, fontWeight: '700' },
});

export default RegisterScreen;
