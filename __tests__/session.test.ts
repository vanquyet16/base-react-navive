import { fail, ok, server } from './helpers/fake-server';
import { LOGIN, LOGOUT, ME, REFRESH, saveOldSession, userBody } from './helpers/auth-fixtures';
import * as Keychain from 'react-native-keychain';
import { endSession, restoreSession, signIn, signOut } from '@/features/auth/api/session';
import { api } from '@/shared/api/http-client';
import { queryClient } from '@/shared/api/query-client';
import { useSessionStore } from '@/shared/store/session-store';
import { tokenStore } from '@/shared/store/token-store';

const currentUser = () => useSessionStore.getState().user;

// Vào app với một phiên có sẵn
const startWithSession = async (tokens?: { accessToken: string; refreshToken: string }) => {
  await saveOldSession(tokens);
  server.on(ME, () => ok(userBody));
  await restoreSession();
};

afterEach(async () => {
  await endSession();
  server.reset();
});

describe('đăng nhập', () => {
  test('backend không gửi người dùng thì tự hỏi thêm', async () => {
    server.on(LOGIN, () => ok({ tokens: { accessToken: 'a' } }));
    server.on(ME, ({ token }) => (token === 'a' ? ok({ id: 1, username: 'an' }) : fail(401)));

    await signIn({ username: 'an', password: 'x' });
    expect(currentUser()).toEqual({
      id: '1',
      username: 'an',
      displayName: 'an',
      email: null,
      avatar: null,
    });
    expect(tokenStore.getRefreshToken()).toBeNull();
  });

  test('hỏi thêm người dùng bị lỗi thì không giữ token nửa vời', async () => {
    server.on(LOGIN, () => ok({ tokens: { accessToken: 'a' } }));
    server.on(ME, () => fail(500));

    await expect(signIn({ username: 'an', password: 'x' })).rejects.toMatchObject({
      kind: 'server',
    });
    expect(currentUser()).toBeNull();
    expect(tokenStore.getAccessToken()).toBeNull();
  });

  test('backend không trả token thì báo lỗi, không vào app', async () => {
    server.on(LOGIN, () => ok({ user: userBody }));
    await expect(signIn({ username: 'an', password: 'x' })).rejects.toThrow('accessToken');
    expect(currentUser()).toBeNull();
  });
});

describe('làm mới token', () => {
  test('nhiều request cùng hết hạn chỉ làm mới một lần', async () => {
    await startWithSession();
    server.on(REFRESH, () => ok({ tokens: { accessToken: 'new' } }));
    server.on('GET /a', ({ token }) => (token === 'new' ? ok('a') : fail(401)));
    server.on('GET /b', ({ token }) => (token === 'new' ? ok('b') : fail(401)));

    await expect(Promise.all([api.get('/a'), api.get('/b')])).resolves.toEqual(['a', 'b']);
    expect(server.count(REFRESH)).toBe(1);

    // Backend không cấp refresh token mới thì giữ cái cũ
    expect(tokenStore.getRefreshToken()).toBe('refresh-1');
  });

  test('request về muộn dùng luôn token mới, không làm mới lần nữa', async () => {
    await startWithSession();
    server.on(REFRESH, () => ok({ tokens: { accessToken: 'new' } }));
    server.on('GET /slow', async ({ token }) => {
      if (token === 'new') {
        return ok('xong');
      }
      // Trong lúc request này chờ, một request khác đã làm mới token
      await tokenStore.save({ accessToken: 'new', refreshToken: 'refresh-2' });
      return fail(401);
    });

    await expect(api.get('/slow')).resolves.toBe('xong');
    expect(server.count(REFRESH)).toBe(0);
  });

  test('token mới vẫn bị từ chối thì dừng, không lặp mãi', async () => {
    await startWithSession();
    server.on(REFRESH, () => ok({ tokens: { accessToken: 'new' } }));
    server.on('GET /a', () => fail(401));

    await expect(api.get('/a')).rejects.toMatchObject({ kind: 'unauthorized' });
    expect(server.count('GET /a')).toBe(2);
    expect(server.count(REFRESH)).toBe(1);
  });

  test.each(['offline', 'timeout', fail(503)] as const)(
    'làm mới không được vì lỗi tạm thời thì vẫn giữ phiên (%j)',
    async reply => {
      await startWithSession();
      server.on(REFRESH, () => reply);
      server.on('GET /a', () => fail(401));

      await expect(api.get('/a')).rejects.toBeInstanceOf(Error);
      expect(currentUser()).not.toBeNull();
      expect(tokenStore.getRefreshToken()).toBe('refresh-1');
    },
  );

  test('đăng xuất trong lúc đang làm mới thì token không sống lại', async () => {
    await startWithSession();
    server.on('GET /a', () => fail(401));
    server.on(REFRESH, async () => {
      await endSession();
      return ok({ tokens: { accessToken: 'new', refreshToken: 'refresh-2' } });
    });

    await expect(api.get('/a')).rejects.toMatchObject({ kind: 'unauthorized' });
    expect(tokenStore.getAccessToken()).toBeNull();
    await expect(Keychain.getGenericPassword()).resolves.toBe(false);
  });
});

describe('mở lại app', () => {
  test('chưa từng đăng nhập thì không gọi server', async () => {
    await restoreSession();
    expect(server.count(ME)).toBe(0);
    expect(currentUser()).toBeNull();
  });

  test('không có refresh token và token bị từ chối thì về Login', async () => {
    await Keychain.setGenericPassword('token', '{"accessToken":"old","refreshToken":null}');
    server.on(ME, () => fail(401));

    await restoreSession();
    expect(server.count(REFRESH)).toBe(0);
    expect(tokenStore.getAccessToken()).toBeNull();
  });

  test('tài khoản bị khóa (403) thì về Login', async () => {
    await saveOldSession();
    server.on(ME, () => fail(403));
    await restoreSession();
    expect(tokenStore.getAccessToken()).toBeNull();
  });
});

test.each(['offline', fail(500), fail(401)] as const)(
  'server lỗi vẫn đăng xuất được và dọn sạch dữ liệu (%j)',
  async reply => {
    await startWithSession();
    server.on(LOGOUT, () => reply);
    queryClient.setQueryData(['orders'], ['đơn của người cũ']);

    await signOut();
    expect(server.count(LOGOUT)).toBe(1);
    expect(server.count(REFRESH)).toBe(0);
    expect(currentUser()).toBeNull();
    expect(tokenStore.getAccessToken()).toBeNull();
    expect(queryClient.getQueryData(['orders'])).toBeUndefined();
  },
);
