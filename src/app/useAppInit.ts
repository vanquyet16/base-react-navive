import { useCallback, useEffect, useState } from 'react';
import { restoreSession } from '@/features/auth';
import { getErrorMessage } from '@/shared/api/get-error-message';
import { watchAppStatus } from '@/shared/api/query-client';

type InitState = { status: 'loading' | 'ready' } | { status: 'error'; message: string };

// Chuẩn bị app lúc mới mở: theo dõi mạng và mở lại phiên đăng nhập cũ
export const useAppInit = () => {
  const [state, setState] = useState<InitState>({ status: 'loading' });

  // Mở lại phiên. Lỗi mạng thì chuyển sang trạng thái lỗi để người dùng bấm "Thử lại".
  const start = useCallback(async () => {
    setState({ status: 'loading' });
    try {
      await restoreSession();
      setState({ status: 'ready' });
    } catch (error) {
      setState({ status: 'error', message: getErrorMessage(error) });
    }
  }, []);

  // Chạy một lần khi mở app
  useEffect(() => {
    start();
    return watchAppStatus();
  }, [start]);

  return { state, retry: start };
};
