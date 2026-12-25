import { View } from 'react-native';
import { FormInput } from '@/components/form/FormInput';
import { Button, Icon } from '@/components/ui';
import { createStyles } from '@/shared/theme/create-styles';
import { useLoginForm } from '../hooks/useLoginForm';

// Form đăng nhập: tài khoản, mật khẩu và nút gửi
export const LoginForm = () => {
  const styles = useStyles();
  const { control, isSubmitting, focusPassword, submit } = useLoginForm();

  return (
    <View style={styles.form}>
      <FormInput
        control={control}
        name="username"
        label="Tài khoản"
        placeholder="Nhập tài khoản"
        // Chỉ gõ dấu cách cũng tính là chưa nhập
        rules={{ validate: value => value.trim() !== '' || 'Vui lòng nhập tài khoản' }}
        leftIcon={<Icon name="user" size={18} tone="textSecondary" />}
        autoCapitalize="none"
        autoCorrect={false}
        autoComplete="username"
        textContentType="username"
        returnKeyType="next"
        submitBehavior="submit"
        onSubmitEditing={focusPassword}
        testID="login-username"
      />
      <FormInput
        control={control}
        name="password"
        label="Mật khẩu"
        placeholder="Nhập mật khẩu"
        rules={{ required: 'Vui lòng nhập mật khẩu' }}
        leftIcon={<Icon name="lock" size={18} tone="textSecondary" />}
        secureTextEntry
        autoCapitalize="none"
        autoComplete="current-password"
        textContentType="password"
        returnKeyType="done"
        onSubmitEditing={submit}
        testID="login-password"
      />
      <Button title="Đăng nhập" onPress={submit} loading={isSubmitting} testID="login-submit" />
    </View>
  );
};

const useStyles = createStyles((_theme, rs) => ({
  form: { gap: rs.space(16) },
}));
