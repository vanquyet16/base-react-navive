import axios, { AxiosError, type InternalAxiosRequestConfig } from 'axios';

interface FakeRequest {
  method: string;
  url: string;
  token: string | null;
  body: unknown;
}

type Reply = { status: number; body?: unknown } | 'offline' | 'timeout';
type Handler = (request: FakeRequest) => Reply | Promise<Reply>;

let handlers: Record<string, Handler> = {};
let requests: FakeRequest[] = [];

// Server giả đứng thay mạng thật, phải import trước mọi file dùng axios.
// Mỗi địa chỉ khai báo một hàm trả lời: server.on('POST /login', () => ({ status: 200, body }))
export const server = {
  on: (route: string, handler: Handler) => {
    handlers[route] = handler;
  },
  // Đếm số lần một địa chỉ bị gọi
  count: (route: string) =>
    requests.filter(({ method, url }) => `${method} ${url}` === route).length,
  last: () => requests[requests.length - 1],
  reset: () => {
    handlers = {};
    requests = [];
  },
};

// Trả lời theo đúng cách axios làm: mã từ 400 trở lên là lỗi
const adapter = async (config: InternalAxiosRequestConfig) => {
  const request: FakeRequest = {
    method: config.method?.toUpperCase() ?? 'GET',
    url: config.url ?? '',
    token: (config.headers.Authorization as string | undefined)?.replace('Bearer ', '') ?? null,
    body: typeof config.data === 'string' ? JSON.parse(config.data) : config.data,
  };
  requests.push(request);

  const handler = handlers[`${request.method} ${request.url}`];
  const reply = handler ? await handler(request) : { status: 404 };
  if (reply === 'offline') {
    throw new AxiosError('Network Error', 'ERR_NETWORK', config);
  }
  if (reply === 'timeout') {
    throw new AxiosError('timeout of 10000ms exceeded', 'ECONNABORTED', config);
  }

  const response = { data: reply.body, status: reply.status, statusText: '', headers: {}, config };
  if (reply.status >= 400) {
    throw new AxiosError('Request failed', 'ERR_BAD_REQUEST', config, null, response);
  }
  return response;
};

axios.defaults.adapter = adapter;

// Nội dung thành công theo khuôn của backend
export const ok = (data?: unknown): Reply => ({ status: 200, body: { success: true, data } });

// Nội dung lỗi theo khuôn của backend
export const fail = (status: number, message?: string): Reply => ({
  status,
  body: { success: false, message },
});
