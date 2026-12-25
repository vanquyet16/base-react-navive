import Toast from 'react-native-toast-message';

// Chỗ hiện toast, đặt đúng một lần ở cuối `App.tsx`
export const ToastHost = Toast;

// Thông báo ngắn ở đầu màn hình. Lỗi API đã tự hiện toast rồi, không cần gọi lại trong màn hình.
export const toast = {
  // Báo việc vừa làm đã xong
  success: (message: string) => Toast.show({ type: 'success', text1: message }),
  // Báo lỗi, để lâu hơn một chút cho người dùng kịp đọc
  error: (message: string) => Toast.show({ type: 'error', text1: message, visibilityTime: 5000 }),
};
