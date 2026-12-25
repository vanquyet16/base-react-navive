import { Icon } from './Icon';
import { Input } from './Input';
import { Touchable } from './Touchable';

interface SearchBarProps {
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
  testID?: string;
}

// Ô tìm kiếm, gõ chữ vào thì hiện thêm nút xóa nhanh
export const SearchBar = ({
  value,
  onChangeText,
  placeholder = 'Tìm kiếm...',
  testID,
}: SearchBarProps) => (
  <Input
    value={value}
    onChangeText={onChangeText}
    placeholder={placeholder}
    accessibilityLabel={placeholder}
    autoCorrect={false}
    returnKeyType="search"
    leftIcon={<Icon name="search" size={18} tone="textSecondary" />}
    rightIcon={
      value ? (
        <Touchable accessibilityLabel="Xóa nội dung tìm kiếm" onPress={() => onChangeText('')}>
          <Icon name="x" size={18} tone="textSecondary" />
        </Touchable>
      ) : undefined
    }
    testID={testID}
  />
);
