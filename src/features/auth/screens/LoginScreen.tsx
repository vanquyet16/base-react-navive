import { View } from 'react-native';
import { Screen } from '@/components/layout/Screen';
import { Logo, Text } from '@/components/ui';
import { createStyles } from '@/shared/theme/create-styles';
import { LoginForm } from '../components/LoginForm';

// Màn đăng nhập, chỉ lắp ghép các phần lại
export const LoginScreen = () => {
  const styles = useStyles();

  return (
    <Screen scroll>
      <View style={styles.content}>
        <View style={styles.header}>
          <Logo />
          <Text variant="h3" align="center" accessibilityRole="header">
            Đăng nhập
          </Text>
        </View>
        <LoginForm />
      </View>
    </Screen>
  );
};

const useStyles = createStyles((_theme, rs) => ({
  content: {
    flex: 1,
    justifyContent: 'center',
    // Trên tablet form nằm giữa và không bị kéo quá rộng
    alignSelf: 'center',
    width: rs.contentWidth,
    padding: rs.space(24),
    gap: rs.space(32),
  },
  header: { alignItems: 'center', gap: rs.space(16) },
}));
