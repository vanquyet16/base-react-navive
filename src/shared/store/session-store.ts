import { create } from 'zustand';
import type { User } from '@/shared/types/user';

interface SessionState {
  /** Có người dùng nghĩa là đã đăng nhập, null nghĩa là chưa */
  user: User | null;
  setUser: (user: User | null) => void;
}

// Ai đang đăng nhập. Không lưu xuống máy: mỗi lần mở app sẽ dùng token để hỏi lại server.
// Màn hình không gọi `setUser` trực tiếp mà đi qua `features/auth/api/session.ts`.
export const useSessionStore = create<SessionState>()(set => ({
  user: null,
  // Đổi người dùng, app tự chuyển giữa màn Login và Home theo giá trị này
  setUser: user => set({ user }),
}));

// Cho biết đã đăng nhập chưa. Dùng để chọn hiện màn Login hay Home.
export const useIsAuthenticated = () => useSessionStore(state => state.user !== null);

// Lấy thông tin người đang đăng nhập
export const useCurrentUser = () => useSessionStore(state => state.user);
