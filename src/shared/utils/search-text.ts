// Bỏ dấu và đưa về chữ thường, để gõ "ha noi" vẫn tìm ra "Hà Nội"
export const toSearchText = (text: string): string =>
  text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[đĐ]/g, 'd')
    .toLowerCase()
    .trim();
