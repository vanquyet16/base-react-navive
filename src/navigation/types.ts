import type { NavigatorScreenParams } from '@react-navigation/native';

// Danh sách màn hình và tham số của từng màn. Màn không cần tham số thì ghi `undefined`.

// Các màn khi chưa đăng nhập
export type AuthStackParamList = {
  Login: undefined;
};

// Các tab ở thanh dưới
export type TabParamList = {
  Home: undefined;
};

// Các màn sau khi đăng nhập. Màn chi tiết mở đè lên thanh tab thì thêm vào đây.
export type MainStackParamList = {
  Tabs: NavigatorScreenParams<TabParamList>;
};

export type DrawerParamList = {
  Main: NavigatorScreenParams<MainStackParamList>;
};

export type RootStackParamList = {
  Auth: NavigatorScreenParams<AuthStackParamList>;
  App: NavigatorScreenParams<DrawerParamList>;
};

// Nhờ đoạn này `useNavigation()` tự biết tên màn và tham số, gõ sai là TypeScript báo
declare global {
  namespace ReactNavigation {
    interface RootParamList
      extends RootStackParamList,
        AuthStackParamList,
        DrawerParamList,
        MainStackParamList,
        TabParamList {}
  }
}
