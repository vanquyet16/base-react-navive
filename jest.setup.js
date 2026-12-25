/* eslint-env jest */

// Giả lập các phần native, vì test chạy trên Node chứ không phải trên điện thoại
jest.mock('react-native-worklets', () => require('react-native-worklets/lib/module/mock'));
jest.mock('react-native-reanimated', () => require('react-native-reanimated/mock'));
jest.mock(
  'react-native-safe-area-context',
  () => require('react-native-safe-area-context/jest/mock').default,
);
jest.mock('@react-native-community/netinfo', () =>
  require('@react-native-community/netinfo/jest/netinfo-mock.js'),
);
jest.mock('react-native-bootsplash', () => ({ hide: jest.fn(() => Promise.resolve()) }));
jest.mock('react-native-vector-icons/Feather', () => 'Feather');
jest.mock('react-native-vector-icons/MaterialCommunityIcons', () => 'MaterialCommunityIcons');
jest.mock('react-native-config', () => ({ API_URL: 'https://api.test' }));

// Keychain giả, nhớ dữ liệu trong bộ nhớ
jest.mock('react-native-keychain', () => {
  let saved = false;
  return {
    ACCESSIBLE: { AFTER_FIRST_UNLOCK_THIS_DEVICE_ONLY: 'AfterFirstUnlockThisDeviceOnly' },
    getGenericPassword: jest.fn(async () => saved),
    setGenericPassword: jest.fn(async (username, password) => {
      saved = { username, password };
      return saved;
    }),
    resetGenericPassword: jest.fn(async () => {
      saved = false;
      return true;
    }),
  };
});

// MMKV giả, nhớ dữ liệu trong bộ nhớ
jest.mock('react-native-mmkv', () => ({
  MMKV: class {
    data = new Map();
    getString = key => this.data.get(key);
    set = (key, value) => this.data.set(key, value);
    delete = key => this.data.delete(key);
  },
}));

// Log của app chỉ làm rối kết quả test. Riêng `console.error` vẫn để hiện vì đó là lỗi thật của React.
beforeEach(() => {
  jest.spyOn(console, 'debug').mockImplementation(() => undefined);
  jest.spyOn(console, 'warn').mockImplementation(() => undefined);
});
