const HIDDEN = '***';

// Tên trường nào khớp với mẫu này thì không bao giờ in ra log
const SECRET_KEY = /password|token|authorization|secret|otp|pin$/i;

// Che thông tin nhạy cảm, kể cả khi nằm sâu bên trong object
export const maskSecrets = (value: unknown): unknown => {
  if (Array.isArray(value)) {
    return value.map(maskSecrets);
  }

  // Lỗi và kiểu đặc biệt thì để nguyên, chỉ soi object thường
  if (value === null || typeof value !== 'object' || value instanceof Error) {
    return value;
  }

  return Object.fromEntries(
    Object.entries(value).map(([key, item]) => [
      key,
      SECRET_KEY.test(key) ? HIDDEN : maskSecrets(item),
    ]),
  );
};

type LogLevel = 'debug' | 'warn' | 'error';

// Tạo hàm ghi log cho một mức. Bản release không in gì để khỏi lộ dữ liệu người dùng.
const createLog =
  (level: LogLevel) =>
  (message: string, data?: unknown): void => {
    if (__DEV__) {
      // eslint-disable-next-line no-console -- đây là nơi duy nhất được gọi console
      console[level](`[App] ${message}`, ...(data === undefined ? [] : [maskSecrets(data)]));
    }
  };

// Dùng thay cho console ở mọi nơi. Muốn gửi lỗi lên Sentry thì chỉ cần thêm vào file này.
export const logger = {
  debug: createLog('debug'),
  warn: createLog('warn'),
  error: createLog('error'),
};
