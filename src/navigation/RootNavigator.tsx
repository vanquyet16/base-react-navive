import { DarkTheme, DefaultTheme, NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useIsAuthenticated } from '@/shared/store/session-store';
import type { Theme } from '@/shared/theme/theme';
import { useTheme } from '@/shared/theme/use-theme';
import { AuthNavigator } from './navigators/AuthNavigator';
import { DrawerNavigator } from './navigators/DrawerNavigator';
import type { RootStackParamList } from './types';

const Stack = createNativeStackNavigator<RootStackParamList>();

// Đưa màu của app cho React Navigation, để lúc chuyển màn ở chế độ tối không bị chớp trắng
const toNavigationTheme = ({ colors, isDark }: Theme) => {
  const base = isDark ? DarkTheme : DefaultTheme;
  return {
    ...base,
    colors: {
      ...base.colors,
      primary: colors.primary,
      background: colors.background,
      card: colors.surface,
      text: colors.text,
      border: colors.border,
      notification: colors.error,
    },
  };
};

// Gốc của điều hướng. Đăng nhập rồi thì vào app, chưa thì vào Login.
// Không cần gọi `navigate` sau khi đăng nhập hay đăng xuất, màn hình tự đổi theo người dùng.
export const RootNavigator = () => {
  const isAuthenticated = useIsAuthenticated();
  const theme = useTheme();

  return (
    <NavigationContainer theme={toNavigationTheme(theme)}>
      <Stack.Navigator screenOptions={{ headerShown: false, animation: 'fade' }}>
        {isAuthenticated ? (
          <Stack.Screen name="App" component={DrawerNavigator} />
        ) : (
          <Stack.Screen name="Auth" component={AuthNavigator} />
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
};
