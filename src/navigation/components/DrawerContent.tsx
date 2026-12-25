import type { DrawerContentComponentProps } from '@react-navigation/drawer';
import { ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Avatar, Button, Icon, Text, Touchable, type IconName } from '@/components/ui';
import { useLogout } from '@/features/auth';
import { useCurrentUser } from '@/shared/store/session-store';
import { createStyles } from '@/shared/theme/create-styles';
import type { TabParamList } from '../types';

// Các mục trong menu. Thêm mục mới thì thêm một dòng ở đây.
const MENU: { label: string; icon: IconName; tab: keyof TabParamList }[] = [
  { label: 'Trang chủ', icon: 'home', tab: 'Home' },
];

// Nội dung menu trái: người dùng, danh sách mục và nút đăng xuất
export const DrawerContent = ({ navigation }: DrawerContentComponentProps) => {
  const styles = useStyles();
  const insets = useSafeAreaInsets();
  const { mutate: logout, isPending } = useLogout();

  // Chừa tai thỏ và thanh điều hướng của máy, cả khi xoay ngang
  const safeArea = {
    paddingTop: insets.top,
    paddingBottom: insets.bottom,
    paddingLeft: insets.left,
  };

  return (
    <View style={[styles.container, safeArea]}>
      <UserInfo />
      <ScrollView contentContainerStyle={styles.menu}>
        {MENU.map(({ label, icon, tab }) => (
          <Touchable
            key={tab}
            accessibilityRole="menuitem"
            accessibilityLabel={label}
            style={styles.item}
            onPress={() => {
              navigation.navigate('Main', { screen: 'Tabs', params: { screen: tab } });
              navigation.closeDrawer();
            }}
          >
            <Icon name={icon} size={20} />
            <Text>{label}</Text>
          </Touchable>
        ))}
      </ScrollView>
      <View style={styles.footer}>
        <Button
          title="Đăng xuất"
          variant="outline"
          leftIcon="log-out"
          loading={isPending}
          onPress={() => logout()}
          testID="logout"
        />
      </View>
    </View>
  );
};

// Ảnh, tên và email của người đang đăng nhập
const UserInfo = () => {
  const styles = useStyles();
  const user = useCurrentUser();

  // Vừa đăng xuất xong thì menu còn đang đóng dở, lúc này không còn người dùng nữa
  if (!user) {
    return null;
  }
  return (
    <View style={styles.user}>
      <Avatar name={user.displayName} uri={user.avatar} size={56} />
      <View style={styles.userText}>
        <Text variant="h6" numberOfLines={1}>
          {user.displayName}
        </Text>
        <Text variant="bodySmall" tone="textSecondary" numberOfLines={1}>
          {user.email ?? user.username}
        </Text>
      </View>
    </View>
  );
};

const useStyles = createStyles((theme, rs) => ({
  container: { flex: 1, backgroundColor: theme.colors.surface },
  user: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: rs.space(12),
    padding: rs.space(20),
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  userText: { flex: 1 },
  menu: { padding: rs.space(12) },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: rs.space(16),
    minHeight: rs.controlHeight('md'),
    paddingHorizontal: rs.space(12),
  },
  footer: { padding: rs.space(20) },
}));
