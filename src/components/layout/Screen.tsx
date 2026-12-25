import { BottomTabBarHeightContext } from '@react-navigation/bottom-tabs';
import { useIsFocused } from '@react-navigation/native';
import { useContext, type ReactNode } from 'react';
import { KeyboardAvoidingView, ScrollView, StatusBar } from 'react-native';
import { SafeAreaView, type Edge } from 'react-native-safe-area-context';
import { createStyles } from '@/shared/theme/create-styles';
import { useTheme } from '@/shared/theme/use-theme';

interface ScreenProps {
  /** Thường là `<AppHeader />` */
  header?: ReactNode;
  /** Cho nội dung cuộn được. Màn có `List` thì đừng bật, vì List tự cuộn. */
  scroll?: boolean;
  children: ReactNode;
  testID?: string;
}

// Khung chung của mọi màn hình: nền, tai thỏ, bàn phím và màu chữ thanh trạng thái
export const Screen = ({ header, scroll = false, children, testID }: ScreenProps) => {
  const theme = useTheme();
  const styles = useStyles();
  const isFocused = useIsFocused();
  const isInsideTabs = useContext(BottomTabBarHeightContext) !== undefined;

  // Header và thanh tab đã tự chừa chỗ ở đỉnh và đáy, nên chỉ chừa khi không có chúng
  const edges: Edge[] = ['left', 'right'];
  if (!header) {
    edges.push('top');
  }
  if (!isInsideTabs) {
    edges.push('bottom');
  }

  return (
    // Khung tránh bàn phím phải bọc cả header, nếu không sẽ tính hụt đúng bằng chiều cao header
    <KeyboardAvoidingView behavior="padding" style={styles.screen} testID={testID}>
      {/* Header có nền đậm nên chữ thanh trạng thái phải sáng. Chỉ màn đang mở mới được đổi. */}
      {isFocused && (
        <StatusBar barStyle={header || theme.isDark ? 'light-content' : 'dark-content'} />
      )}
      {header}
      <SafeAreaView edges={edges} style={styles.fill}>
        {scroll ? (
          <ScrollView
            contentContainerStyle={styles.scrollContent}
            // Đang mở bàn phím mà bấm nút thì nút ăn ngay, không phải bấm hai lần
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            {children}
          </ScrollView>
        ) : (
          children
        )}
      </SafeAreaView>
    </KeyboardAvoidingView>
  );
};

const useStyles = createStyles(theme => ({
  screen: { flex: 1, backgroundColor: theme.colors.background },
  fill: { flex: 1 },
  scrollContent: { flexGrow: 1 },
}));
