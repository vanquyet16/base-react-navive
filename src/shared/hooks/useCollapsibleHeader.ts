import {
  Extrapolation,
  interpolate,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useSharedValue,
} from 'react-native-reanimated';

interface CollapsibleHeaderOptions {
  /** Chiều cao lúc mở hết, đã nhân tỉ lệ bằng `rs.size` */
  expandedHeight: number;
  /** Chiều cao còn lại sau khi thu gọn */
  collapsedHeight: number;
}

// Header lớn tự thu gọn khi cuộn xuống. Đặt header `position: 'absolute'` với chiều cao `expandedHeight`,
// và chừa `paddingTop: expandedHeight` cho nội dung cuộn.
export const useCollapsibleHeader = ({
  expandedHeight,
  collapsedHeight,
}: CollapsibleHeaderOptions) => {
  const scrollY = useSharedValue(0);
  const distance = expandedHeight - collapsedHeight;

  // Ghi lại vị trí cuộn ngay trên luồng giao diện
  const onScroll = useAnimatedScrollHandler(event => {
    scrollY.value = event.contentOffset.y;
  });

  // Đẩy cả header lên trên. Không đổi `height`, vì đổi chiều cao làm máy tính lại bố cục mỗi khung hình.
  const headerStyle = useAnimatedStyle(() => ({
    transform: [
      {
        translateY: interpolate(scrollY.value, [0, distance], [0, -distance], Extrapolation.CLAMP),
      },
    ],
  }));

  // Phần nội dung chỉ có lúc mở rộng, mờ dần ở nửa đầu quãng cuộn
  const expandedStyle = useAnimatedStyle(() => ({
    opacity: interpolate(scrollY.value, [0, distance / 2], [1, 0], Extrapolation.CLAMP),
  }));

  // Phần nội dung chỉ có lúc thu gọn, hiện dần ở nửa sau
  const collapsedStyle = useAnimatedStyle(() => ({
    opacity: interpolate(scrollY.value, [distance / 2, distance], [0, 1], Extrapolation.CLAMP),
  }));

  return { onScroll, headerStyle, expandedStyle, collapsedStyle };
};
