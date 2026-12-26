import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  View, Text, ScrollView, KeyboardAvoidingView,
  Platform, TouchableOpacity, StyleSheet, ActivityIndicator,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Feather } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import SafeScreen from '../../components/layout/SafeScreen';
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
} from '../../utils/validators';

const LoginScreen = ({ navigation }) => {
  const { theme } = useTheme();
  const { colors, spacing } = theme;
  const { login, loginWithOtp, isLoading } = useAuth();
  const toast = useToast();
  const insets = useSafeAreaInsets();

  const [loginMethod, setLoginMethod] = useState('password'); // 'password' | 'otp'
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [mobile, setMobile] = useState('');
  const [otp, setOtp] = useState('');
  const [otpSent, setOtpSent] = useState(false);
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
    active: loginMethod === 'otp' && otpSent,
    onOtpReceived: handleIncomingSmsOtp,
  });

  useEffect(() => {
    getRecentMobiles().then(setRecentMobiles);
  }, []);

  useEffect(() => {
    if (loginMethod === 'otp' && otpSent) {
      const t = setTimeout(() => otpInputRef.current?.focus(), 200);
      return () => clearTimeout(t);
    }
    return undefined;
  }, [loginMethod, otpSent]);

  useEffect(() => {
    if (cooldown <= 0) return undefined;
    const t = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [cooldown]);

  const handleSendOtp = async () => {
    const cleanMobile = mobile.trim();
    if (!validateMobile(cleanMobile)) {
      setErrors({ mobile: 'Enter a valid 10-digit mobile number' });
      return;
    }
    setErrors({});
    setOtpLoading(true);
    try {
      const data = await authService.sendOtp(cleanMobile, 'login');
      setOtpSent(true);
      lastAutoOtpRef.current = '';
      setCooldown(30);
      setDevOtpHint(data?.devOtp || '');
      toast.success(`OTP sent to +91 ${cleanMobile}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to send OTP');
    } finally {
      setOtpLoading(false);
    }
  };

  // Auto-submit Mobile OTP login as soon as 6 digits arrive via SMS autofill or paste
  useEffect(() => {
    const cleanMobile = mobile.trim();
    if (
      loginMethod === 'otp' &&
      otpSent &&
      !isLoading &&
      validateMobile(cleanMobile) &&
      /^\d{6}$/.test(otp) &&
      otp !== lastAutoOtpRef.current
    ) {
      lastAutoOtpRef.current = otp;
      loginWithOtp(cleanMobile, otp).then(async (result) => {
        if (result.success) {
          await saveRecentMobile(cleanMobile);
          toast.success('Welcome back! 🙏');
        } else {
          lastAutoOtpRef.current = '';
          toast.error(result.message);
        }
      });
    }
  }, [otp, otpSent, loginMethod, mobile, isLoading]);

  const validate = () => {
    const e = {};
    if (loginMethod === 'password') {
      if (!email.trim()) e.email = 'Email is required';
      else if (!validateEmail(email)) e.email = 'Enter a valid email';
      if (!password) e.password = 'Password is required';
      else if (password.length < 6) e.password = 'Minimum 6 characters';
    } else {
      if (!validateMobile(mobile.trim())) e.mobile = 'Enter a valid 10-digit mobile number';
      if (!/^\d{6}$/.test(otp.trim())) e.otp = 'Enter the 6-digit SMS OTP';
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleLogin = async () => {
    if (!validate()) return;
    const result =
      loginMethod === 'password'
        ? await login({ email: email.toLowerCase().trim(), password })
        : await loginWithOtp(mobile.trim(), otp.trim());
    if (result.success) {
      if (loginMethod === 'otp') {
        await saveRecentMobile(mobile.trim());
      }
      toast.success('Welcome back! 🙏');
    } else {
      toast.error(result.message);
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
        <ScrollView
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Hero */}
          <LinearGradient
            colors={colors.gradientHero}
            style={styles.hero}
          >
            {navigation.canGoBack() && (
              <TouchableOpacity
                onPress={() => navigation.goBack()}
                style={{
                  position: 'absolute',
                  top: Math.max(16, insets.top + 8),
                  left: 16,
                  padding: 8,
                }}
              >
                <Feather name="arrow-left" size={22} color="#fff" />
              </TouchableOpacity>
            )}
            <Text style={styles.heroEmoji}>🙏</Text>
            <Text style={styles.heroTitle}>Namastey</Text>
            <Text style={styles.heroSubtitle}>Welcome like never before</Text>
          </LinearGradient>

          {/* Form */}
          <View style={[styles.formCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <Text style={[styles.formTitle, { color: colors.textPrimary }]}>
              Sign In
            </Text>
            <Text style={[styles.formSubtitle, { color: colors.textSecondary }]}>
              Choose Email or Mobile SMS OTP to continue
            </Text>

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
                { id: 'password', label: 'Email & Password' },
                { id: 'otp', label: 'Mobile SMS OTP' },
              ].map((m) => {
                const active = loginMethod === m.id;
                return (
                  <TouchableOpacity
                    key={m.id}
                    onPress={() => {
                      setLoginMethod(m.id);
                      setErrors({});
                    }}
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
                        fontSize: 12,
                        fontWeight: '700',
                        color: active ? '#FFFFFF' : colors.textSecondary,
                      }}
                    >
                      {m.label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            {loginMethod === 'password' ? (
              <>
                <Input
                  label="Email"
                  value={email}
                  onChangeText={setEmail}
                  placeholder="you@example.com"
                  keyboardType="email-address"
                  autoCapitalize="none"
                  leftIcon={<Feather name="mail" size={18} color={colors.textTertiary} />}
                  errorMessage={errors.email}
                />

                <Input
                  label="Password"
                  value={password}
                  onChangeText={setPassword}
                  placeholder="Enter your password"
                  secureTextEntry
                  leftIcon={<Feather name="lock" size={18} color={colors.textTertiary} />}
                  errorMessage={errors.password}
                />
              </>
            ) : (
              <>
                <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 8 }}>
                  <View style={{ flex: 1 }}>
                    <Input
                      label="Mobile Number"
                      value={mobile}
                      onChangeText={(v) => {
                        setMobile(normalizeIndianMobile(v));
                        setOtpSent(false);
                        setOtp('');
                        lastAutoOtpRef.current = '';
                      }}
                      onFocus={async () => {
                        if (hasNativeSmsSupport && !mobile && !phoneHintTriedRef.current) {
                          phoneHintTriedRef.current = true;
                          const picked = await requestPhoneNumberHint();
                          if (picked) setMobile(picked);
                        }
                      }}
                      placeholder="10-digit mobile number"
                      keyboardType="phone-pad"
                      textContentType="telephoneNumber"
                      autoComplete="tel"
                      importantForAutofill="yes"
                      maxLength={16}
                      leftIcon={<Feather name="phone" size={18} color={colors.textTertiary} />}
                      rightAction={
                        hasNativeSmsSupport ? (
                          <TouchableOpacity
                            onPress={async () => {
                              const picked = await requestPhoneNumberHint();
                              if (picked) setMobile(picked);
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
                </View>

                {recentMobiles.length > 0 && (
                  <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: -8, marginBottom: 12 }}>
                    {recentMobiles.map((num) => (
                      <TouchableOpacity
                        key={num}
                        onPress={() => {
                          setMobile(num);
                          setOtpSent(false);
                          setOtp('');
                          lastAutoOtpRef.current = '';
                        }}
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

                {otpSent && (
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
                )}

                {!!devOtpHint && (
                  <Text style={{ color: colors.textSecondary, fontSize: 12, marginBottom: 10 }}>
                    Dev Mode OTP: <Text style={{ color: colors.primary, fontWeight: '700' }}>{devOtpHint}</Text>
                  </Text>
                )}
              </>
            )}

            <Button
              title={loginMethod === 'otp' ? 'Verify OTP & Sign In' : 'Sign In'}
              onPress={handleLogin}
              loading={isLoading}
              style={{ marginTop: spacing[2] }}
            />

            <View style={styles.bottomRow}>
              <Text style={[styles.bottomText, { color: colors.textSecondary }]}>
                {"Don't have an account?"}
              </Text>
              <TouchableOpacity onPress={() => navigation.navigate('Register')}>
                <Text style={[styles.linkText, { color: colors.primary }]}>
                  {' '}Sign Up
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
};

const styles = StyleSheet.create({
  scroll: { flexGrow: 1 },
  hero: {
    height: 280,
    alignItems: 'center',
    justifyContent: 'center',
    borderBottomLeftRadius: 32,
    borderBottomRightRadius: 32,
  },
  heroEmoji: { fontSize: 56, marginBottom: 8 },
  heroTitle: {
    fontSize: 40,
    fontWeight: '800',
    color: '#fff',
    letterSpacing: -1,
  },
  heroSubtitle: {
    fontSize: 15,
    color: 'rgba(255,255,255,0.8)',
    marginTop: 6,
    letterSpacing: 0.5,
  },
  formCard: {
    marginTop: -24,
    marginHorizontal: 20,
    borderRadius: 24,
    padding: 24,
    borderWidth: 1,
  },
  formTitle: { fontSize: 26, fontWeight: '700', letterSpacing: -0.5 },
  formSubtitle: { fontSize: 14, marginTop: 4, marginBottom: 24 },
  bottomRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 24,
  },
  bottomText: { fontSize: 14 },
  linkText: { fontSize: 14, fontWeight: '700' },
});

export default LoginScreen;
