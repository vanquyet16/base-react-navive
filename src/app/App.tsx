import { QueryClientProvider } from '@tanstack/react-query';
import { StyleSheet } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { queryClient } from '@/shared/api/query-client';
import { ToastHost } from '@/shared/ui-feedback/toast';
import { AppContent } from './AppContent';
import { ErrorBoundary } from './ErrorBoundary';

// Gốc của app: bọc các phần mà mọi màn hình đều cần
export const App = () => (
  <GestureHandlerRootView style={styles.root}>
    <SafeAreaProvider>
      <QueryClientProvider client={queryClient}>
        <ErrorBoundary>
          <AppContent />
        </ErrorBoundary>
        {/* Đặt cuối cùng để toast nổi lên trên mọi thứ */}
        <ToastHost />
      </QueryClientProvider>
    </SafeAreaProvider>
  </GestureHandlerRootView>
);

const styles = StyleSheet.create({ root: { flex: 1 } });
