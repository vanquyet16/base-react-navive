import { useController, type FieldValues, type UseControllerProps } from 'react-hook-form';
import { Input, type InputProps } from '@/components/ui';

type FormInputProps<T extends FieldValues> = UseControllerProps<T> &
  Omit<InputProps, 'ref' | 'value' | 'onChangeText' | 'onBlur' | 'error' | 'defaultValue'>;

// Ô nhập nối sẵn với form: tự giữ giá trị, tự hiện lỗi.
// Mỗi ô tự nghe giá trị của mình nên gõ ô này không làm ô khác render lại.
export const FormInput = <T extends FieldValues>({
  control,
  name,
  rules,
  defaultValue,
  shouldUnregister,
  ...inputProps
}: FormInputProps<T>) => {
  const { field, fieldState } = useController({
    control,
    name,
    rules,
    defaultValue,
    shouldUnregister,
  });

  return (
    <Input
      {...inputProps}
      ref={field.ref}
      value={field.value ?? ''}
      onChangeText={field.onChange}
      onBlur={field.onBlur}
      error={fieldState.error?.message}
    />
  );
};
