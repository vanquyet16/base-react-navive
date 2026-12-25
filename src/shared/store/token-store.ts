import * as Keychain from 'react-native-keychain';
import type { TokenPair } from '@/shared/types/token';
import { logger } from '@/shared/utils/logger';

const SERVICE = 'auth-tokens';

// Bản sao trong bộ nhớ, để mỗi lần gọi API không phải chờ đọc Keychain
let current: TokenPair | null = null;

// Nơi duy nhất giữ token. Token nằm trong Keychain (iOS) và Keystore (Android), được máy mã hóa sẵn.
export const tokenStore = {
  // Đọc token đã lưu từ lần trước. Gọi một lần khi mở app.
  load: async (): Promise<TokenPair | null> => {
    try {
      const saved = await Keychain.getGenericPassword({ service: SERVICE });
      current = saved ? (JSON.parse(saved.password) as TokenPair) : null;
    } catch (error) {
      // Dữ liệu hỏng hoặc máy vừa đổi khóa bảo mật: coi như chưa đăng nhập
      logger.warn('Không đọc được token đã lưu', error);
      current = null;
    }
    return current;
  },

  getAccessToken: () => current?.accessToken ?? null,
  getRefreshToken: () => current?.refreshToken ?? null,

  // Lưu token mới sau khi đăng nhập hoặc làm mới phiên
  save: async (tokens: TokenPair): Promise<void> => {
    // Cập nhật bộ nhớ trước để request kế tiếp dùng được ngay
    current = tokens;
    await Keychain.setGenericPassword('token', JSON.stringify(tokens), {
      service: SERVICE,
      accessible: Keychain.ACCESSIBLE.AFTER_FIRST_UNLOCK_THIS_DEVICE_ONLY,
    });
  },

  // Xóa sạch token khi đăng xuất hoặc hết phiên
  clear: async (): Promise<void> => {
    current = null;
    await Keychain.resetGenericPassword({ service: SERVICE });
  },
};
