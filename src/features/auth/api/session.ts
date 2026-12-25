import { setAuthHandlers } from '@/shared/api/http-client';
import { HttpError, toHttpError } from '@/shared/api/http-error';
import { queryClient } from '@/shared/api/query-client';
import { useSessionStore } from '@/shared/store/session-store';
import { tokenStore } from '@/shared/store/token-store';
import { logger } from '@/shared/utils/logger';
import type { LoginInput } from '../types';
import { authApi } from './auth-api';

// Đăng nhập: gọi API, cất token, rồi ghi nhận người dùng. Bước cuối làm app tự chuyển sang Home.
export const signIn = async (input: LoginInput): Promise<void> => {
  const { tokens, user } = await authApi.login(input);

  // Cất token trước, vì vừa vào Home là các API khác cần token ngay
  await tokenStore.save(tokens);

  try {
    // Backend không gửi kèm người dùng thì hỏi thêm một lần
    useSessionStore.getState().setUser(user ?? (await authApi.getCurrentUser()));
  } catch (error) {
    // Hỏi không được thì coi như chưa đăng nhập, bỏ token vừa cất
    await tokenStore.clear();
    throw error;
  }
};

// Dọn sạch mọi thứ của người dùng cũ. Gọi khi đăng xuất hoặc khi phiên hết hạn.
export const endSession = async (): Promise<void> => {
  // Xóa người dùng, app tự quay về màn Login
  useSessionStore.getState().setUser(null);

  // Xóa dữ liệu đã tải để người đăng nhập sau không thấy của người trước
  queryClient.clear();
  await tokenStore.clear();
};

// Đăng xuất theo ý người dùng
export const signOut = async (): Promise<void> => {
  try {
    await authApi.logout();
  } catch (error) {
    // Server lỗi hay mất mạng thì vẫn cho đăng xuất trên máy
    logger.warn('Server chưa hủy được phiên', error);
  } finally {
    await endSession();
  }
};

// Xin token mới bằng refresh token
const refreshSession = async (): Promise<void> => {
  const refreshToken = tokenStore.getRefreshToken();
  if (!refreshToken) {
    throw new HttpError({ kind: 'unauthorized' });
  }
  const tokens = await authApi.refresh(refreshToken);

  // Trong lúc chờ, người dùng có thể đã đăng xuất. Lúc đó đừng lưu lại token.
  if (tokenStore.getRefreshToken() !== refreshToken) {
    throw new HttpError({ kind: 'unauthorized' });
  }
  await tokenStore.save(tokens);
};

// Mở lại phiên lần trước khi vừa bật app. Mất mạng thì ném lỗi để màn hình hiện nút "Thử lại".
export const restoreSession = async (): Promise<void> => {
  // Dạy cho phần gọi API biết cách làm mới phiên và việc cần làm khi phiên hết hạn
  setAuthHandlers({ refresh: refreshSession, onSessionExpired: endSession });

  // Chưa từng đăng nhập thì vào thẳng màn Login
  const tokens = await tokenStore.load();
  if (!tokens) {
    return;
  }

  try {
    useSessionStore.getState().setUser(await authApi.getCurrentUser());
  } catch (error) {
    // Token bị từ chối thì bắt đăng nhập lại, lỗi khác thì giữ token để còn thử lại
    const { kind } = toHttpError(error);
    if (kind !== 'unauthorized' && kind !== 'forbidden') {
      throw error;
    }
    await endSession();
  }
};
