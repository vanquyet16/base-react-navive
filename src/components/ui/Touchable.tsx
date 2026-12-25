import {
  Pressable,
  StyleSheet,
  type PressableProps,
  type StyleProp,
  type ViewStyle,
} from 'react-native';

export interface TouchableProps extends Omit<PressableProps, 'style' | 'disabled'> {
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
}

// Vùng bấm chuẩn: ấn vào thì mờ đi, bị khóa thì mờ hẳn, và trình đọc màn hình nhận ra là nút.
// Mọi thứ bấm được trong app đều dùng cái này để cảm giác bấm giống nhau.
export const Touchable = ({
  disabled = false,
  style,
  accessibilityState,
  ...rest
}: TouchableProps) => (
  <Pressable
    accessibilityRole="button"
    hitSlop={8}
    {...rest}
    disabled={disabled}
    accessibilityState={{ disabled, ...accessibilityState }}
    style={({ pressed }) => [style, pressed && styles.pressed, disabled && styles.disabled]}
  />
);

const styles = StyleSheet.create({
  pressed: { opacity: 0.7 },
  disabled: { opacity: 0.5 },
});
