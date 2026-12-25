import type { ReactNode } from 'react';
import { View } from 'react-native';
import ReanimatedSwipeable from 'react-native-gesture-handler/ReanimatedSwipeable';
import { createStyles } from '@/shared/theme/create-styles';
import { Icon, type IconName } from './Icon';
import { Text } from './Text';
import { Touchable } from './Touchable';

export interface SwipeAction {
  key: string;
  label: string;
  icon: IconName;
  onPress: () => void;
  /** Việc nguy hiểm như xóa thì dùng `error` */
  tone?: 'primary' | 'error';
}

interface SwipeableRowProps {
  children: ReactNode;
  actions: SwipeAction[];
  testID?: string;
}

// Dòng vuốt sang trái để hiện nút, ví dụ vuốt để xóa
export const SwipeableRow = ({ children, actions, testID }: SwipeableRowProps) => {
  const styles = useStyles();

  return (
    <ReanimatedSwipeable
      testID={testID}
      friction={1.5}
      overshootRight={false}
      renderRightActions={(_progress, _translation, row) => (
        <View style={styles.actions}>
          {actions.map(({ key, label, icon, onPress, tone = 'primary' }) => (
            <Touchable
              key={key}
              accessibilityLabel={label}
              style={[styles.action, styles[tone]]}
              onPress={() => {
                // Đóng dòng lại trước rồi mới làm việc
                row.close();
                onPress();
              }}
            >
              <Icon name={icon} size={20} tone="onPrimary" />
              <Text variant="caption" tone="onPrimary">
                {label}
              </Text>
            </Touchable>
          ))}
        </View>
      )}
    >
      {/* Người dùng trình đọc màn hình không vuốt được, nên cho họ chọn thẳng từ menu thao tác */}
      <View
        accessible
        accessibilityActions={actions.map(({ key, label }) => ({ name: key, label }))}
        onAccessibilityAction={event =>
          actions.find(({ key }) => key === event.nativeEvent.actionName)?.onPress()
        }
        testID={testID && `${testID}-content`}
      >
        {children}
      </View>
    </ReanimatedSwipeable>
  );
};

const useStyles = createStyles((theme, rs) => ({
  actions: { flexDirection: 'row' },
  action: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: rs.space(4),
    width: rs.size(80),
  },
  primary: { backgroundColor: theme.colors.primary },
  error: { backgroundColor: theme.colors.error },
}));
