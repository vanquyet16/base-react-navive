import { useMutation } from '@tanstack/react-query';
import { signOut } from '../api/session';

// Đăng xuất rồi quay về màn Login
export const useLogout = () => useMutation({ mutationFn: signOut });
