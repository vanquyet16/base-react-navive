import { createBottomTabNavigator, type BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { HomeScreen } from '@/features/home';
import { TabBar, type TabConfig } from '../components/TabBar';
import type { TabParamList } from '../types';

const Tab = createBottomTabNavigator<TabParamList>();

// Tên và icon của từng tab. Thêm tab mới: thêm vào `TabParamList`, vào đây, rồi thêm `Tab.Screen` bên dưới.
const TABS: Record<keyof TabParamList, TabConfig> = {
  Home: { label: 'Trang chủ', icon: 'home' },
};

// Vẽ thanh tab của app thay cho thanh mặc định
const renderTabBar = (props: BottomTabBarProps) => <TabBar {...props} tabs={TABS} />;

// Các màn nằm trong thanh tab dưới
export const TabNavigator = () => (
  <Tab.Navigator tabBar={renderTabBar} screenOptions={{ headerShown: false }}>
    <Tab.Screen name="Home" component={HomeScreen} />
  </Tab.Navigator>
);
