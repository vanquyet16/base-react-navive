import type { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Icon, Text, Touchable, type IconName } from '@/components/ui';
import { createStyles } from '@/shared/theme/create-styles';

export interface TabConfig {
  label: string;
  icon: IconName;
}

interface TabBarProps extends BottomTabBarProps {
  tabs: Record<string, TabConfig>;
}

// Thanh tab ở đáy màn hình. Nó chiếm chỗ thật nên không bao giờ đè lên nội dung.
export const TabBar = ({ state, navigation, tabs }: TabBarProps) => {
  const styles = useStyles();
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.bar, { paddingBottom: insets.bottom }]} accessibilityRole="tablist">
      {state.routes.map((route, index) => {
        const { label, icon } = tabs[route.name];
        const isFocused = state.index === index;
        const tone = isFocused ? 'primary' : 'textSecondary';

        // Báo cho màn hình biết tab được bấm, ví dụ để cuộn lên đầu khi bấm lại tab đang mở
        const handlePress = () => {
          const event = navigation.emit({
            type: 'tabPress',
            target: route.key,
            canPreventDefault: true,
          });
          if (!isFocused && !event.defaultPrevented) {
            navigation.navigate(route.name, route.params);
          }
        };

        return (
          <Touchable
            key={route.key}
            accessibilityRole="tab"
            accessibilityLabel={label}
            accessibilityState={{ selected: isFocused }}
            onPress={handlePress}
            style={styles.tab}
            testID={`tab-${route.name}`}
          >
            <Icon name={icon} size={22} tone={tone} />
            <Text variant="caption" tone={tone} numberOfLines={1}>
              {label}
            </Text>
          </Touchable>
        );
      })}
    </View>
  );
};

const useStyles = createStyles((theme, rs) => ({
  bar: {
    flexDirection: 'row',
    borderTopWidth: 1,
    borderTopColor: theme.colors.border,
    backgroundColor: theme.colors.surface,
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: rs.space(2),
    minHeight: rs.controlHeight('lg'),
  },
}));
