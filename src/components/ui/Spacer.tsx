import { View } from 'react-native';
import { useResponsive, type Spacing } from '@/shared/theme/use-responsive';

interface SpacerProps {
  size?: Spacing;
  testID?: string;
}

// Khoảng trống giữa hai khối. Các phần tử cách đều nhau thì dùng `gap` trong style sẽ gọn hơn.
export const Spacer = ({ size = 16, testID }: SpacerProps) => {
  const rs = useResponsive();
  const side = rs.space(size);
  return <View style={{ width: side, height: side }} testID={testID} />;
};
