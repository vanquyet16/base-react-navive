import { View } from 'react-native';
import { AppHeader } from '@/components/layout/AppHeader';
import { Screen } from '@/components/layout/Screen';
import { Text } from '@/components/ui';
import { createStyles } from '@/shared/theme/create-styles';

// Màn đầu tiên sau khi đăng nhập. Dự án mới bắt đầu viết từ đây.
export const HomeScreen = () => {
  const styles = useStyles();

  return (
    <Screen header={<AppHeader title="Trang chủ" left="menu" />}>
      <View style={styles.content}>
        <Text variant="h3">Xin chào</Text>
      </View>
    </Screen>
  );
};

const useStyles = createStyles(() => ({
  content: { flex: 1, alignItems: 'center', justifyContent: 'center' },
}));
