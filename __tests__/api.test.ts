import { fail, ok, server } from './helpers/fake-server';
import NetInfo from '@react-native-community/netinfo';
import { focusManager, MutationObserver, onlineManager } from '@tanstack/react-query';
import { AppState } from 'react-native';
import { getErrorMessage } from '@/shared/api/get-error-message';
import { api, unwrap } from '@/shared/api/http-client';
import { HttpError, toHttpError } from '@/shared/api/http-error';
import { queryClient, shouldRetry, watchAppStatus } from '@/shared/api/query-client';
import { readApiUrl, readEnv } from '@/shared/config/env';
import { toast } from '@/shared/ui-feedback/toast';

afterEach(() => {
  server.reset();
  queryClient.clear();
  jest.restoreAllMocks();
});

describe('gọi API', () => {
  test('gửi đúng phương thức và bóc sẵn dữ liệu', async () => {
    ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'].forEach(method =>
      server.on(`${method} /items`, ({ body }) => ok({ method, body })),
    );
    const body = { name: 'a' };

    await expect(api.get('/items')).resolves.toEqual({ method: 'GET', body: undefined });
    await expect(api.post('/items', body)).resolves.toEqual({ method: 'POST', body });
    await expect(api.put('/items', body)).resolves.toEqual({ method: 'PUT', body });
    await expect(api.patch('/items', body)).resolves.toEqual({ method: 'PATCH', body });
    await expect(api.delete('/items')).resolves.toEqual({ method: 'DELETE', body: undefined });
  });

  test('backend không bọc `success` thì trả nguyên nội dung', () => {
    expect(unwrap([1, 2], 200)).toEqual([1, 2]);
    expect(unwrap(null, 204)).toBeNull();
    expect(unwrap({ success: true }, 200)).toBeUndefined();
  });

  test('mã 200 nhưng `success: false` vẫn là lỗi', () => {
    expect(() => unwrap({ success: false, message: 'Hết hàng' }, 200)).toThrow('Hết hàng');
  });
});

describe('câu báo lỗi', () => {
  test.each([
    ['offline', 'Không có kết nối mạng'],
    ['timeout', 'phản hồi quá lâu'],
    [fail(408), 'phản hồi quá lâu'],
    [fail(401), 'đăng nhập lại'],
    [fail(403), 'không có quyền'],
    [fail(404), 'Không tìm thấy'],
    [fail(400), 'chưa hợp lệ'],
    [fail(422, 'Email đã tồn tại'), 'Email đã tồn tại'],
    [fail(418), 'Có lỗi xảy ra'],
    [fail(500, 'NullReferenceException'), 'Hệ thống đang bận'],
  ] as const)('%j thành "%s"', async (reply, message) => {
    server.on('GET /x', () => reply);
    const error: unknown = await api.get('/x', { skipAuth: true }).catch(e => e);
    expect(getErrorMessage(error)).toContain(message);
  });

  test('lỗi trong code không lộ nội dung kỹ thuật ra màn hình', () => {
    const bug = new TypeError('undefined is not a function');
    expect(getErrorMessage(bug)).toBe('Có lỗi xảy ra. Vui lòng thử lại.');
    expect(toHttpError(bug).cause).toBe(bug);
  });
});

describe('query client', () => {
  const temporary = new HttpError({ kind: 'network' });

  test('chỉ thử lại lỗi tạm thời, tối đa 2 lần', () => {
    expect(shouldRetry(0, temporary)).toBe(true);
    expect(shouldRetry(2, temporary)).toBe(false);
    expect(shouldRetry(0, new HttpError({ kind: 'forbidden' }))).toBe(false);
  });

  test('tải lỗi thì hiện toast, trừ khi ghi `silent`', async () => {
    const show = jest.spyOn(toast, 'error').mockImplementation(() => undefined);
    const queryFn = () => Promise.reject(new HttpError({ kind: 'notFound' }));

    await queryClient.fetchQuery({ queryKey: ['a'], queryFn }).catch(() => undefined);
    await queryClient
      .fetchQuery({ queryKey: ['b'], queryFn, meta: { silent: true } })
      .catch(() => undefined);
    expect(show.mock.calls).toEqual([['Không tìm thấy dữ liệu.']]);
  });

  test('gửi thành công thì báo và làm cũ danh sách liên quan', async () => {
    const show = jest.spyOn(toast, 'success').mockImplementation(() => undefined);
    queryClient.setQueryData(['orders'], []);

    await new MutationObserver(queryClient, {
      mutationFn: async () => 'ok',
      meta: { successMessage: 'Đã lưu', invalidates: [['orders']] },
    }).mutate();
    expect(show).toHaveBeenCalledWith('Đã lưu');
    expect(queryClient.getQueryState(['orders'])?.isInvalidated).toBe(true);
  });

  test('gửi lỗi thì không tự gửi lại, kể cả lúc mất mạng', async () => {
    const show = jest.spyOn(toast, 'error').mockImplementation(() => undefined);
    const mutationFn = jest.fn(() => Promise.reject(temporary));
    onlineManager.setOnline(false);

    await new MutationObserver(queryClient, { mutationFn }).mutate().catch(() => undefined);
    await new MutationObserver(queryClient, { mutationFn, meta: { silent: true } })
      .mutate()
      .catch(() => undefined);
    onlineManager.setOnline(true);

    expect(mutationFn).toHaveBeenCalledTimes(2);
    expect(show).toHaveBeenCalledTimes(1);
  });

  test('có mạng lại hoặc mở lại app thì React Query được báo', () => {
    const onNetwork = jest.spyOn(NetInfo, 'addEventListener').mockReturnValue(jest.fn());
    const onAppState = jest
      .spyOn(AppState, 'addEventListener')
      .mockReturnValue({ remove: jest.fn() } as unknown as ReturnType<
        typeof AppState.addEventListener
      >);
    const stop = watchAppStatus();
    const setNetwork = onNetwork.mock.calls[0][0] as (state: {
      isConnected: boolean | null;
    }) => void;
    const setAppState = onAppState.mock.calls[0][1];

    setNetwork({ isConnected: false });
    expect(onlineManager.isOnline()).toBe(false);
    setNetwork({ isConnected: null });
    expect(onlineManager.isOnline()).toBe(true);
    setAppState('background');
    expect(focusManager.isFocused()).toBe(false);
    setAppState('active');
    expect(focusManager.isFocused()).toBe(true);
    stop();
  });
});

test('thiếu biến môi trường thì báo rõ tên biến', () => {
  expect(readEnv({ API_URL: ' https://a ' }, 'API_URL')).toBe('https://a');
  expect(() => readEnv({ API_URL: '' }, 'API_URL')).toThrow('Thiếu biến API_URL');
});

test('bản phát hành không chấp nhận địa chỉ http', () => {
  expect(readApiUrl('http://10.0.0.1', true)).toBe('http://10.0.0.1');
  expect(readApiUrl('https://api', false)).toBe('https://api');
  expect(() => readApiUrl('http://10.0.0.1', false)).toThrow('https://');
});
