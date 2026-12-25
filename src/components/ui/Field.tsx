import type { ReactNode } from 'react';
import { View, type StyleProp, type ViewStyle } from 'react-native';
import { createStyles } from '@/shared/theme/create-styles';
import { Text } from './Text';

export interface FieldProps {
  label?: string;
  /** Câu báo lỗi hiện dưới ô, có lỗi thì viền ô đỏ lên */
  error?: string;
  /** Thêm dấu * sau nhãn */
  required?: boolean;
  /** Style cho cả cụm nhãn, ô và câu lỗi */
  containerStyle?: StyleProp<ViewStyle>;
}

// Phần chung của mọi ô nhập: nhãn ở trên, câu lỗi ở dưới
export const Field = ({
  label,
  error,
  required = false,
  containerStyle,
  children,
}: FieldProps & { children: ReactNode }) => {
  const styles = useStyles();

  return (
    <View style={[styles.field, containerStyle]}>
      {label && (
        <Text variant="label" tone="textSecondary">
          {required ? `${label} *` : label}
        </Text>
      )}
      {children}
      {error && (
        // Có lỗi mới thì trình đọc màn hình đọc ngay cho người dùng nghe
        <Text
          variant="caption"
          tone="error"
          accessibilityLiveRegion="polite"
          accessibilityRole="alert"
        >
          {error}
        </Text>
      )}
    </View>
  );
};

// Khung viền của ô nhập, dùng chung cho Input và PickerField để hai loại trông giống nhau
export const useFieldStyles = createStyles((theme, rs) => ({
  box: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: rs.space(8),
    minHeight: rs.controlHeight('md'),
    paddingHorizontal: rs.space(12),
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.sm,
    backgroundColor: theme.colors.surface,
  },
  boxFocused: { borderColor: theme.colors.primary },
  boxError: { borderColor: theme.colors.error },
}));

const useStyles = createStyles((_theme, rs) => ({
  field: { gap: rs.space(6) },
}));
