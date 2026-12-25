import type { TextStyle } from 'react-native';

// Bảng màu gốc. Component không dùng trực tiếp bảng này mà lấy màu theo vai trò từ `theme.colors`.
export const palette = {
  primary: { 100: '#ffe2d1', 400: '#ff7b42', 500: '#E65100', 700: '#942b16', 900: '#5e1b0f' },
  secondary: { 400: '#5c83c0', 500: '#2B4B9B' },
  gray: {
    50: '#f9fafb',
    100: '#f3f4f6',
    200: '#e5e7eb',
    300: '#d1d5db',
    400: '#9ca3af',
    500: '#6b7280',
    600: '#4b5563',
    700: '#374151',
    800: '#1f2937',
    900: '#1a1f36',
  },
  success: { light: '#d1fae5', main: '#10b981', dark: '#065f46' },
  warning: { light: '#fed7aa', main: '#f97316', dark: '#c2410c' },
  error: { light: '#fee2e2', main: '#dc2626', dark: '#991b1b' },
  info: { light: '#dbeafe', main: '#3b82f6', dark: '#1e40af' },
  white: '#ffffff',
  black: '#000000',
} as const;

// Bo góc dùng chung. `full` để làm hình tròn hoặc viên thuốc.
export const radius = { sm: 8, md: 12, lg: 20, full: 999 } as const;

// Độ dày chữ, viết bằng tên cho dễ nhớ
export const fontWeights = {
  normal: '400',
  medium: '500',
  semibold: '600',
  bold: '700',
} as const satisfies Record<string, TextStyle['fontWeight']>;

// Cỡ chữ của cả app. Số ở đây là cỡ trên máy rộng 390, hook responsive sẽ tự co giãn.
export const typography = {
  h1: { size: 36, ratio: 1.25, weight: fontWeights.bold },
  h2: { size: 30, ratio: 1.25, weight: fontWeights.bold },
  h3: { size: 24, ratio: 1.35, weight: fontWeights.semibold },
  h4: { size: 20, ratio: 1.35, weight: fontWeights.semibold },
  h5: { size: 18, ratio: 1.35, weight: fontWeights.semibold },
  h6: { size: 16, ratio: 1.35, weight: fontWeights.semibold },
  body: { size: 16, ratio: 1.4, weight: fontWeights.normal },
  bodySmall: { size: 14, ratio: 1.4, weight: fontWeights.normal },
  label: { size: 14, ratio: 1.35, weight: fontWeights.medium },
  caption: { size: 12, ratio: 1.35, weight: fontWeights.normal },
  tiny: { size: 10, ratio: 1.2, weight: fontWeights.bold },
} as const;

// Đổ bóng cho thẻ và các khối nổi
export const shadows = {
  sm: {
    shadowColor: palette.black,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 2,
    elevation: 1,
  },
  md: {
    shadowColor: palette.black,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 8,
    elevation: 4,
  },
} as const;
