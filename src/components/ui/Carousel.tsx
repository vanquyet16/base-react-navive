import { useEffect, useRef, useState, type ReactElement } from 'react';
import { FlatList, View } from 'react-native';
import { createStyles } from '@/shared/theme/create-styles';

interface CarouselProps<T> {
  data: T[];
  keyExtractor: (item: T) => string;
  renderItem: (item: T) => ReactElement;
  /** Số giây tự chuyển trang, bỏ trống thì đứng yên */
  autoPlaySeconds?: number;
  testID?: string;
}

// Băng chuyền vuốt ngang, mỗi lần một trang, có chấm tròn báo vị trí
export const Carousel = <T,>({
  data,
  keyExtractor,
  renderItem,
  autoPlaySeconds,
  testID,
}: CarouselProps<T>) => {
  const styles = useStyles();
  const listRef = useRef<FlatList<T>>(null);
  const [width, setWidth] = useState(0);
  const [index, setIndex] = useState(0);
  const [isDragging, setIsDragging] = useState(false);

  // Hẹn giờ sang trang kế. Người dùng đang kéo thì dừng, thả tay ra mới đếm lại.
  useEffect(() => {
    if (!autoPlaySeconds || isDragging || width === 0 || data.length < 2) {
      return undefined;
    }
    const timer = setTimeout(() => {
      const next = (index + 1) % data.length;
      listRef.current?.scrollToOffset({ offset: next * width, animated: true });
      setIndex(next);
    }, autoPlaySeconds * 1000);
    return () => clearTimeout(timer);
  }, [autoPlaySeconds, data.length, index, isDragging, width]);

  return (
    // Đo bề rộng thật của khung để mỗi trang rộng vừa khít
    <View onLayout={event => setWidth(event.nativeEvent.layout.width)} testID={testID}>
      <FlatList
        ref={listRef}
        data={data}
        keyExtractor={keyExtractor}
        renderItem={({ item }) => <View style={{ width }}>{renderItem(item)}</View>}
        getItemLayout={(_items, position) => ({
          length: width,
          offset: width * position,
          index: position,
        })}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onScrollBeginDrag={() => setIsDragging(true)}
        onScrollEndDrag={() => setIsDragging(false)}
        onMomentumScrollEnd={event =>
          setIndex(Math.round(event.nativeEvent.contentOffset.x / Math.max(width, 1)))
        }
      />
      <View
        style={styles.dots}
        accessible
        accessibilityLabel={`Trang ${index + 1} trên ${data.length}`}
      >
        {data.map((item, position) => (
          <View
            key={keyExtractor(item)}
            style={[styles.dot, position === index && styles.activeDot]}
          />
        ))}
      </View>
    </View>
  );
};

const useStyles = createStyles((theme, rs) => ({
  dots: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: rs.space(6),
    paddingTop: rs.space(8),
  },
  dot: {
    width: rs.size(6),
    height: rs.size(6),
    borderRadius: theme.radius.full,
    backgroundColor: theme.colors.border,
  },
  activeDot: { backgroundColor: theme.colors.primary },
}));
