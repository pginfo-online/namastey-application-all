import React, { useRef, useState } from 'react';
import {
  View,
  Text,
  Modal,
  Image,
  TouchableOpacity,
  ActivityIndicator,
  PanResponder,
  StyleSheet,
} from 'react-native';
import { Feather, Ionicons } from '@expo/vector-icons';
import useTheme from '../../hooks/useTheme';

const PhotoConfirmModal = ({
  visible,
  asset,
  uploading = false,
  onConfirm,
  onChangePhoto,
  onClose,
}) => {
  const { theme } = useTheme();
  const { colors } = theme;

  const [scale, setScale] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const offsetRef = useRef({ x: 0, y: 0 });
  const lastOffset = useRef({ x: 0, y: 0 });

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onPanResponderGrant: () => {
        lastOffset.current = offsetRef.current;
      },
      onPanResponderMove: (_, gesture) => {
        const limit = 60;
        const nextX = Math.max(-limit, Math.min(limit, lastOffset.current.x + gesture.dx));
        const nextY = Math.max(-limit, Math.min(limit, lastOffset.current.y + gesture.dy));
        const next = { x: nextX, y: nextY };
        offsetRef.current = next;
        setOffset(next);
      },
      onPanResponderRelease: () => {
        lastOffset.current = offsetRef.current;
      },
    })
  ).current;

  const handleReset = () => {
    setScale(1);
    const zero = { x: 0, y: 0 };
    setOffset(zero);
    offsetRef.current = zero;
    lastOffset.current = zero;
  };

  if (!asset) return null;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={styles.backdrop}>
        <View
          style={[
            styles.card,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <View style={styles.header}>
            <Text style={[styles.title, { color: colors.textPrimary }]}>
              Adjust &amp; Confirm Photo
            </Text>
            <TouchableOpacity onPress={onClose} disabled={uploading}>
              <Feather name="x" size={22} color={colors.textSecondary} />
            </TouchableOpacity>
          </View>

          {/* Circular Frame Preview with Drag & Zoom */}
          <View style={styles.previewWrap}>
            <View
              {...panResponder.panHandlers}
              style={[styles.frameCircle, { borderColor: colors.primary }]}
            >
              <Image
                source={{ uri: asset.uri }}
                style={[
                  styles.previewImg,
                  {
                    transform: [
                      { translateX: offset.x },
                      { translateY: offset.y },
                      { scale },
                    ],
                  },
                ]}
              />
            </View>
          </View>

          <Text style={[styles.hint, { color: colors.textSecondary }]}>
            Drag photo to position or use zoom controls below
          </Text>

          {/* Zoom Controls */}
          <View style={styles.zoomRow}>
            <TouchableOpacity
              onPress={() => setScale((s) => Math.max(1, Number((s - 0.15).toFixed(2))))}
              style={[styles.zoomBtn, { backgroundColor: colors.background, borderColor: colors.border }]}
            >
              <Feather name="zoom-out" size={16} color={colors.textPrimary} />
            </TouchableOpacity>
            <Text style={[styles.zoomLabel, { color: colors.textSecondary }]}>
              {Math.round(scale * 100)}%
            </Text>
            <TouchableOpacity
              onPress={() => setScale((s) => Math.min(2.2, Number((s + 0.15).toFixed(2))))}
              style={[styles.zoomBtn, { backgroundColor: colors.background, borderColor: colors.border }]}
            >
              <Feather name="zoom-in" size={16} color={colors.textPrimary} />
            </TouchableOpacity>
            <TouchableOpacity
              onPress={handleReset}
              style={[styles.resetBtn, { backgroundColor: colors.background, borderColor: colors.border }]}
            >
              <Text style={[styles.resetText, { color: colors.textPrimary }]}>Reset</Text>
            </TouchableOpacity>
          </View>

          {/* Done Button */}
          <TouchableOpacity
            activeOpacity={0.88}
            disabled={uploading}
            onPress={() => onConfirm(asset)}
            style={[styles.primaryBtn, { backgroundColor: colors.primary }]}
          >
            {uploading ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <>
                <Ionicons name="checkmark-circle" size={18} color="#FFFFFF" />
                <Text style={styles.primaryBtnText}>Done</Text>
              </>
            )}
          </TouchableOpacity>

          <TouchableOpacity
            activeOpacity={0.85}
            disabled={uploading}
            onPress={onChangePhoto}
            style={[
              styles.secondaryBtn,
              { backgroundColor: colors.background, borderColor: colors.border },
            ]}
          >
            <Feather name="image" size={15} color={colors.textSecondary} />
            <Text style={[styles.secondaryText, { color: colors.textPrimary }]}>
              Choose Another Photo
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.78)',
    justifyContent: 'center',
    padding: 20,
  },
  card: {
    borderRadius: 24,
    borderWidth: 1,
    padding: 20,
    gap: 12,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  title: { fontSize: 18, fontWeight: '800' },
  previewWrap: { alignItems: 'center', marginVertical: 6 },
  frameCircle: {
    width: 184,
    height: 184,
    borderRadius: 92,
    borderWidth: 3,
    overflow: 'hidden',
    backgroundColor: '#000000',
  },
  previewImg: {
    width: '100%',
    height: '100%',
  },
  hint: { fontSize: 12, textAlign: 'center' },
  zoomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  zoomBtn: {
    width: 36,
    height: 36,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  zoomLabel: { fontSize: 12, fontWeight: '700', minWidth: 42, textAlign: 'center' },
  resetBtn: {
    paddingHorizontal: 12,
    height: 36,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  resetText: { fontSize: 12, fontWeight: '700' },
  primaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 14,
    borderRadius: 16,
    marginTop: 4,
  },
  primaryBtnText: { color: '#FFFFFF', fontSize: 15, fontWeight: '800' },
  secondaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 12,
    borderRadius: 14,
    borderWidth: 1,
  },
  secondaryText: { fontSize: 13, fontWeight: '700' },
});

export default PhotoConfirmModal;
