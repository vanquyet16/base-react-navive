import { useController, type FieldValues, type UseControllerProps } from 'react-hook-form';
import { DatePicker, type DatePickerProps } from '@/components/ui';

type FormDatePickerProps<T extends FieldValues> = UseControllerProps<T> &
  Omit<DatePickerProps, 'value' | 'onChange' | 'error'>;

// Ô chọn ngày nối sẵn với form, giá trị trong form là `Date | null`
export const FormDatePicker = <T extends FieldValues>({
  control,
  name,
  rules,
  defaultValue,
  shouldUnregister,
  ...pickerProps
}: FormDatePickerProps<T>) => {
  const { field, fieldState } = useController({
    control,
    name,
    rules,
    defaultValue,
    shouldUnregister,
  });

  return (
    <DatePicker
      {...pickerProps}
      value={field.value ?? null}
      onChange={field.onChange}
      error={fieldState.error?.message}
    />
  );
};
