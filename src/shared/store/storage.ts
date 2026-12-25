import { MMKV } from 'react-native-mmkv';
import type { StateStorage } from 'zustand/middleware';

const mmkv = new MMKV({ id: 'app-storage' });

// Cầu nối để Zustand lưu dữ liệu xuống máy bằng MMKV.
// Chỉ dùng cho cài đặt thường, còn token phải cất trong `token-store.ts`.
export const persistStorage: StateStorage = {
  // Chưa từng lưu thì trả null để Zustand dùng giá trị mặc định
  getItem: name => mmkv.getString(name) ?? null,
  // Ghi đè giá trị cũ
  setItem: (name, value) => mmkv.set(name, value),
  // Xóa hẳn khỏi máy
  removeItem: name => mmkv.delete(name),
};
