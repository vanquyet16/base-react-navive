import { palette, radius, shadows } from './tokens';

// Màu theo vai trò. Thêm màu mới thì khai báo ở đây, TypeScript sẽ bắt điền đủ cả sáng lẫn tối.
export interface ThemeColors {
  /** Nền của cả màn hình */
  background: string;
  /** Nền của thẻ, hộp thoại, ô nhập, thanh tab */
  surface: string;
  /** Nền phụ: khối xám nhạt, thanh chọn tab */
  surfaceVariant: string;
  text: string;
  textSecondary: string;
  /** Chữ gợi ý, chữ mờ */
  placeholder: string;
  border: string;
  primary: string;
  primaryLight: string;
  secondary: string;
  /** Chữ và icon nằm trên nền màu đậm (nút, header) */
  onPrimary: string;
  success: string;
  successLight: string;
  onSuccessLight: string;
  warning: string;
  warningLight: string;
  onWarningLight: string;
  error: string;
  info: string;
  infoLight: string;
  onInfoLight: string;
  /** Lớp phủ mờ phía sau hộp thoại và menu */
  backdrop: string;
}

export interface Theme {
  colors: ThemeColors;
  radius: typeof radius;
  shadows: typeof shadows;
  isDark: boolean;
}

export const lightTheme: Theme = {
  colors: {
    background: '#F8F9FB',
    surface: palette.white,
    surfaceVariant: '#EEF1F5',
    text: palette.gray[900],
    textSecondary: palette.gray[500],
    placeholder: palette.gray[400],
    border: palette.gray[200],
    primary: palette.primary[500],
    primaryLight: palette.primary[100],
    secondary: palette.secondary[500],
    onPrimary: palette.white,
    success: palette.success.main,
    successLight: palette.success.light,
    onSuccessLight: palette.success.dark,
    warning: palette.warning.main,
    warningLight: palette.warning.light,
    onWarningLight: palette.warning.dark,
    error: palette.error.main,
    info: palette.info.main,
    infoLight: palette.info.light,
    onInfoLight: palette.info.dark,
    backdrop: 'rgba(0, 0, 0, 0.5)',
  },
  radius,
  shadows,
  isDark: false,
};

export const darkTheme: Theme = {
  colors: {
    background: palette.gray[900],
    surface: palette.gray[800],
    surfaceVariant: palette.gray[700],
    text: palette.gray[50],
    textSecondary: palette.gray[300],
    placeholder: palette.gray[400],
    border: palette.gray[600],
    primary: palette.primary[400],
    primaryLight: palette.primary[900],
    secondary: palette.secondary[400],
    onPrimary: palette.white,
    success: palette.success.main,
    successLight: palette.success.dark,
    onSuccessLight: palette.success.light,
    warning: palette.warning.main,
    warningLight: palette.warning.dark,
    onWarningLight: palette.warning.light,
    error: '#f87171',
    info: palette.info.main,
    infoLight: palette.info.dark,
    onInfoLight: palette.info.light,
    backdrop: 'rgba(0, 0, 0, 0.6)',
  },
  radius,
  shadows,
  isDark: true,
};
