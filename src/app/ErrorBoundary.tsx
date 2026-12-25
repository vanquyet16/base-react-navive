import { Component, type ErrorInfo, type ReactNode } from 'react';
import { logger } from '@/shared/utils/logger';
import { ErrorScreen } from './ErrorScreen';

interface State {
  hasError: boolean;
}

// Chặn lỗi lúc vẽ giao diện, để người dùng thấy màn báo lỗi thay vì app tắt ngang.
// React chỉ hỗ trợ việc này bằng class nên đây là class duy nhất trong phần giao diện.
export class ErrorBoundary extends Component<{ children: ReactNode }, State> {
  state: State = { hasError: false };

  // React gọi khi có component con bị lỗi
  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  // Ghi lại lỗi để còn đi tìm nguyên nhân
  componentDidCatch(error: Error, info: ErrorInfo) {
    logger.error('Giao diện bị lỗi', error);
    logger.error('Vị trí', info.componentStack);
  }

  // Bỏ trạng thái lỗi để vẽ lại từ đầu
  handleRetry = () => {
    this.setState({ hasError: false });
  };

  // Có lỗi thì hiện màn báo lỗi, không thì hiện app như thường
  render() {
    if (this.state.hasError) {
      return (
        <ErrorScreen
          message="Ứng dụng gặp lỗi ngoài ý muốn. Vui lòng thử lại."
          onRetry={this.handleRetry}
        />
      );
    }
    return this.props.children;
  }
}
