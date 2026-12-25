import { DrawerActions, useNavigation } from '@react-navigation/native';
import type { ReactNode } from 'react';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { CountBadge, Icon, Text, Touchable, type IconName } from '@/components/ui';
import { createStyles } from '@/shared/theme/create-styles';

interface AppHeaderProps {
  title: string;
  subtitle?: string;
  /** Nút bên trái: quay lại, mở menu, hoặc không có gì */
  left?: 'back' | 'menu' | 'none';
  /** Nút bên phải, thường là một hoặc hai `HeaderButton` */
  right?: ReactNode;
}

// Thanh tiêu đề của màn hình, truyền vào prop `header` của `Screen`
export const AppHeader = ({ title, subtitle, left = 'back', right }: AppHeaderProps) => {
  const styles = useStyles();
  const insets = useSafeAreaInsets();
  const navigation = useNavigation();

  return (
    <View style={[styles.header, { paddingTop: insets.top }]}>
      <View style={styles.row}>
        <View style={styles.side}>
          {left === 'back' && navigation.canGoBack() && (
            <HeaderButton icon="arrow-left" label="Quay lại" onPress={navigation.goBack} />
          )}
          {left === 'menu' && (
            <HeaderButton
              icon="menu"
              label="Mở menu"
              onPress={() => navigation.dispatch(DrawerActions.openDrawer())}
            />
          )}
        </View>
        <View style={styles.center}>
          <Text variant="h5" tone="onPrimary" numberOfLines={1} accessibilityRole="header">
            {title}
          </Text>
          {subtitle && (
            <Text variant="caption" tone="onPrimary" numberOfLines={1}>
              {subtitle}
            </Text>
          )}
        </View>
        <View style={[styles.side, styles.right]}>{right}</View>
      </View>
    </View>
  );
};

interface HeaderButtonProps {
  icon: IconName;
  /** Mô tả nút cho trình đọc màn hình */
  label: string;
  onPress: () => void;
  /** Số đỏ ở góc icon, ví dụ số thông báo chưa đọc */
  count?: number;
}

// Nút icon nằm trên thanh tiêu đề
export const HeaderButton = ({ icon, label, onPress, count = 0 }: HeaderButtonProps) => {
  const styles = useStyles();

  return (
    <Touchable accessibilityLabel={label} onPress={onPress} style={styles.button}>
      <CountBadge count={count}>
        <Icon name={icon} size={22} tone="onPrimary" />
      </CountBadge>
    </Touchable>
  );
};

const useStyles = createStyles((theme, rs) => ({
  header: { backgroundColor: theme.colors.primary },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: rs.controlHeight('lg'),
    paddingHorizontal: rs.space(8),
  },
  // Hai bên rộng tối thiểu bằng nhau để tiêu đề nằm đúng giữa
  side: { flexDirection: 'row', minWidth: rs.size(48) },
  right: { justifyContent: 'flex-end' },
  center: { flex: 1, alignItems: 'center' },
  button: {
    alignItems: 'center',
    justifyContent: 'center',
    width: rs.size(44),
    height: rs.size(44),
  },
}));
