import { StyleSheet, type ImageStyle, type TextStyle, type ViewStyle } from 'react-native';
import type { Theme } from './theme';
import { useResponsive, type Responsive } from './use-responsive';
import { useTheme } from './use-theme';

type NamedStyles = Record<string, ViewStyle | TextStyle | ImageStyle>;

// Cách viết style chuẩn của app: nhận sẵn `theme` (màu) và `rs` (kích thước), trả về một hook.
//
//   const useStyles = createStyles((theme, rs) => ({
//     card: { padding: rs.space(16), backgroundColor: theme.colors.surface },
//   }));
export const createStyles = <T extends NamedStyles>(
  factory: (theme: Theme, rs: Responsive) => T,
) => {
  // Mỗi cặp theme và cỡ màn hình chỉ tạo style một lần, các component giống nhau dùng chung
  const cache = new WeakMap<Theme, WeakMap<Responsive, T>>();

  // Hook trả về style đã tính sẵn cho màn hình hiện tại
  return (): T => {
    const theme = useTheme();
    const rs = useResponsive();

    // Đã tính rồi thì trả luôn, nhờ vậy cuộn danh sách không phải tạo lại style
    const cachedByScreen = cache.get(theme) ?? new WeakMap<Responsive, T>();
    const cached = cachedByScreen.get(rs);
    if (cached) {
      return cached;
    }

    // Chưa có thì tạo mới rồi cất lại cho lần sau
    const styles = StyleSheet.create(factory(theme, rs));
    cachedByScreen.set(rs, styles);
    cache.set(theme, cachedByScreen);
    return styles;
  };
};
