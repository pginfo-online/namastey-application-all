import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  Modal,
  TouchableOpacity,
  Animated,
  StyleSheet,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import useUIStore from '../../store/uiStore';
import useTheme from '../../hooks/useTheme';

const TYPE_META = {
  info: { icon: 'information-circle', color: '#3B82F6' },
  warning: { icon: 'alert-circle', color: '#F59E0B' },
  danger: { icon: 'warning', color: '#EF4444' },
  success: { icon: 'checkmark-circle', color: '#22C55E' },
};

const AppAlertModal = () => {
  const alertDialog = useUIStore((s) => s.alertDialog);
  const hideAlert = useUIStore((s) => s.hideAlert);
  const { theme } = useTheme();
  const { colors } = theme;

  const scaleAnim = useRef(new Animated.Value(0.9)).current;
  const opacityAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (alertDialog) {
      scaleAnim.setValue(0.9);
      opacityAnim.setValue(0);
      Animated.parallel([
        Animated.spring(scaleAnim, {
          toValue: 1,
          tension: 110,
          friction: 9,
          useNativeDriver: true,
        }),
        Animated.timing(opacityAnim, {
          toValue: 1,
          duration: 180,
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [alertDialog]);

  if (!alertDialog) return null;

  const meta = TYPE_META[alertDialog.type] || TYPE_META.info;
  const buttons = alertDialog.buttons || [{ text: 'OK', style: 'primary' }];

  const handlePress = (btn) => {
    hideAlert();
    if (typeof btn.onPress === 'function') {
      btn.onPress();
    }
  };

  return (
    <Modal
      visible={Boolean(alertDialog)}
      transparent
      animationType="none"
      onRequestClose={hideAlert}
    >
      <View style={styles.backdrop}>
        <Animated.View
          style={[
            styles.card,
            {
              backgroundColor: colors.surface,
              borderColor: colors.border,
              opacity: opacityAnim,
              transform: [{ scale: scaleAnim }],
            },
          ]}
        >
          <View style={[styles.iconWrap, { backgroundColor: meta.color + '1E' }]}>
            <Ionicons name={meta.icon} size={30} color={meta.color} />
          </View>

          <Text style={[styles.title, { color: colors.textPrimary }]}>
            {alertDialog.title}
          </Text>

          {!!alertDialog.message && (
            <Text style={[styles.message, { color: colors.textSecondary }]}>
              {alertDialog.message}
            </Text>
          )}

          <View style={[styles.btnRow, buttons.length > 2 && { flexDirection: 'column' }]}>
            {buttons.map((btn, idx) => {
              const isCancel = btn.style === 'cancel';
              const isDestructive = btn.style === 'destructive';
              const bg = isCancel
                ? colors.background
                : isDestructive
                ? '#EF4444'
                : colors.primary;
              const textColor = isCancel ? colors.textPrimary : '#FFFFFF';

              return (
                <TouchableOpacity
                  key={`${btn.text}-${idx}`}
                  activeOpacity={0.86}
                  onPress={() => handlePress(btn)}
                  style={[
                    styles.btn,
                    {
                      backgroundColor: bg,
                      borderColor: isCancel ? colors.border : bg,
                    },
                  ]}
                >
                  <Text style={[styles.btnText, { color: textColor }]}>{btn.text}</Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </Animated.View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.72)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  card: {
    width: '100%',
    maxWidth: 360,
    borderRadius: 26,
    borderWidth: 1,
    padding: 22,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 14 },
    shadowOpacity: 0.35,
    shadowRadius: 24,
    elevation: 16,
  },
  iconWrap: {
    width: 58,
    height: 58,
    borderRadius: 29,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  title: {
    fontSize: 19,
    fontWeight: '800',
    textAlign: 'center',
    letterSpacing: -0.2,
  },
  message: {
    fontSize: 13.5,
    textAlign: 'center',
    lineHeight: 20,
    marginTop: 8,
    marginBottom: 20,
  },
  btnRow: {
    flexDirection: 'row',
    gap: 10,
    width: '100%',
  },
  btn: {
    flex: 1,
    paddingVertical: 13,
    paddingHorizontal: 14,
    borderRadius: 15,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  btnText: {
    fontSize: 14,
    fontWeight: '800',
  },
});

export default AppAlertModal;

