import {
  createMaterialTopTabNavigator,
  type MaterialTopTabBarProps,
} from '@react-navigation/material-top-tabs';
import type { ComponentType } from 'react';
import { View } from 'react-native';
import { Tabs, type TabItem, type TabsProps } from '@/components/ui';
import { createStyles } from '@/shared/theme/create-styles';

const Navigator = createMaterialTopTabNavigator();

interface TopTabsProps {
  tabs: (TabItem & { component: ComponentType })[];
  variant?: TabsProps['variant'];
}

// Nhiều trang nằm cạnh nhau trong một màn, bấm tab hoặc vuốt ngang để chuyển.
// Trang nào mở tới mới tạo, nên có nhiều tab cũng không làm chậm lúc vào màn.
export const TopTabs = ({ tabs, variant }: TopTabsProps) => (
  <Navigator.Navigator
    screenOptions={{ lazy: true }}
    tabBar={props => <TopTabBar {...props} variant={variant} />}
  >
    {tabs.map(({ key, label, component }) => (
      <Navigator.Screen key={key} name={key} component={component} options={{ title: label }} />
    ))}
  </Navigator.Navigator>
);

// Nối thanh `Tabs` của app vào bộ điều hướng
const TopTabBar = ({
  state,
  descriptors,
  navigation,
  variant,
}: MaterialTopTabBarProps & Pick<TopTabsProps, 'variant'>) => {
  const styles = useStyles();

  return (
    <View style={styles.bar}>
      <Tabs
        variant={variant}
        tabs={state.routes.map(route => ({
          key: route.key,
          label: descriptors[route.key].options.title ?? route.name,
        }))}
        activeKey={state.routes[state.index].key}
        onChange={key => {
          const route = state.routes.find(item => item.key === key);
          if (route) {
            navigation.navigate(route.name);
          }
        }}
      />
    </View>
  );
};

const useStyles = createStyles((_theme, rs) => ({
  bar: { padding: rs.space(12) },
}));
