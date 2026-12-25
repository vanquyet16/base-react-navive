import * as Keychain from 'react-native-keychain';
import Toast from 'react-native-toast-message';
import { migrateSettings, useSettingsStore } from '@/shared/store/settings-store';
import { persistStorage } from '@/shared/store/storage';
import { tokenStore } from '@/shared/store/token-store';
import { toast } from '@/shared/ui-feedback/toast';
import { formatDate, fromDateKey, toDateKey } from '@/shared/utils/date';
import { logger, maskSecrets } from '@/shared/utils/logger';
import { toSearchText } from '@/shared/utils/search-text';

afterEach(() => jest.restoreAllMocks());

describe('token', () => {
  test('nằm trong Keychain, đọc lại được sau khi mở app, xóa là hết', async () => {
    await tokenStore.save({ accessToken: 'a', refreshToken: 'r' });
    await expect(tokenStore.load()).resolves.toEqual({ accessToken: 'a', refreshToken: 'r' });
    expect(Keychain.setGenericPassword).toHaveBeenCalledWith(
      'token',
      expect.any(String),
      expect.objectContaining({ accessible: 'AfterFirstUnlockThisDeviceOnly' }),
    );

    await tokenStore.clear();
    expect(tokenStore.getAccessToken()).toBeNull();
    await expect(tokenStore.load()).resolves.toBeNull();
  });

  test('dữ liệu trong máy bị hỏng thì coi như chưa đăng nhập', async () => {
    jest.spyOn(console, 'warn').mockImplementation(() => undefined);
    await Keychain.setGenericPassword('token', 'không phải json');
    await expect(tokenStore.load()).resolves.toBeNull();
    await tokenStore.clear();
  });
});

describe('cài đặt', () => {
  test('tự lưu xuống máy', async () => {
    useSettingsStore.getState().setThemeMode('dark');
    expect(await persistStorage.getItem('app-store')).toContain('"themeMode":"dark"');
    persistStorage.removeItem('app-store');
    expect(await persistStorage.getItem('app-store')).toBeNull();
  });

  test('đọc được dữ liệu của bản cũ', () => {
    expect(migrateSettings({ theme: 'dark', language: 'vi' }, 0)).toEqual({ themeMode: 'dark' });
    expect(migrateSettings({ themeMode: 'system' }, 1)).toEqual({ themeMode: 'system' });
    expect(migrateSettings(undefined, 0)).toEqual({ themeMode: 'light' });
  });
});

describe('log', () => {
  test('che mật khẩu và token dù nằm sâu', () => {
    expect(
      maskSecrets({
        username: 'an',
        password: '123',
        data: [{ accessToken: 'x', refreshToken: 'y' }],
        headers: { Authorization: 'Bearer x' },
        note: null,
      }),
    ).toEqual({
      username: 'an',
      password: '***',
      data: [{ accessToken: '***', refreshToken: '***' }],
      headers: { Authorization: '***' },
      note: null,
    });
  });

  test('bản release không in gì', () => {
    const spy = jest.spyOn(console, 'error').mockImplementation(() => undefined);
    logger.error('lỗi', { otp: '1234' });
    logger.error('lỗi');
    expect(spy.mock.calls).toEqual([['[App] lỗi', { otp: '***' }], ['[App] lỗi']]);

    const env = globalThis as { __DEV__?: boolean };
    env.__DEV__ = false;
    logger.error('lỗi');
    env.__DEV__ = true;
    expect(spy).toHaveBeenCalledTimes(2);
  });
});

test('toast gọi đúng thư viện', () => {
  const show = jest.spyOn(Toast, 'show').mockImplementation(() => undefined);
  toast.success('Xong');
  toast.error('Hỏng');
  expect(show.mock.calls.map(([options]) => [options.type, options.text1])).toEqual([
    ['success', 'Xong'],
    ['error', 'Hỏng'],
  ]);
});

test('ngày và tìm kiếm tiếng Việt', () => {
  const date = new Date(2026, 0, 5, 1);
  expect(toDateKey(date)).toBe('2026-01-05');
  expect(toDateKey(fromDateKey('2026-01-05'))).toBe('2026-01-05');
  expect(formatDate(date)).toBe('05/01/2026');
  expect(toSearchText(' Đà Nẵng ')).toBe('da nang');
});
