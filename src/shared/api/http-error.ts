import { isAxiosError } from 'axios';

// Các loại lỗi mà app cần phân biệt để báo đúng câu và xử lý đúng cách
export type HttpErrorKind =
  | 'network'
  | 'timeout'
  | 'unauthorized'
  | 'forbidden'
  | 'notFound'
  | 'validation'
  | 'server'
  | 'unknown';

interface HttpErrorOptions {
  kind: HttpErrorKind;
  status?: number;
  /** Câu báo lỗi do server gửi về */
  serverMessage?: string;
  cause?: unknown;
}

// Lỗi duy nhất mà phần API ném ra. Nơi khác chỉ cần nhìn `kind`, không cần biết đến axios.
export class HttpError extends Error {
  readonly kind: HttpErrorKind;
  readonly status: number | null;
  readonly serverMessage: string | null;
  /** Lỗi gốc, giữ lại để lần ra nguyên nhân */
  readonly cause: unknown;

  // Gom thông tin lỗi về một chỗ
  constructor({ kind, status, serverMessage, cause }: HttpErrorOptions) {
    super(serverMessage ?? `HTTP ${status ?? kind}`);
    this.name = 'HttpError';
    this.kind = kind;
    this.status = status ?? null;
    this.serverMessage = serverMessage ?? null;
    this.cause = cause;
  }
}

// Đổi mã HTTP sang loại lỗi
const kindFromStatus = (status: number): HttpErrorKind => {
  switch (status) {
    case 401:
      return 'unauthorized';
    case 403:
      return 'forbidden';
    case 404:
      return 'notFound';
    case 400:
    case 409:
    case 422:
      return 'validation';
    case 408:
      return 'timeout';
    default:
      return status >= 500 ? 'server' : 'unknown';
  }
};

// Lấy câu `message` trong nội dung server trả về, nếu có
export const readServerMessage = (body: unknown): string | undefined => {
  if (body === null || typeof body !== 'object' || !('message' in body)) {
    return undefined;
  }
  return typeof body.message === 'string' && body.message ? body.message : undefined;
};

// Biến mọi lỗi bắt được thành HttpError
export const toHttpError = (error: unknown): HttpError => {
  if (error instanceof HttpError) {
    return error;
  }

  // Không phải lỗi mạng mà là lỗi trong code, giữ lại lỗi gốc để còn lần ra
  if (!isAxiosError(error)) {
    return new HttpError({ kind: 'unknown', cause: error });
  }

  // Server có trả lời thì dựa vào mã lỗi
  if (error.response) {
    const { status, data } = error.response;
    return new HttpError({
      kind: kindFromStatus(status),
      status,
      serverMessage: readServerMessage(data),
      cause: error,
    });
  }

  // Không có phản hồi: hoặc chờ quá lâu, hoặc không có mạng
  const isTimeout = error.code === 'ECONNABORTED' || error.code === 'ETIMEDOUT';
  return new HttpError({ kind: isTimeout ? 'timeout' : 'network', cause: error });
};

// Lỗi tạm thời: thử lại sau có thể được, và không phải do phiên đăng nhập hỏng
export const isTemporaryError = ({ kind }: HttpError): boolean =>
  kind === 'network' || kind === 'timeout' || kind === 'server';
