import { ActivityIndicator, View } from 'react-native';
import { createStyles } from '@/shared/theme/create-styles';
import { useTheme } from '@/shared/theme/use-theme';

// Vòng quay nằm giữa khung chứa, dùng khi cả vùng đang chờ dữ liệu
export const Loading = ({ testID }: { testID?: string }) => {
  const theme = useTheme();
  const styles = useStyles();

  return (
    <View
      style={styles.container}
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel="Đang tải"
      testID={testID}
    >
      <ActivityIndicator size="large" color={theme.colors.primary} />
    </View>
  );
};

const useStyles = createStyles(theme => ({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: theme.colors.background,
  },
}));
