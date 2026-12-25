import {
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

// Phải cuộn quá chừng này mới đổi trạng thái, để tay rung nhẹ nút không nhấp nháy
const MIN_SCROLL = 10;

// Đẩy nút xuống chừng này là khuất hẳn khỏi màn hình
const HIDDEN_OFFSET = 200;

// Cho nút nổi tự ẩn khi cuộn xuống và hiện lại khi cuộn lên.
// Gắn `onScroll` vào danh sách của Reanimated, gắn `fabStyle` vào `Fab`.
export const useScrollFab = () => {
  const lastY = useSharedValue(0);
  const isHidden = useSharedValue(false);

  // Chạy trên luồng giao diện nên JS có bận thì nút vẫn mượt
  const onScroll = useAnimatedScrollHandler(event => {
    // iOS kéo quá đỉnh ra số âm, coi như đang ở đỉnh
    const y = Math.max(event.contentOffset.y, 0);
    if (Math.abs(y - lastY.value) < MIN_SCROLL) {
      return;
    }
    isHidden.value = y > lastY.value;
    lastY.value = y;
  });

  // Trượt nút ra vào
  const fabStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: withTiming(isHidden.value ? HIDDEN_OFFSET : 0) }],
  }));

  return { onScroll, fabStyle };
};
