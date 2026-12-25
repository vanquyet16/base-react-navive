import { Image } from 'react-native';
import { useResponsive } from '@/shared/theme/use-responsive';

interface LogoProps {
  size?: number;
  testID?: string;
}

// Logo của app. Đổi logo thì thay file `src/assets/images/logo.png`.
export const Logo = ({ size = 120, testID }: LogoProps) => {
  const rs = useResponsive();
  const side = rs.size(size);

  return (
    <Image
      source={require('@/assets/images/logo.png')}
      style={{ width: side, height: side }}
      resizeMode="contain"
      accessibilityLabel="Logo"
      testID={testID}
    />
  );
};
