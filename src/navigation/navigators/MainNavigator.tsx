import { createNativeStackNavigator } from '@react-navigation/native-stack';
import type { MainStackParamList } from '../types';
import { TabNavigator } from './TabNavigator';

const Stack = createNativeStackNavigator<MainStackParamList>();

// Các màn sau khi đăng nhập. Màn chi tiết đặt ở đây thì mở ra sẽ che thanh tab.
export const MainNavigator = () => (
  <Stack.Navigator screenOptions={{ headerShown: false }}>
    <Stack.Screen name="Tabs" component={TabNavigator} />
  </Stack.Navigator>
);
