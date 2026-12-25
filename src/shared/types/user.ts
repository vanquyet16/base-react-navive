// Người dùng đang đăng nhập. API thật trả thêm trường nào cần dùng thì khai báo thêm ở đây.
export interface User {
  id: string;
  username: string;
  displayName: string;
  email: string | null;
  avatar: string | null;
}
