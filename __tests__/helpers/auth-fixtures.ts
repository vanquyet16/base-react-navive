import * as Keychain from 'react-native-keychain';

export const LOGIN = 'POST /api/Account/Login';
export const REFRESH = 'POST /auth/refresh';
export const LOGOUT = 'POST /auth/logout';
export const ME = 'GET /auth/me';

export const userBody = {
  id: 7,
  username: 'an.nguyen',
  displayName: 'Nguyễn Văn An',
  email: 'an@example.com',
};

// Giả như lần trước đã đăng nhập và token còn nằm trong máy
export const saveOldSession = (tokens = { accessToken: 'old', refreshToken: 'refresh-1' }) =>
  Keychain.setGenericPassword('token', JSON.stringify(tokens));
