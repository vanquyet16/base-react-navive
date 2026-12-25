import { useController, type FieldValues, type UseControllerProps } from 'react-hook-form';
import { Select, type SelectProps } from '@/components/ui';

type FormSelectProps<T extends FieldValues> = UseControllerProps<T> &
  Omit<SelectProps, 'value' | 'onChange' | 'error'>;

// Ô chọn nối sẵn với form
export const FormSelect = <T extends FieldValues>({
  control,
  name,
  rules,
  defaultValue,
  shouldUnregister,
  ...selectProps
}: FormSelectProps<T>) => {
  const { field, fieldState } = useController({
    control,
    name,
    rules,
    defaultValue,
    shouldUnregister,
  });

  return (
    <Select
      {...selectProps}
      value={field.value}
      onChange={field.onChange}
      error={fieldState.error?.message}
    />
  );
};
