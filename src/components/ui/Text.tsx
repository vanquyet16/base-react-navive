import { Text as RNText, type TextProps as RNTextProps, type TextStyle } from 'react-native';
import type { ThemeColors } from '@/shared/theme/theme';
import { fontWeights } from '@/shared/theme/tokens';
import { useResponsive, type TextVariant } from '@/shared/theme/use-responsive';
import { useTheme } from '@/shared/theme/use-theme';

// Cho phép người dùng phóng chữ trong cài đặt máy, nhưng chặn ở mức này để giao diện không vỡ
const MAX_FONT_SCALE = 1.5;

export interface TextProps extends RNTextProps {
  /** Cỡ chữ theo tên, xem `typography` trong tokens.ts */
  variant?: TextVariant;
  /** Tên màu trong theme */
  tone?: keyof ThemeColors;
  weight?: keyof typeof fontWeights;
  align?: TextStyle['textAlign'];
}

// Chữ của cả app. Cỡ chữ tự co giãn theo màn hình, màu tự đổi theo sáng/tối.
export const Text = ({
  variant = 'body',
  tone = 'text',
  weight,
  align,
  style,
  ...rest
}: TextProps) => {
  const theme = useTheme();
  const rs = useResponsive();

  return (
    <RNText
      maxFontSizeMultiplier={MAX_FONT_SCALE}
      {...rest}
      style={[
        rs.text(variant),
        { color: theme.colors[tone], textAlign: align },
        weight && { fontWeight: fontWeights[weight] },
        style,
      ]}
    />
  );
};
