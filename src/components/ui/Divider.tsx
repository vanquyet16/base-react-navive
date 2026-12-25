import { View } from 'react-native';
import { createStyles } from '@/shared/theme/create-styles';
import { Text } from './Text';

interface DividerProps {
  /** Chữ nằm giữa đường kẻ, ví dụ "Hoặc" */
  label?: string;
  testID?: string;
}

// Đường kẻ ngang ngăn hai phần nội dung
export const Divider = ({ label, testID }: DividerProps) => {
  const styles = useStyles();

  return (
    <View style={styles.row} testID={testID}>
      <View style={styles.line} />
      {label && (
        <>
          <Text variant="caption" tone="textSecondary">
            {label}
          </Text>
          <View style={styles.line} />
        </>
      )}
    </View>
  );
};

const useStyles = createStyles((theme, rs) => ({
  row: { flexDirection: 'row', alignItems: 'center', gap: rs.space(12) },
  line: { flex: 1, height: 1, backgroundColor: theme.colors.border },
}));
