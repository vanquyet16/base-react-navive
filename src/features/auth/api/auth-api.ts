import { api } from '@/shared/api/http-client';
import type { TokenPair } from '@/shared/types/token';
import type { User } from '@/shared/types/user';
import type { LoginInput } from '../types';

// ───────────── LẮP API THẬT: CHỈ SỬA FILE NÀY ─────────────
// 1. Đổi địa chỉ server trong file `.env`
// 2. Đổi đường dẫn trong `ENDPOINTS`
// 3. Đổi các kiểu `...Response` cho khớp dữ liệu backend trả về, rồi sửa `toTokens` và `toUser`

const ENDPOINTS = {
  login: '/api/Account/Login',
  refresh: '/auth/refresh',
  logout: '/auth/logout',
  me: '/auth/me',
} as const;

// Dữ liệu backend trả về, nằm bên trong `data` của `{ success, message, data }`
interface TokensResponse {
  accessToken: string;
  refreshToken?: string | null;
}

interface UserResponse {
  id: string | number;
  username: string;
  displayName?: string | null;
  email?: string | null;
  avatar?: string | null;
}

interface LoginResponse {
  tokens: TokensResponse;
  /** Backend không trả người dùng khi login cũng được, app sẽ tự hỏi thêm bằng `me` */
  user?: UserResponse | null;
}

// Đổi token của backend sang dạng app dùng
const toTokens = (response: TokensResponse | undefined): TokenPair => {
  // Thiếu token thì dừng ngay ở đây, đừng để app vào Home rồi mới lỗi
  if (!response?.accessToken) {
    throw new Error('API không trả về accessToken. Kiểm tra lại auth-api.ts');
  }
  return { accessToken: response.accessToken, refreshToken: response.refreshToken ?? null };
};

// Đổi người dùng của backend sang dạng app dùng
const toUser = (response: UserResponse): User => ({
  id: String(response.id),
  username: response.username,
  // Chưa đặt tên hiển thị thì dùng tạm tên tài khoản
  displayName: response.displayName || response.username,
  email: response.email ?? null,
  avatar: response.avatar ?? null,
});

// Các lời gọi API của phần đăng nhập. Ở đây chỉ gọi và đổi dữ liệu, việc lưu phiên nằm ở `session.ts`.
export const authApi = {
  // Gửi tài khoản và mật khẩu, nhận về token và người dùng
  login: async (input: LoginInput): Promise<{ tokens: TokenPair; user: User | null }> => {
    const response = await api.post<LoginResponse>(ENDPOINTS.login, input, { skipAuth: true });
    return {
      tokens: toTokens(response?.tokens),
      user: response.user ? toUser(response.user) : null,
    };
  },

  // Đổi refresh token lấy cặp token mới
  refresh: async (refreshToken: string): Promise<TokenPair> => {
    const response = await api.post<{ tokens: TokensResponse }>(
      ENDPOINTS.refresh,
      { refreshToken },
      { skipAuth: true },
    );
    const tokens = toTokens(response?.tokens);

    // Có backend không cấp refresh token mới, khi đó dùng tiếp cái cũ
    return { ...tokens, refreshToken: tokens.refreshToken ?? refreshToken };
  },

  // Báo server hủy phiên
  logout: () => api.post<void>(ENDPOINTS.logout, undefined, { skipRefresh: true }),

  // Hỏi server xem token này là của ai
  getCurrentUser: async (): Promise<User> => toUser(await api.get<UserResponse>(ENDPOINTS.me)),
};
