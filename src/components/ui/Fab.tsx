import type { ComponentProps } from 'react';
import Animated from 'react-native-reanimated';
import { createStyles } from '@/shared/theme/create-styles';
import { Icon, type IconName } from './Icon';
import { Touchable } from './Touchable';

interface FabProps {
  /** Nút không có chữ, nên phải mô tả cho trình đọc màn hình */
  accessibilityLabel: string;
  onPress: () => void;
  icon?: IconName;
  /** Truyền `fabStyle` của `useScrollFab` để nút tự ẩn khi cuộn xuống */
  style?: ComponentProps<typeof Animated.View>['style'];
  testID?: string;
}

// Nút tròn nổi ở góc phải dưới màn hình
export const Fab = ({ accessibilityLabel, onPress, icon = 'plus', style, testID }: FabProps) => {
  const styles = useStyles();

  return (
    <Animated.View style={[styles.position, style]}>
      <Touchable
        accessibilityLabel={accessibilityLabel}
        onPress={onPress}
        style={styles.button}
        testID={testID}
      >
        <Icon name={icon} tone="onPrimary" />
      </Touchable>
    </Animated.View>
  );
};

const useStyles = createStyles((theme, rs) => ({
  position: { position: 'absolute', right: rs.space(20), bottom: rs.space(20) },
  button: {
    alignItems: 'center',
    justifyContent: 'center',
    width: rs.size(56),
    height: rs.size(56),
    borderRadius: theme.radius.full,
    backgroundColor: theme.colors.primary,
    ...theme.shadows.md,
  },
}));
