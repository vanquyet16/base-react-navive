import { createStyles } from '@/shared/theme/create-styles';
import { Field, useFieldStyles, type FieldProps } from './Field';
import { Icon, type IconName } from './Icon';
import { Text } from './Text';
import { Touchable } from './Touchable';

export interface PickerFieldProps extends FieldProps {
  /** Chữ đang hiện trong ô, chưa chọn gì thì để trống */
  value?: string;
  placeholder?: string;
  icon?: IconName;
  disabled?: boolean;
  onPress: () => void;
  testID?: string;
}

// Ô trông như ô nhập nhưng bấm vào để mở bảng chọn. Select và DatePicker dùng cái này.
export const PickerField = ({
  label,
  error,
  required,
  containerStyle,
  value,
  placeholder = 'Chọn...',
  icon = 'chevron-down',
  disabled,
  onPress,
  testID,
}: PickerFieldProps) => {
  const fieldStyles = useFieldStyles();
  const styles = useStyles();

  return (
    <Field label={label} error={error} required={required} containerStyle={containerStyle}>
      <Touchable
        accessibilityLabel={label ?? placeholder}
        accessibilityValue={{ text: value || placeholder }}
        disabled={disabled}
        onPress={onPress}
        style={[fieldStyles.box, error && fieldStyles.boxError]}
        testID={testID}
      >
        <Text tone={value ? 'text' : 'placeholder'} numberOfLines={1} style={styles.value}>
          {value || placeholder}
        </Text>
        <Icon name={icon} size={18} tone="textSecondary" />
      </Touchable>
    </Field>
  );
};

const useStyles = createStyles(() => ({
  value: { flex: 1 },
}));
