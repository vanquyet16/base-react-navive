import { useWindowDimensions } from 'react-native';
import { typography } from './tokens';

// Thiết kế vẽ trên máy rộng 390 (iPhone 14), mọi kích thước đều so với mốc này
const BASE_WIDTH = 390;

// Cạnh ngắn từ 600 trở lên mới là tablet, nên điện thoại xoay ngang không bị nhận nhầm
const TABLET_MIN_SHORT_SIDE = 600;

// Form và nội dung không nên rộng quá mức này trên tablet, đọc sẽ mỏi mắt
const MAX_CONTENT_WIDTH = 640;

// Các khoảng cách được phép dùng. Gõ số khác là TypeScript báo lỗi, nhờ vậy giao diện luôn đều.
export type Spacing = 0 | 2 | 4 | 6 | 8 | 10 | 12 | 16 | 20 | 24 | 32 | 40 | 48 | 64;

export type ControlSize = 'sm' | 'md' | 'lg';
export type TextVariant = keyof typeof typography;

// Chiều cao nút và ô nhập, ghi sẵn cho điện thoại và tablet để ngón tay luôn bấm trúng
const CONTROL_HEIGHT = {
  phone: { sm: 36, md: 48, lg: 56 },
  tablet: { sm: 42, md: 54, lg: 64 },
} as const;

// Giữ một số nằm trong khoảng cho phép
const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), max);

// Tính toàn bộ kích thước cho một cỡ màn hình. Tách khỏi hook để test được bằng số cụ thể.
export const createResponsive = (width: number, height: number) => {
  // Tính theo cạnh ngắn để xoay ngang máy thì chữ không tự nhiên to lên
  const shortSide = Math.min(width, height);
  const isTablet = shortSide >= TABLET_MIN_SHORT_SIDE;
  const ratio = shortSide / BASE_WIDTH;

  // Tạo hàm co giãn. `factor` càng nhỏ thì co giãn càng nhẹ, `phone`/`tablet` là mức nhỏ nhất và lớn nhất.
  const scaleWith = (factor: number, phone: [number, number], tablet: [number, number]) => {
    const [min, max] = isTablet ? tablet : phone;
    const scale = clamp(1 + (ratio - 1) * factor, min, max);
    return (value: number) => Math.round(value * scale);
  };

  // Chữ co giãn nhẹ nhất, vì chữ quá to hay quá nhỏ đều khó đọc
  const font = scaleWith(0.25, [0.9, 1.12], [1.08, 1.25]);
  const space = scaleWith(0.5, [0.85, 1.2], [1.15, 1.45]);

  return {
    width,
    height,
    isTablet,
    isLandscape: width > height,

    /** Khoảng cách: padding, margin, gap */
    space: (value: Spacing) => space(value),

    /** Kích thước khối: icon, ảnh, ô vuông */
    size: scaleWith(0.5, [0.88, 1.15], [1.1, 1.3]),

    /** Chiều cao nút và ô nhập */
    controlHeight: (size: ControlSize) => CONTROL_HEIGHT[isTablet ? 'tablet' : 'phone'][size],

    /** Kiểu chữ theo tên, gồm cỡ chữ, chiều cao dòng và độ dày */
    text: (variant: TextVariant) => {
      const { size, ratio: lineRatio, weight } = typography[variant];
      const fontSize = font(size);
      return { fontSize, lineHeight: Math.round(fontSize * lineRatio), fontWeight: weight };
    },

    /** Bề rộng tối đa cho form và nội dung đọc */
    contentWidth: Math.round(Math.min(width, MAX_CONTENT_WIDTH)),

    /** Chọn giá trị riêng cho tablet, ví dụ số cột: `select({ phone: 2, tablet: 4 })` */
    select: <T>(options: { phone: T; tablet: T }): T => (isTablet ? options.tablet : options.phone),
  };
};

export type Responsive = ReturnType<typeof createResponsive>;

// Nhớ kết quả gần nhất: hàng trăm component cùng hỏi một cỡ màn hình thì chỉ tính một lần
let lastResult = createResponsive(BASE_WIDTH, 844);

// Hook responsive duy nhất của app. Trong `createStyles` thì dùng tham số `rs`, không cần gọi lại.
export const useResponsive = (): Responsive => {
  const { width, height } = useWindowDimensions();

  // Chỉ tính lại khi xoay máy hoặc đổi kích thước cửa sổ
  if (lastResult.width !== width || lastResult.height !== height) {
    lastResult = createResponsive(width, height);
  }
  return lastResult;
};
