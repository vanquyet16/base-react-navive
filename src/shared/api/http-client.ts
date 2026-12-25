import axios, { type AxiosInstance, type AxiosRequestConfig } from 'axios';
import { env } from '@/shared/config/env';
import { tokenStore } from '@/shared/store/token-store';
import { logger } from '@/shared/utils/logger';
import { HttpError, isTemporaryError, readServerMessage, toHttpError } from './http-error';

const TIMEOUT_MS = 10_000;

// Thêm các lựa chọn riêng của app vào cấu hình của axios
declare module 'axios' {
  interface AxiosRequestConfig {
    /** Request không cần đăng nhập (login, refresh): không gắn token, gặp 401 cũng không làm mới phiên */
    skipAuth?: boolean;
    /** Vẫn gắn token nhưng gặp 401 thì thôi (logout) */
    skipRefresh?: boolean;
    /** Đánh dấu đã gửi lại một lần, để không lặp mãi. Chỉ interceptor dùng. */
    isRetry?: boolean;
  }
}

interface AuthHandlers {
  /** Xin token mới và lưu lại */
  refresh: () => Promise<void>;
  /** Phiên không cứu được nữa, cần đăng nhập lại */
  onSessionExpired: () => Promise<void>;
}

let authHandlers: AuthHandlers | null = null;
let refreshing: Promise<void> | null = null;

// Phần auth đăng ký cách làm mới phiên vào đây. Làm vậy thì `shared` không phải import ngược `features`.
export const setAuthHandlers = (handlers: AuthHandlers) => {
  authHandlers = handlers;
};

// Bảo đảm có token mới trước khi gửi lại request vừa bị 401
const ensureFreshToken = async (handlers: AuthHandlers, usedToken: string): Promise<void> => {
  // Request khác vừa làm mới xong thì dùng luôn, khỏi gọi thêm
  const current = tokenStore.getAccessToken();
  if (current && usedToken !== `Bearer ${current}`) {
    return;
  }

  // Nhiều request cùng gặp 401 thì chỉ gọi refresh một lần rồi chờ chung kết quả
  refreshing ??= handlers.refresh().finally(() => {
    refreshing = null;
  });
  await refreshing;
};

// Tạo axios có sẵn: gắn token, làm mới phiên khi 401, và đổi mọi lỗi về HttpError
const createInstance = (baseURL: string): AxiosInstance => {
  const instance = axios.create({ baseURL, timeout: TIMEOUT_MS });

  // Trước khi gửi: gắn token nếu đang đăng nhập
  instance.interceptors.request.use(config => {
    const token = tokenStore.getAccessToken();
    if (token && !config.skipAuth) {
      config.headers.set('Authorization', `Bearer ${token}`);
    }
    logger.debug(`→ ${config.method?.toUpperCase()} ${config.url}`, config.data);
    return config;
  });

  // Khi server trả lỗi
  instance.interceptors.response.use(undefined, async (error: unknown) => {
    const httpError = toHttpError(error);
    const request = axios.isAxiosError(error) ? error.config : undefined;
    logger.warn(
      `✕ ${request?.url} (${httpError.status ?? httpError.kind})`,
      httpError.serverMessage,
    );

    // Chỉ làm mới phiên khi token hết hạn. Sai mật khẩu cũng là 401 nhưng đã có `skipAuth` chặn lại.
    const canRefresh =
      httpError.kind === 'unauthorized' &&
      request &&
      !request.isRetry &&
      !request.skipAuth &&
      !request.skipRefresh;
    if (!canRefresh || !authHandlers) {
      throw httpError;
    }

    try {
      await ensureFreshToken(authHandlers, String(request.headers.Authorization));
    } catch (refreshError) {
      const reason = toHttpError(refreshError);

      // Mất mạng hay server bận thì giữ phiên, lát nữa thử lại. Chỉ đăng xuất khi token thật sự hỏng.
      if (!isTemporaryError(reason)) {
        await authHandlers.onSessionExpired();
      }
      throw reason;
    }

    // Gửi lại đúng request cũ, phần gắn token ở trên sẽ tự lấy token mới
    return instance({ ...request, isRetry: true });
  });

  return instance;
};

// Bóc lớp vỏ `{ success, message, data }` để nơi gọi nhận thẳng dữ liệu.
// Backend của bạn bọc kiểu khác thì chỉ sửa hàm này.
export const unwrap = <T>(body: unknown, status: number): T => {
  if (body === null || typeof body !== 'object' || !('success' in body)) {
    return body as T;
  }

  // Có backend trả mã 200 kèm `success: false`, vẫn phải coi là lỗi
  if (body.success === false) {
    throw new HttpError({ kind: 'validation', status, serverMessage: readServerMessage(body) });
  }
  return ('data' in body ? body.data : undefined) as T;
};

// Tạo bộ hàm gọi API. App nói chuyện với server thứ hai thì gọi thêm một lần với địa chỉ khác.
export const createApiClient = (baseURL: string) => {
  const instance = createInstance(baseURL);

  // Gửi request rồi trả về phần dữ liệu bên trong
  const send = async <T>(config: AxiosRequestConfig): Promise<T> => {
    const response = await instance.request<unknown>(config);
    return unwrap<T>(response.data, response.status);
  };

  return {
    // Lấy dữ liệu
    get: <T>(url: string, config?: AxiosRequestConfig) =>
      send<T>({ ...config, method: 'GET', url }),
    // Tạo mới hoặc gửi một thao tác
    post: <T>(url: string, data?: unknown, config?: AxiosRequestConfig) =>
      send<T>({ ...config, method: 'POST', url, data }),
    // Thay toàn bộ
    put: <T>(url: string, data?: unknown, config?: AxiosRequestConfig) =>
      send<T>({ ...config, method: 'PUT', url, data }),
    // Sửa một phần
    patch: <T>(url: string, data?: unknown, config?: AxiosRequestConfig) =>
      send<T>({ ...config, method: 'PATCH', url, data }),
    // Xóa
    delete: <T>(url: string, config?: AxiosRequestConfig) =>
      send<T>({ ...config, method: 'DELETE', url }),
  };
};

// Dùng cái này để gọi API trong toàn app
export const api = createApiClient(env.apiUrl);
