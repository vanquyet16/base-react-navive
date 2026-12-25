import type { StyleProp, TextStyle } from 'react-native';
import Feather from 'react-native-vector-icons/Feather';
import type featherGlyphs from 'react-native-vector-icons/glyphmaps/Feather.json';
import type materialGlyphs from 'react-native-vector-icons/glyphmaps/MaterialCommunityIcons.json';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import type { ThemeColors } from '@/shared/theme/theme';
import { useResponsive } from '@/shared/theme/use-responsive';
import { useTheme } from '@/shared/theme/use-theme';

// Tên icon lấy thẳng từ bộ font, gõ sai tên là TypeScript báo lỗi
export type IconName = keyof typeof featherGlyphs;
type MaterialIconName = keyof typeof materialGlyphs;

type IconProps = {
  /** Cỡ trên máy rộng 390. Icon tự co giãn, nơi gọi không cần nhân tỉ lệ. */
  size?: number;
  tone?: keyof ThemeColors;
  style?: StyleProp<TextStyle>;
} & ({ set?: 'feather'; name: IconName } | { set: 'material'; name: MaterialIconName });

// Icon của app, mặc định dùng bộ Feather. Icon chỉ để nhìn nên trình đọc màn hình sẽ bỏ qua,
// nút chỉ có icon thì phải ghi `accessibilityLabel` ở nút.
export const Icon = ({ set = 'feather', name, size = 24, tone = 'text', style }: IconProps) => {
  const theme = useTheme();
  const rs = useResponsive();
  const IconFont = set === 'material' ? MaterialCommunityIcons : Feather;

  return (
    <IconFont
      name={name}
      size={rs.size(size)}
      color={theme.colors[tone]}
      style={style}
      accessible={false}
      importantForAccessibility="no"
    />
  );
};
