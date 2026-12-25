import type { ReactNode } from 'react';
import { KeyboardAvoidingView, Modal as RNModal, Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { createStyles } from '@/shared/theme/create-styles';
import { Icon } from './Icon';
import { Text } from './Text';
import { Touchable } from './Touchable';

interface ModalProps {
  visible: boolean;
  onClose: () => void;
  title?: string;
  /** `center` là hộp thoại giữa màn hình, `bottom` là bảng trượt sát đáy */
  position?: 'center' | 'bottom';
  children: ReactNode;
  testID?: string;
}

// Hộp thoại. Bấm ra ngoài, bấm dấu X hoặc nút Back của Android đều đóng.
export const Modal = ({
  visible,
  onClose,
  title,
  position = 'center',
  children,
  testID,
}: ModalProps) => {
  const styles = useStyles();
  const insets = useSafeAreaInsets();
  const isBottom = position === 'bottom';

  return (
    <RNModal
      visible={visible}
      onRequestClose={onClose}
      transparent
      statusBarTranslucent
      navigationBarTranslucent
      animationType="fade"
    >
      {/* Bàn phím mở lên thì đẩy hộp thoại lên theo */}
      <KeyboardAvoidingView behavior="padding" style={[styles.overlay, styles[position]]}>
        <Pressable
          style={StyleSheet.absoluteFill}
          onPress={onClose}
          accessibilityLabel="Đóng hộp thoại"
          accessibilityRole="button"
        />
        <View
          accessibilityViewIsModal
          testID={testID}
          style={[
            styles.content,
            isBottom && styles.bottomContent,
            // Chừa chỗ cho thanh gạt ở đáy iPhone
            isBottom && { paddingBottom: insets.bottom + styles.content.padding },
          ]}
        >
          {title && (
            <View style={styles.header}>
              <Text variant="h5" accessibilityRole="header" style={styles.title}>
                {title}
              </Text>
              <Touchable accessibilityLabel="Đóng" onPress={onClose}>
                <Icon name="x" size={20} tone="textSecondary" />
              </Touchable>
            </View>
          )}
          {children}
        </View>
      </KeyboardAvoidingView>
    </RNModal>
  );
};

const useStyles = createStyles((theme, rs) => ({
  overlay: { flex: 1, alignItems: 'center', backgroundColor: theme.colors.backdrop },
  center: { justifyContent: 'center', padding: rs.space(24) },
  bottom: { justifyContent: 'flex-end' },
  content: {
    width: '100%',
    // Tablet rộng thì hộp thoại không kéo hết màn hình
    maxWidth: rs.contentWidth,
    gap: rs.space(16),
    padding: rs.space(20),
    borderRadius: theme.radius.lg,
    backgroundColor: theme.colors.surface,
  },
  bottomContent: { borderBottomLeftRadius: 0, borderBottomRightRadius: 0 },
  header: { flexDirection: 'row', alignItems: 'center', gap: rs.space(12) },
  title: { flex: 1 },
}));
