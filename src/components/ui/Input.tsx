import { useState, type ReactNode, type Ref } from 'react';
import { TextInput, View, type TextInputProps } from 'react-native';
import { createStyles } from '@/shared/theme/create-styles';
import { useTheme } from '@/shared/theme/use-theme';
import { Field, useFieldStyles, type FieldProps } from './Field';
import { Icon } from './Icon';
import { Touchable } from './Touchable';

export interface InputProps extends TextInputProps, FieldProps {
  ref?: Ref<TextInput>;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
}

// Ô nhập chữ. Có `secureTextEntry` thì tự thêm nút con mắt để xem mật khẩu.
// Trong form thì dùng `FormInput`, nó đã nối sẵn với react-hook-form.
export const Input = ({
  ref,
  label,
  error,
  required,
  containerStyle,
  leftIcon,
  rightIcon,
  secureTextEntry = false,
  editable = true,
  multiline = false,
  onFocus,
  onBlur,
  style,
  ...rest
}: InputProps) => {
  const theme = useTheme();
  const fieldStyles = useFieldStyles();
  const styles = useStyles();
  const [isFocused, setIsFocused] = useState(false);
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);

  return (
    <Field label={label} error={error} required={required} containerStyle={containerStyle}>
      <View
        style={[
          fieldStyles.box,
          multiline && styles.multilineBox,
          isFocused && fieldStyles.boxFocused,
          error && fieldStyles.boxError,
          !editable && styles.locked,
        ]}
      >
        {leftIcon}
        <TextInput
          accessibilityLabel={label}
          placeholderTextColor={theme.colors.placeholder}
          {...rest}
          ref={ref}
          editable={editable}
          multiline={multiline}
          secureTextEntry={secureTextEntry && !isPasswordVisible}
          onFocus={event => {
            setIsFocused(true);
            onFocus?.(event);
          }}
          onBlur={event => {
            setIsFocused(false);
            onBlur?.(event);
          }}
          style={[styles.input, multiline && styles.multilineInput, style]}
        />
        {secureTextEntry && (
          <Touchable
            accessibilityLabel={isPasswordVisible ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
            onPress={() => setIsPasswordVisible(!isPasswordVisible)}
          >
            <Icon name={isPasswordVisible ? 'eye-off' : 'eye'} size={18} tone="textSecondary" />
          </Touchable>
        )}
        {rightIcon}
      </View>
    </Field>
  );
};

const useStyles = createStyles((theme, rs) => ({
  input: {
    flex: 1,
    // Kéo ô chữ cao bằng khung để chạm chỗ nào trong khung cũng gõ được
    alignSelf: 'stretch',
    padding: 0,
    fontSize: rs.text('body').fontSize,
    color: theme.colors.text,
  },
  multilineBox: { alignItems: 'flex-start', paddingVertical: rs.space(12) },
  multilineInput: { minHeight: rs.size(96), textAlignVertical: 'top' },
  locked: { opacity: 0.5 },
}));
