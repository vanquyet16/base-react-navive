import { View } from 'react-native';
import { Button, Icon, Text } from '@/components/ui';
import { createStyles } from '@/shared/theme/create-styles';

interface ErrorScreenProps {
  message: string;
  onRetry: () => void;
}

// Màn báo lỗi chiếm cả màn hình, có nút thử lại
export const ErrorScreen = ({ message, onRetry }: ErrorScreenProps) => {
  const styles = useStyles();

  return (
    <View style={styles.container}>
      <Icon name="alert-circle" size={48} tone="error" />
      <Text variant="h4" align="center">
        Có lỗi xảy ra
      </Text>
      <Text tone="textSecondary" align="center">
        {message}
      </Text>
      <Button title="Thử lại" onPress={onRetry} style={styles.button} testID="retry" />
    </View>
  );
};

const useStyles = createStyles((theme, rs) => ({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: rs.space(12),
    padding: rs.space(24),
    backgroundColor: theme.colors.background,
  },
  button: { minWidth: rs.size(160) },
}));
