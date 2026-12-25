import type { ReactNode } from 'react';
import { View, type StyleProp, type ViewStyle } from 'react-native';
import { createStyles } from '@/shared/theme/create-styles';
import { Touchable } from './Touchable';

interface CardProps {
  children: ReactNode;
  /** Truyền vào thì cả thẻ bấm được */
  onPress?: () => void;
  accessibilityLabel?: string;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

// Khung nền nổi để gom một nhóm nội dung
export const Card = ({ children, onPress, accessibilityLabel, style, testID }: CardProps) => {
  const styles = useStyles();

  if (onPress) {
    return (
      <Touchable
        accessibilityLabel={accessibilityLabel}
        onPress={onPress}
        style={[styles.card, style]}
        testID={testID}
      >
        {children}
      </Touchable>
    );
  }
  return (
    <View style={[styles.card, style]} testID={testID}>
      {children}
    </View>
  );
};

const useStyles = createStyles((theme, rs) => ({
  card: {
    padding: rs.space(16),
    borderRadius: theme.radius.lg,
    backgroundColor: theme.colors.surface,
    ...theme.shadows.md,
  },
}));
