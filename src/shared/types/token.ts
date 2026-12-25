// Cặp token của một phiên đăng nhập. API không cấp refresh token thì để null.
export interface TokenPair {
  accessToken: string;
  refreshToken: string | null;
}
