import { createStyles } from '@/shared/theme/create-styles';
import { Icon, type IconName } from './Icon';
import { Text } from './Text';
import { Touchable } from './Touchable';

interface ChipProps {
  label: string;
  selected: boolean;
  onPress: () => void;
  icon?: IconName;
  disabled?: boolean;
  testID?: string;
}

// Viên thuốc để bật tắt một lựa chọn, thường dùng làm bộ lọc
export const Chip = ({ label, selected, onPress, icon, disabled, testID }: ChipProps) => {
  const styles = useStyles();
  const tone = selected ? 'onPrimary' : 'textSecondary';

  return (
    <Touchable
      accessibilityLabel={label}
      accessibilityState={{ selected }}
      disabled={disabled}
      onPress={onPress}
      style={[styles.chip, selected && styles.selected]}
      testID={testID}
    >
      {icon && <Icon name={icon} size={14} tone={tone} />}
      <Text variant="bodySmall" tone={tone}>
        {label}
      </Text>
    </Touchable>
  );
};

const useStyles = createStyles((theme, rs) => ({
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: rs.space(6),
    minHeight: rs.controlHeight('sm'),
    paddingHorizontal: rs.space(16),
    borderRadius: theme.radius.full,
    borderWidth: 1,
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.surface,
  },
  selected: { borderColor: theme.colors.primary, backgroundColor: theme.colors.primary },
}));
