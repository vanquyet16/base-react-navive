import { useColorScheme } from 'react-native';
import { useSettingsStore } from '@/shared/store/settings-store';
import { darkTheme, lightTheme, type Theme } from './theme';

// Lấy bộ màu đang dùng. Component cần màu thì gọi hook này, không tự viết mã màu.
export const useTheme = (): Theme => {
  const mode = useSettingsStore(state => state.themeMode);
  const systemScheme = useColorScheme();

  // Chọn "theo máy" thì nhìn cài đặt sáng/tối của điện thoại
  const scheme = mode === 'system' ? systemScheme : mode;
  return scheme === 'dark' ? darkTheme : lightTheme;
};
