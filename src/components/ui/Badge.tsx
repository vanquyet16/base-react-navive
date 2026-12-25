import type { ReactNode } from 'react';
import { View } from 'react-native';
import { createStyles } from '@/shared/theme/create-styles';
import type { ThemeColors } from '@/shared/theme/theme';
import { Text } from './Text';

type BadgeTone = 'primary' | 'success' | 'warning' | 'error' | 'info';

// Màu chữ tương ứng với từng màu nền
const TEXT_TONE: Record<BadgeTone, keyof ThemeColors> = {
  primary: 'onPrimary',
  error: 'onPrimary',
  success: 'onSuccessLight',
  warning: 'onWarningLight',
  info: 'onInfoLight',
};

interface BadgeProps {
  /** Chữ trên nhãn, ví dụ "Mới" */
  label: string;
  tone?: BadgeTone;
  testID?: string;
}

// Nhãn nhỏ để ghi trạng thái: "Mới", "Đã duyệt"...
export const Badge = ({ label, tone = 'primary', testID }: BadgeProps) => {
  const styles = useStyles();

  return (
    <View style={[styles.badge, styles[tone]]} testID={testID}>
      <Text variant="caption" weight="semibold" tone={TEXT_TONE[tone]}>
        {label}
      </Text>
    </View>
  );
};

interface CountBadgeProps {
  count: number;
  children: ReactNode;
  testID?: string;
}

// Gắn số đỏ lên góc một icon, ví dụ số thông báo chưa đọc. Bằng 0 thì không hiện.
export const CountBadge = ({ count, children, testID }: CountBadgeProps) => {
  const styles = useStyles();

  return (
    <View>
      {children}
      {count > 0 && (
        <View style={styles.count} testID={testID}>
          <Text variant="tiny" tone="onPrimary" accessibilityLabel={`${count} mục mới`}>
            {count > 99 ? '99+' : count}
          </Text>
        </View>
      )}
    </View>
  );
};

const useStyles = createStyles((theme, rs) => ({
  badge: {
    alignSelf: 'flex-start',
    paddingHorizontal: rs.space(8),
    paddingVertical: rs.space(2),
    borderRadius: theme.radius.full,
  },
  primary: { backgroundColor: theme.colors.primary },
  error: { backgroundColor: theme.colors.error },
  success: { backgroundColor: theme.colors.successLight },
  warning: { backgroundColor: theme.colors.warningLight },
  info: { backgroundColor: theme.colors.infoLight },
  count: {
    position: 'absolute',
    top: -rs.space(6),
    right: -rs.space(8),
    minWidth: rs.size(16),
    alignItems: 'center',
    paddingHorizontal: rs.space(4),
    borderRadius: theme.radius.full,
    backgroundColor: theme.colors.error,
  },
}));
