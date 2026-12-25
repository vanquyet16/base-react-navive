import type { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { fireEvent, render, screen } from '@testing-library/react-native';
import { TabBar } from '@/navigation/components/TabBar';

const TABS = {
  Home: { label: 'Trang chủ', icon: 'home' },
  Orders: { label: 'Đơn hàng', icon: 'list' },
} as const;

// Base chỉ có một tab, nên giả hai tab để kiểm tra việc chuyển qua lại
const renderTabBar = (defaultPrevented = false) => {
  const navigation = { emit: jest.fn(() => ({ defaultPrevented })), navigate: jest.fn() };
  const state = {
    index: 0,
    routes: [
      { key: 'home-1', name: 'Home' },
      { key: 'orders-1', name: 'Orders' },
    ],
  };
  render(<TabBar {...({ navigation, state } as unknown as BottomTabBarProps)} tabs={TABS} />);
  return navigation;
};

test('bấm tab khác thì chuyển, bấm tab đang mở chỉ báo cho màn hình biết', () => {
  const navigation = renderTabBar();
  fireEvent.press(screen.getByTestId('tab-Orders'));
  expect(navigation.navigate).toHaveBeenCalledWith('Orders', undefined);

  fireEvent.press(screen.getByTestId('tab-Home'));
  expect(navigation.emit).toHaveBeenLastCalledWith(
    expect.objectContaining({ type: 'tabPress', target: 'home-1' }),
  );
  expect(navigation.navigate).toHaveBeenCalledTimes(1);
});

test('màn hình chặn sự kiện thì không chuyển tab', () => {
  const navigation = renderTabBar(true);
  fireEvent.press(screen.getByTestId('tab-Orders'));
  expect(navigation.navigate).not.toHaveBeenCalled();
});
