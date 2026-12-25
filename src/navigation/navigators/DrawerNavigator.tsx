import { createDrawerNavigator, type DrawerContentComponentProps } from '@react-navigation/drawer';
import { useResponsive } from '@/shared/theme/use-responsive';
import { useTheme } from '@/shared/theme/use-theme';
import { DrawerContent } from '../components/DrawerContent';
import type { DrawerParamList } from '../types';
import { MainNavigator } from './MainNavigator';

const Drawer = createDrawerNavigator<DrawerParamList>();

// Menu rộng tối đa chừng này, tablet vẫn thấy được phần màn hình phía sau
const MAX_DRAWER_WIDTH = 360;

// Vẽ nội dung menu của app thay cho menu mặc định
const renderDrawerContent = (props: DrawerContentComponentProps) => <DrawerContent {...props} />;

// Menu trượt từ cạnh trái, bọc ngoài toàn bộ phần đã đăng nhập
export const DrawerNavigator = () => {
  const theme = useTheme();
  const { width } = useResponsive();

  return (
    <Drawer.Navigator
      drawerContent={renderDrawerContent}
      screenOptions={{
        headerShown: false,
        drawerType: 'front',
        drawerStyle: { width: Math.min(width * 0.8, MAX_DRAWER_WIDTH) },
        overlayColor: theme.colors.backdrop,
      }}
    >
      <Drawer.Screen name="Main" component={MainNavigator} />
    </Drawer.Navigator>
  );
};
