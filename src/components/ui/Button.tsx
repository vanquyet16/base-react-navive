import { ActivityIndicator, type StyleProp, type ViewStyle } from 'react-native';
import { createStyles } from '@/shared/theme/create-styles';
import type { ThemeColors } from '@/shared/theme/theme';
import type { ControlSize } from '@/shared/theme/use-responsive';
import { useTheme } from '@/shared/theme/use-theme';
import { Icon, type IconName } from './Icon';
import { Text } from './Text';
import { Touchable, type TouchableProps } from './Touchable';

export type ButtonVariant = 'primary' | 'secondary' | 'danger' | 'outline' | 'ghost';

// Màu chữ và icon của từng kiểu nút
const CONTENT_TONE: Record<ButtonVariant, keyof ThemeColors> = {
  primary: 'onPrimary',
  secondary: 'onPrimary',
  danger: 'onPrimary',
  outline: 'primary',
  ghost: 'primary',
};

interface ButtonProps extends Omit<TouchableProps, 'children' | 'style'> {
  title: string;
  variant?: ButtonVariant;
  size?: ControlSize;
  /** Đang xử lý: hiện vòng quay và không cho bấm thêm */
  loading?: boolean;
  leftIcon?: IconName;
  rightIcon?: IconName;
  style?: StyleProp<ViewStyle>;
}

// Nút bấm có chữ. Mặc định rộng hết khung chứa.
export const Button = ({
  title,
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  leftIcon,
  rightIcon,
  style,
  ...rest
}: ButtonProps) => {
  const theme = useTheme();
  const styles = useStyles();
  const tone = CONTENT_TONE[variant];

  return (
    <Touchable
      accessibilityLabel={title}
      {...rest}
      disabled={disabled || loading}
      accessibilityState={{ busy: loading }}
      style={[styles.button, styles[size], styles[variant], style]}
    >
      {loading ? (
        <ActivityIndicator color={theme.colors[tone]} />
      ) : (
        <>
          {leftIcon && <Icon name={leftIcon} size={18} tone={tone} />}
          <Text variant="label" weight="semibold" tone={tone} numberOfLines={1}>
            {title}
          </Text>
          {rightIcon && <Icon name={rightIcon} size={18} tone={tone} />}
        </>
      )}
    </Touchable>
  );
};

const useStyles = createStyles((theme, rs) => ({
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: rs.space(8),
    borderRadius: theme.radius.md,
  },
  sm: { minHeight: rs.controlHeight('sm'), paddingHorizontal: rs.space(12) },
  md: { minHeight: rs.controlHeight('md'), paddingHorizontal: rs.space(20) },
  lg: { minHeight: rs.controlHeight('lg'), paddingHorizontal: rs.space(24) },
  primary: { backgroundColor: theme.colors.primary },
  secondary: { backgroundColor: theme.colors.secondary },
  danger: { backgroundColor: theme.colors.error },
  outline: { borderWidth: 1, borderColor: theme.colors.primary },
  ghost: {},
}));
