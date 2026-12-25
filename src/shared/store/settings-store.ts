import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { persistStorage } from './storage';

export type ThemeMode = 'light' | 'dark' | 'system';

interface SettingsState {
  themeMode: ThemeMode;
  setThemeMode: (mode: ThemeMode) => void;
}

// Chuyển dữ liệu của bản cũ sang dạng mới. Bản 0 lưu giao diện dưới tên `theme`.
// Lần sau đổi cấu trúc thì tăng `version` bên dưới và thêm một bước ở đây.
export const migrateSettings = (
  saved: unknown,
  version: number,
): Pick<SettingsState, 'themeMode'> => {
  const old = (saved ?? {}) as { theme?: ThemeMode; themeMode?: ThemeMode };
  return { themeMode: (version === 0 ? old.theme : old.themeMode) ?? 'light' };
};

// Cài đặt của người dùng, tự lưu xuống máy và còn nguyên khi mở lại app
export const useSettingsStore = create<SettingsState>()(
  persist(
    set => ({
      themeMode: 'light',
      // Đổi giao diện sáng, tối hoặc theo máy
      setThemeMode: themeMode => set({ themeMode }),
    }),
    {
      name: 'app-store',
      version: 1,
      storage: createJSONStorage(() => persistStorage),
      // Chỉ lưu dữ liệu, không lưu hàm
      partialize: state => ({ themeMode: state.themeMode }),
      migrate: (saved, version) => migrateSettings(saved, version) as SettingsState,
    },
  ),
);
