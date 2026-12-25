import { View } from 'react-native';
import { createStyles } from '@/shared/theme/create-styles';
import { Button, type ButtonVariant } from './Button';

interface ModalActionsProps {
  confirmLabel?: string;
  onConfirm: () => void;
  /** Dùng `danger` cho việc không quay lại được, ví dụ xóa */
  confirmVariant?: ButtonVariant;
  loading?: boolean;
  cancelLabel?: string;
  onCancel: () => void;
}

// Cặp nút Hủy và Đồng ý ở cuối hộp thoại
export const ModalActions = ({
  confirmLabel = 'Đồng ý',
  onConfirm,
  confirmVariant = 'primary',
  loading,
  cancelLabel = 'Hủy',
  onCancel,
}: ModalActionsProps) => {
  const styles = useStyles();

  return (
    <View style={styles.row}>
      <Button
        title={cancelLabel}
        variant="outline"
        onPress={onCancel}
        disabled={loading}
        style={styles.button}
      />
      <Button
        title={confirmLabel}
        variant={confirmVariant}
        onPress={onConfirm}
        loading={loading}
        style={styles.button}
      />
    </View>
  );
};

const useStyles = createStyles((_theme, rs) => ({
  row: { flexDirection: 'row', gap: rs.space(12) },
  button: { flex: 1 },
}));
