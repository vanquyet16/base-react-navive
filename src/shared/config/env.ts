import Config from 'react-native-config';

// Đọc một biến trong file .env. Thiếu thì báo ngay lúc mở app, đỡ phải đi tìm lỗi mạng khó hiểu.
export const readEnv = (values: Record<string, string | undefined>, name: string): string => {
  const value = values[name]?.trim();
  if (!value) {
    throw new Error(`Thiếu biến ${name}. Kiểm tra file .env rồi build lại app.`);
  }
  return value;
};

// Kiểm tra địa chỉ API. Bản phát hành bắt buộc dùng https để dữ liệu không bị đọc trộm trên đường,
// và cũng để phát hiện ngay nếu lỡ build nhầm bằng địa chỉ nội bộ.
export const readApiUrl = (value: string, isDev: boolean): string => {
  if (!isDev && !value.startsWith('https://')) {
    throw new Error('Bản phát hành phải dùng API_URL bắt đầu bằng https://');
  }
  return value;
};

// Nơi duy nhất chứa cấu hình theo môi trường. Đổi địa chỉ API thì sửa file .env, không sửa code.
export const env = {
  apiUrl: readApiUrl(readEnv(Config, 'API_URL'), __DEV__),
} as const;
