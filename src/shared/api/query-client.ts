import NetInfo from '@react-native-community/netinfo';
import {
  focusManager,
  MutationCache,
  onlineManager,
  QueryCache,
  QueryClient,
  type QueryKey,
} from '@tanstack/react-query';
import { AppState } from 'react-native';
import { toast } from '@/shared/ui-feedback/toast';
import { getErrorMessage } from './get-error-message';
import { isTemporaryError, toHttpError } from './http-error';

const MINUTE = 60_000;
const MAX_RETRIES = 2;

// Các lựa chọn ghi trong `meta` của useQuery và useMutation
declare module '@tanstack/react-query' {
  interface Register {
    queryMeta: {
      /** Không hiện toast khi lỗi, dùng khi màn hình đã tự hiện lỗi */
      silent?: boolean;
    };
    mutationMeta: {
      silent?: boolean;
      /** Câu hiện lên khi làm xong */
      successMessage?: string;
      /** Các danh sách cần tải lại sau khi làm xong */
      invalidates?: QueryKey[];
    };
  }
}

// Lỗi tạm thời mới thử lại. Sai dữ liệu hay hết quyền thì thử bao nhiêu lần cũng vậy.
export const shouldRetry = (failureCount: number, error: unknown): boolean =>
  failureCount < MAX_RETRIES && isTemporaryError(toHttpError(error));

// Bộ nhớ đệm của mọi dữ liệu lấy từ server. Thông báo lỗi và thành công cũng gom về đây,
// nhờ vậy màn hình không phải tự viết `onError` rồi hiện toast từng nơi.
export const queryClient: QueryClient = new QueryClient({
  queryCache: new QueryCache({
    // Tải dữ liệu lỗi thì báo một lần, dù nhiều component cùng dùng dữ liệu đó
    onError: (error, query) => {
      if (!query.meta?.silent) {
        toast.error(getErrorMessage(error));
      }
    },
  }),
  mutationCache: new MutationCache({
    // Gửi dữ liệu lỗi thì báo cho người dùng
    onError: (error, _variables, _onMutateResult, mutation) => {
      if (!mutation.meta?.silent) {
        toast.error(getErrorMessage(error));
      }
    },
    // Gửi thành công thì báo và tải lại các danh sách liên quan
    onSuccess: async (_data, _variables, _onMutateResult, mutation) => {
      const { successMessage, invalidates = [] } = mutation.meta ?? {};
      if (successMessage) {
        toast.success(successMessage);
      }
      await Promise.all(invalidates.map(queryKey => queryClient.invalidateQueries({ queryKey })));
    },
  }),
  defaultOptions: {
    queries: {
      staleTime: 5 * MINUTE,
      gcTime: 10 * MINUTE,
      retry: shouldRetry,
    },
    mutations: {
      // Không tự gửi lại, tránh tạo trùng đơn hay trùng giao dịch
      retry: false,
      // Mất mạng thì báo lỗi ngay, đừng để nút quay mãi chờ có mạng
      networkMode: 'always',
    },
  },
});

// Báo cho React Query biết khi có mạng lại hoặc khi mở lại app, để dữ liệu cũ tự tải mới.
// Trả về hàm hủy đăng ký.
export const watchAppStatus = (): (() => void) => {
  // Chưa rõ trạng thái mạng (null) thì cứ coi là có, còn hơn chặn nhầm
  const stopNetwork = NetInfo.addEventListener(({ isConnected }) => {
    onlineManager.setOnline(isConnected !== false);
  });

  // React Native không có sự kiện "focus cửa sổ" như web nên phải tự báo
  const appState = AppState.addEventListener('change', status => {
    focusManager.setFocused(status === 'active');
  });

  return () => {
    stopNetwork();
    appState.remove();
  };
};
