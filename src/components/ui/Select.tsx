import { useState } from 'react';
import { View } from 'react-native';
import { createStyles } from '@/shared/theme/create-styles';
import { toSearchText } from '@/shared/utils/search-text';
import { Icon } from './Icon';
import { List } from './List';
import { Modal } from './Modal';
import { PickerField, type PickerFieldProps } from './PickerField';
import { SearchBar } from './SearchBar';
import { Text } from './Text';
import { Touchable } from './Touchable';

export interface SelectOption {
  label: string;
  value: string;
}

export interface SelectProps extends Omit<PickerFieldProps, 'value' | 'onPress' | 'icon'> {
  options: SelectOption[];
  value?: string | null;
  onChange: (value: string) => void;
  /** Hiện ô tìm kiếm, nên bật khi có nhiều lựa chọn */
  searchable?: boolean;
}

// Ô chọn một giá trị trong danh sách, bấm vào thì mở bảng ở đáy màn hình
export const Select = ({
  options,
  value,
  onChange,
  searchable = false,
  ...fieldProps
}: SelectProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const selected = options.find(option => option.value === value);

  return (
    <>
      <PickerField {...fieldProps} value={selected?.label} onPress={() => setIsOpen(true)} />
      <Modal
        visible={isOpen}
        onClose={() => setIsOpen(false)}
        title={fieldProps.label ?? 'Chọn'}
        position="bottom"
      >
        <OptionList
          options={options}
          value={value}
          searchable={searchable}
          onSelect={next => {
            onChange(next);
            setIsOpen(false);
          }}
        />
      </Modal>
    </>
  );
};

interface OptionListProps {
  options: SelectOption[];
  value?: string | null;
  searchable: boolean;
  onSelect: (value: string) => void;
}

// Nội dung bảng chọn. Tách riêng để gõ tìm kiếm không render lại ô ở ngoài,
// và mỗi lần mở lại bảng thì ô tìm kiếm tự trống.
const OptionList = ({ options, value, searchable, onSelect }: OptionListProps) => {
  const styles = useStyles();
  const [query, setQuery] = useState('');
  const keyword = toSearchText(query);
  const matches = keyword
    ? options.filter(option => toSearchText(option.label).includes(keyword))
    : options;

  return (
    <>
      {searchable && <SearchBar value={query} onChangeText={setQuery} />}
      {/* Ít lựa chọn thì bảng thấp, nhiều thì dừng ở nửa màn hình rồi cuộn */}
      <View style={[styles.list, { height: options.length * styles.option.height }]}>
        <List
          data={matches}
          extraData={value}
          keyExtractor={option => option.value}
          keyboardShouldPersistTaps="handled"
          emptyText="Không tìm thấy"
          renderItem={({ item }) => {
            const isSelected = item.value === value;
            return (
              <Touchable
                accessibilityLabel={item.label}
                accessibilityState={{ selected: isSelected }}
                onPress={() => onSelect(item.value)}
                style={styles.option}
              >
                <Text tone={isSelected ? 'primary' : 'text'} numberOfLines={1} style={styles.label}>
                  {item.label}
                </Text>
                {isSelected && <Icon name="check" size={18} tone="primary" />}
              </Touchable>
            );
          }}
        />
      </View>
    </>
  );
};

const useStyles = createStyles((_theme, rs) => ({
  list: { maxHeight: rs.height / 2, minHeight: rs.controlHeight('lg') },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: rs.space(12),
    height: rs.controlHeight('md'),
  },
  label: { flex: 1 },
}));
