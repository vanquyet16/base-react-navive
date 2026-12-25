import { Image, View } from 'react-native';
import { createStyles } from '@/shared/theme/create-styles';
import { useResponsive } from '@/shared/theme/use-responsive';
import { Text } from './Text';

// Lấy chữ cái đầu và cuối của tên, "Nguyễn Văn An" thành "NA"
export const getInitials = (name: string): string => {
  const words = name.trim().split(/\s+/).filter(Boolean);
  const first = words[0]?.charAt(0) ?? '?';
  const last = words.length > 1 ? words[words.length - 1].charAt(0) : '';
  return (first + last).toUpperCase();
};

interface AvatarProps {
  name: string;
  /** Địa chỉ ảnh, không có thì hiện chữ cái đầu của tên */
  uri?: string | null;
  size?: number;
  testID?: string;
}

// Ảnh đại diện hình tròn
export const Avatar = ({ name, uri, size = 40, testID }: AvatarProps) => {
  const styles = useStyles();
  const rs = useResponsive();
  const side = rs.size(size);
  const circle = { width: side, height: side, borderRadius: side / 2 };

  // Có ảnh thì hiện ảnh
  if (uri) {
    return (
      <Image
        source={{ uri }}
        style={[styles.background, circle]}
        accessibilityLabel={`Ảnh đại diện của ${name}`}
        testID={testID}
      />
    );
  }

  // Không có ảnh thì hiện chữ cái đầu
  return (
    <View
      style={[styles.background, styles.initials, circle]}
      accessible
      accessibilityLabel={`Ảnh đại diện của ${name}`}
      testID={testID}
    >
      <Text weight="bold" tone="primary" maxFontSizeMultiplier={1}>
        {getInitials(name)}
      </Text>
    </View>
  );
};

const useStyles = createStyles(theme => ({
  background: { backgroundColor: theme.colors.primaryLight },
  initials: { alignItems: 'center', justifyContent: 'center' },
}));
