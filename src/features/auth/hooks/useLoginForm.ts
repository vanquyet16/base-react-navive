import { useForm } from 'react-hook-form';
import type { LoginInput } from '../types';
import { useLogin } from './useLogin';

// Phần xử lý của form đăng nhập: giữ giá trị các ô, kiểm tra rồi gửi đi. Giao diện nằm ở `LoginForm`.
export const useLoginForm = () => {
  const { mutate, isPending } = useLogin();
  const { control, handleSubmit, setFocus } = useForm<LoginInput>({
    defaultValues: { username: '', password: '' },
  });

  return {
    control,
    isSubmitting: isPending,
    // Nhập xong tài khoản, bấm "Tiếp" trên bàn phím thì nhảy xuống ô mật khẩu
    focusPassword: () => setFocus('password'),
    // Bỏ khoảng trắng thừa ở tài khoản, riêng mật khẩu giữ nguyên từng ký tự
    submit: handleSubmit(({ username, password }) =>
      mutate({ username: username.trim(), password }),
    ),
  };
};
