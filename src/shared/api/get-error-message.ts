import { toHttpError, type HttpErrorKind } from './http-error';

// Câu báo lỗi cho người dùng, dùng khi server không gửi câu nào
const DEFAULT_MESSAGES: Record<HttpErrorKind, string> = {
  network: 'Không có kết nối mạng. Vui lòng kiểm tra rồi thử lại.',
  timeout: 'Máy chủ phản hồi quá lâu. Vui lòng thử lại.',
  unauthorized: 'Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.',
  forbidden: 'Bạn không có quyền thực hiện thao tác này.',
  notFound: 'Không tìm thấy dữ liệu.',
  validation: 'Thông tin chưa hợp lệ. Vui lòng kiểm tra lại.',
  server: 'Hệ thống đang bận. Vui lòng thử lại sau.',
  unknown: 'Có lỗi xảy ra. Vui lòng thử lại.',
};

// Lấy câu báo lỗi để hiện cho người dùng. Mọi nơi cần báo lỗi đều dùng hàm này.
export const getErrorMessage = (error: unknown): string => {
  const { kind, serverMessage } = toHttpError(error);

  // Lỗi 5xx hay kèm nội dung kỹ thuật, không nên đưa cho người dùng đọc
  if (serverMessage && kind !== 'server') {
    return serverMessage;
  }
  return DEFAULT_MESSAGES[kind];
};
