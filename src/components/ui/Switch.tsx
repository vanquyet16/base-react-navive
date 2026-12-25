import { Switch as RNSwitch, View } from 'react-native';
import { createStyles } from '@/shared/theme/create-styles';
import { useTheme } from '@/shared/theme/use-theme';
import { Text } from './Text';

interface SwitchProps {
  label: string;
  value: boolean;
  onValueChange: (value: boolean) => void;
  disabled?: boolean;
  testID?: string;
}

// Công tắc bật tắt, có chữ mô tả bên trái
export const Switch = ({ label, value, onValueChange, disabled, testID }: SwitchProps) => {
  const theme = useTheme();
  const styles = useStyles();

  return (
    <View style={styles.row}>
      <Text style={styles.label}>{label}</Text>
      <RNSwitch
        value={value}
        onValueChange={onValueChange}
        disabled={disabled}
        trackColor={{ false: theme.colors.border, true: theme.colors.primary }}
        thumbColor={theme.colors.onPrimary}
        accessibilityLabel={label}
        testID={testID}
      />
    </View>
  );
};

const useStyles = createStyles((_theme, rs) => ({
  row: { flexDirection: 'row', alignItems: 'center', gap: rs.space(12) },
  label: { flex: 1 },
}));
