import { View } from 'react-native';
import { createStyles } from '@/shared/theme/create-styles';
import { Text } from './Text';
import { Touchable } from './Touchable';

interface SectionHeaderProps {
  title: string;
  /** Có hàm này thì hiện chữ bấm được ở bên phải */
  onAction?: () => void;
  actionLabel?: string;
  testID?: string;
}

// Tiêu đề của một khối nội dung, bên phải có thể có "Xem tất cả"
export const SectionHeader = ({
  title,
  onAction,
  actionLabel = 'Xem tất cả',
  testID,
}: SectionHeaderProps) => {
  const styles = useStyles();

  return (
    <View style={styles.row} testID={testID}>
      <Text variant="h6" accessibilityRole="header" numberOfLines={1} style={styles.title}>
        {title}
      </Text>
      {onAction && (
        <Touchable accessibilityLabel={`${actionLabel}: ${title}`} onPress={onAction}>
          <Text variant="label" tone="primary">
            {actionLabel}
          </Text>
        </Touchable>
      )}
    </View>
  );
};

const useStyles = createStyles((_theme, rs) => ({
  row: { flexDirection: 'row', alignItems: 'center', gap: rs.space(12) },
  title: { flex: 1 },
}));
