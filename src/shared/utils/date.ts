// Thêm số 0 ở trước cho đủ hai chữ số
const pad = (value: number) => String(value).padStart(2, '0');

// Date sang "2026-12-25", tính theo giờ trên máy.
// Không dùng `toISOString` vì hàm đó đổi sang giờ UTC, buổi sáng ở Việt Nam sẽ bị lùi một ngày.
export const toDateKey = (date: Date): string =>
  `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;

// "2026-12-25" sang Date lúc 0 giờ của ngày đó
export const fromDateKey = (key: string): Date => {
  const [year, month, day] = key.split('-').map(Number);
  return new Date(year, month - 1, day);
};

// Ngày để hiện cho người dùng: "25/12/2026"
export const formatDate = (date: Date): string =>
  `${pad(date.getDate())}/${pad(date.getMonth() + 1)}/${date.getFullYear()}`;
