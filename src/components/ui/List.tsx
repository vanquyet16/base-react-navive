import { FlashList, type FlashListProps } from '@shopify/flash-list';
import { ActivityIndicator, View } from 'react-native';
import { createStyles } from '@/shared/theme/create-styles';
import { useTheme } from '@/shared/theme/use-theme';
import { Text } from './Text';

interface ListProps<T> extends Omit<FlashListProps<T>, 'onEndReached' | 'ListFooterComponent'> {
  /** Cuộn gần tới cuối thì gọi, dùng để tải trang tiếp theo */
  onLoadMore?: () => void;
  isLoadingMore?: boolean;
  emptyText?: string;
}

// Danh sách dài. Chỉ vẽ những dòng đang nhìn thấy nên hàng nghìn dòng vẫn cuộn mượt.
// Phải đặt trong khung có chiều cao, thường là `flex: 1`, và không đặt trong ScrollView.
export const List = <T,>({
  onLoadMore,
  isLoadingMore = false,
  emptyText = 'Không có dữ liệu',
  ...rest
}: ListProps<T>) => {
  const theme = useTheme();
  const styles = useStyles();

  return (
    <FlashList
      showsVerticalScrollIndicator={false}
      onEndReachedThreshold={0.5}
      ListEmptyComponent={
        <View style={styles.message}>
          <Text tone="textSecondary" align="center">
            {emptyText}
          </Text>
        </View>
      }
      {...rest}
      // Đang tải trang trước thì không gọi thêm, tránh tải trùng
      onEndReached={isLoadingMore ? undefined : onLoadMore}
      ListFooterComponent={
        isLoadingMore ? (
          <View style={styles.message}>
            <ActivityIndicator color={theme.colors.primary} accessibilityLabel="Đang tải thêm" />
          </View>
        ) : null
      }
    />
  );
};

const useStyles = createStyles((_theme, rs) => ({
  message: { padding: rs.space(24) },
}));
