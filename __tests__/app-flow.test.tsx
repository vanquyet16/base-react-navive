import { fail, ok, server } from './helpers/fake-server';
import { LOGIN, LOGOUT, ME, REFRESH, saveOldSession, userBody } from './helpers/auth-fixtures';
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import * as Keychain from 'react-native-keychain';
import { App } from '@/app/App';
import { endSession } from '@/features/auth/api/session';
import { api } from '@/shared/api/http-client';
import { queryClient } from '@/shared/api/query-client';
import { toast } from '@/shared/ui-feedback/toast';

// Điền form rồi bấm nút đăng nhập
const logIn = async (username = 'an.nguyen', password = 'matkhau') => {
  fireEvent.changeText(await screen.findByTestId('login-username'), username);
  fireEvent.changeText(screen.getByTestId('login-password'), password);
  fireEvent.press(screen.getByTestId('login-submit'));
};

// Dọn mutation ngay khi xong, để Jest không phải chờ hẹn giờ 5 phút của React Query
const defaults = queryClient.getDefaultOptions();
queryClient.setDefaultOptions({ ...defaults, mutations: { ...defaults.mutations, gcTime: 0 } });

let toastError: jest.SpyInstance;

beforeEach(() => {
  toastError = jest.spyOn(toast, 'error').mockImplementation(() => undefined);
});

afterEach(async () => {
  // Dọn phiên và server giả để test sau bắt đầu từ đầu
  await endSession();
  server.reset();
  jest.restoreAllMocks();
});

test('đăng nhập, token hết hạn tự làm mới, rồi đăng xuất về Login', async () => {
  let validToken = 'token-1';
  server.on(LOGIN, () =>
    ok({ tokens: { accessToken: 'token-1', refreshToken: 'refresh-1' }, user: userBody }),
  );
  server.on(REFRESH, () => {
    validToken = 'token-2';
    return ok({ tokens: { accessToken: 'token-2', refreshToken: 'refresh-2' } });
  });
  server.on('GET /orders', ({ token }) => (token === validToken ? ok(['đơn 1']) : fail(401)));
  server.on(LOGOUT, () => ok());

  // Đăng nhập xong thì thấy Home
  render(<App />);
  await logIn(' an.nguyen ', 'mat khau ');
  expect(await screen.findByText('Xin chào')).toBeOnTheScreen();
  expect(server.last().body).toEqual({ username: 'an.nguyen', password: 'mat khau ' });
  expect(Keychain.setGenericPassword).toHaveBeenLastCalledWith(
    'token',
    JSON.stringify({ accessToken: 'token-1', refreshToken: 'refresh-1' }),
    expect.anything(),
  );

  // Token hết hạn giữa chừng: người dùng không biết gì, dữ liệu vẫn về
  validToken = 'đã hết hạn';
  await expect(api.get('/orders')).resolves.toEqual(['đơn 1']);
  expect(server.count(REFRESH)).toBe(1);

  // Đăng xuất từ menu
  fireEvent.press(screen.getByLabelText('Mở menu'));
  fireEvent.press(await screen.findByTestId('logout', { includeHiddenElements: true }));
  expect(await screen.findByTestId('login-submit')).toBeOnTheScreen();
  expect(server.count(LOGOUT)).toBe(1);
  await expect(Keychain.getGenericPassword()).resolves.toBe(false);
});

test('sai mật khẩu: báo đúng câu của server, chỉ gọi một lần, ở lại Login', async () => {
  server.on(LOGIN, () => fail(401, 'Sai tài khoản hoặc mật khẩu'));

  render(<App />);
  await logIn();
  await waitFor(() => expect(toastError).toHaveBeenCalledWith('Sai tài khoản hoặc mật khẩu'));

  expect(toastError).toHaveBeenCalledTimes(1);
  expect(server.count(LOGIN)).toBe(1);
  expect(server.count(REFRESH)).toBe(0);
  expect(screen.getByTestId('login-submit')).toBeOnTheScreen();
});

test('bỏ trống thì báo ngay tại ô và không gọi server', async () => {
  render(<App />);
  await logIn('   ', '');

  expect(await screen.findByText('Vui lòng nhập tài khoản')).toBeOnTheScreen();
  expect(screen.getByText('Vui lòng nhập mật khẩu')).toBeOnTheScreen();
  expect(server.count(LOGIN)).toBe(0);
});

test('mất mạng lúc đăng nhập: báo lỗi và cho bấm lại', async () => {
  server.on(LOGIN, () => 'offline');

  render(<App />);
  await logIn();
  await waitFor(() =>
    expect(toastError).toHaveBeenCalledWith(expect.stringContaining('Không có kết nối mạng')),
  );
  expect(screen.getByTestId('login-submit')).toBeEnabled();
});

test('mở lại app khi còn phiên thì vào thẳng Home', async () => {
  await saveOldSession();
  server.on(ME, () => ok(userBody));

  render(<App />);
  expect(await screen.findByText('Xin chào')).toBeOnTheScreen();
  expect(server.last().token).toBe('old');
});

test('mở app lúc mất mạng: giữ phiên, bấm Thử lại thì vào được Home', async () => {
  await saveOldSession();
  server.on(ME, () => 'offline');

  render(<App />);
  expect(await screen.findByText(/Không có kết nối mạng/)).toBeOnTheScreen();
  await expect(Keychain.getGenericPassword()).resolves.toBeTruthy();

  server.on(ME, () => ok(userBody));
  fireEvent.press(screen.getByTestId('retry'));
  expect(await screen.findByText('Xin chào')).toBeOnTheScreen();
});

test('menu hiện đúng người dùng, chọn mục trong menu và bấm lại tab đang mở vẫn ở Home', async () => {
  await saveOldSession();
  server.on(ME, () => ok(userBody));
  render(<App />);
  await screen.findByText('Xin chào');

  fireEvent.press(screen.getByLabelText('Mở menu'));
  expect(await screen.findByText(userBody.displayName)).toBeOnTheScreen();
  expect(screen.getByText(userBody.email)).toBeOnTheScreen();
  fireEvent.press(screen.getByRole('menuitem', { name: 'Trang chủ' }));
  fireEvent.press(screen.getByTestId('tab-Home'));
  expect(screen.getByTestId('tab-Home')).toBeSelected();
  expect(screen.getByText('Xin chào')).toBeOnTheScreen();
});

test('phiên hết hạn hẳn khi đang dùng thì tự về Login', async () => {
  await saveOldSession();
  server.on(ME, () => ok(userBody));
  render(<App />);
  await screen.findByText('Xin chào');

  server.on('GET /orders', () => fail(401));
  server.on(REFRESH, () => fail(400, 'Refresh token hết hạn'));
  await act(async () => {
    await expect(api.get('/orders')).rejects.toThrow('Refresh token hết hạn');
  });

  expect(await screen.findByTestId('login-submit')).toBeOnTheScreen();
  await expect(Keychain.getGenericPassword()).resolves.toBe(false);
});
