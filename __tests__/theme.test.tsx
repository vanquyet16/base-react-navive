import { act, renderHook } from '@testing-library/react-native';
import { useColorScheme, useWindowDimensions } from 'react-native';
import { createStyles } from '@/shared/theme/create-styles';
import { useSettingsStore } from '@/shared/store/settings-store';
import { darkTheme, lightTheme } from '@/shared/theme/theme';
import { createResponsive, useResponsive } from '@/shared/theme/use-responsive';
import { useTheme } from '@/shared/theme/use-theme';

jest.mock('react-native/Libraries/Utilities/useWindowDimensions', () => ({
  __esModule: true,
  default: jest.fn(() => ({ width: 390, height: 844 })),
}));
jest.mock('react-native/Libraries/Utilities/useColorScheme', () => ({
  __esModule: true,
  default: jest.fn(() => 'light'),
}));

afterEach(() => {
  useSettingsStore.setState({ themeMode: 'light' });
});

describe('responsive', () => {
  test.each([
    ['iPhone SE', 320, 568, { tablet: false, body: 15, space: 15, button: 48 }],
    ['iPhone 14', 390, 844, { tablet: false, body: 16, space: 16, button: 48 }],
    ['iPhone Pro Max', 430, 932, { tablet: false, body: 16, space: 17, button: 48 }],
    ['iPhone 14 xoay ngang', 844, 390, { tablet: false, body: 16, space: 16, button: 48 }],
    ['iPad mini', 744, 1133, { tablet: true, body: 20, space: 23, button: 54 }],
    ['iPad xoay ngang', 1180, 820, { tablet: true, body: 20, space: 23, button: 54 }],
  ])('%s', (_name, width, height, expected) => {
    const rs = createResponsive(width, height);
    expect({
      tablet: rs.isTablet,
      body: rs.text('body').fontSize,
      space: rs.space(16),
      button: rs.controlHeight('md'),
    }).toEqual(expected);
    expect(rs.isLandscape).toBe(width > height);
    expect(rs.contentWidth).toBeLessThanOrEqual(640);
    expect(rs.text('body').lineHeight).toBeGreaterThan(rs.text('body').fontSize);
    expect(rs.select({ phone: 2, tablet: 4 })).toBe(expected.tablet ? 4 : 2);
  });

  test('xoay máy thì tính lại, không đổi thì dùng lại kết quả cũ', () => {
    const { result, rerender } = renderHook(useResponsive);
    const first = result.current;
    rerender({});
    expect(result.current).toBe(first);

    jest
      .mocked(useWindowDimensions)
      .mockReturnValueOnce({ width: 844, height: 390, scale: 2, fontScale: 1 });
    rerender({});
    expect(result.current.isLandscape).toBe(true);
  });
});

describe('sáng và tối', () => {
  test('theo lựa chọn của người dùng, hoặc theo máy', () => {
    const { result, rerender } = renderHook(useTheme);
    expect(result.current).toBe(lightTheme);

    act(() => useSettingsStore.getState().setThemeMode('dark'));
    expect(result.current).toBe(darkTheme);

    act(() => useSettingsStore.getState().setThemeMode('system'));
    expect(result.current).toBe(lightTheme);

    jest.mocked(useColorScheme).mockReturnValueOnce('dark');
    rerender({});
    expect(result.current).toBe(darkTheme);
  });
});

test('createStyles chỉ tạo style một lần cho mỗi theme và cỡ màn hình', () => {
  const factory = jest.fn((theme, rs) => ({
    box: { padding: rs.space(16), backgroundColor: theme.colors.surface },
  }));
  const useStyles = createStyles(factory);

  const first = renderHook(useStyles);
  const second = renderHook(useStyles);
  expect(second.result.current).toBe(first.result.current);
  expect(factory).toHaveBeenCalledTimes(1);

  act(() => useSettingsStore.getState().setThemeMode('dark'));
  expect(first.result.current.box.backgroundColor).toBe(darkTheme.colors.surface);
  expect(factory).toHaveBeenCalledTimes(2);
});
