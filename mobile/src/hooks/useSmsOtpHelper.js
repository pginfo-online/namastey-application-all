import { useCallback, useEffect } from 'react';
import { NativeEventEmitter, NativeModules, Platform } from 'react-native';
import { normalizeIndianMobile } from '../utils/validators';

const NativeSmsOtpHelper = Platform.OS === 'android' ? NativeModules.SmsOtpHelper : null;

export default function useSmsOtpHelper({ active, onOtpReceived }) {
  useEffect(() => {
    if (!active || !NativeSmsOtpHelper) return undefined;

    const emitter = new NativeEventEmitter(NativeSmsOtpHelper);
    const sub = emitter.addListener('SmsOtpReceived', (code) => {
      if (code && onOtpReceived) {
        onOtpReceived(String(code));
      }
    });

    NativeSmsOtpHelper.startSmsListener().catch(() => {});

    return () => {
      sub.remove();
      try {
        NativeSmsOtpHelper.stopSmsListener();
      } catch {
        // ignore cleanup error
      }
    };
  }, [active, onOtpReceived]);

  const requestPhoneNumberHint = useCallback(async () => {
    if (!NativeSmsOtpHelper) return null;
    try {
      const raw = await NativeSmsOtpHelper.requestPhoneNumberHint();
      if (!raw) return null;
      return normalizeIndianMobile(raw);
    } catch {
      return null;
    }
  }, []);

  return {
    hasNativeSmsSupport: Boolean(NativeSmsOtpHelper),
    requestPhoneNumberHint,
  };
}

