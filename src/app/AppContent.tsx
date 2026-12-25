import { useEffect } from 'react';
import { hide as hideSplash } from 'react-native-bootsplash';
import { Loading } from '@/components/ui';
import { RootNavigator } from '@/navigation/RootNavigator';
import { ErrorScreen } from './ErrorScreen';
import { useAppInit } from './useAppInit';

// Quyết định hiện gì lúc mở app: đang tải, báo lỗi, hay vào app
export const AppContent = () => {
  const { state, retry } = useAppInit();
  const isStarting = state.status === 'loading';

  // Giữ ảnh chờ tới khi biết phải hiện màn nào, nhờ vậy màn Login không nháy lên rồi biến mất
  useEffect(() => {
    if (!isStarting) {
      hideSplash({ fade: true });
    }
  }, [isStarting]);

  if (state.status === 'loading') {
    return <Loading />;
  }
  if (state.status === 'error') {
    return <ErrorScreen message={state.message} onRetry={retry} />;
  }
  return <RootNavigator />;
};
