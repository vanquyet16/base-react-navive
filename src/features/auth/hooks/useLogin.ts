import { useMutation } from '@tanstack/react-query';
import { signIn } from '../api/session';

// Gửi yêu cầu đăng nhập. Sai mật khẩu hay mất mạng thì toast tự hiện, xem `query-client.ts`.
export const useLogin = () => useMutation({ mutationFn: signIn });
