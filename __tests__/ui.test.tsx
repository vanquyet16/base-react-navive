import { act, fireEvent, render, screen } from '@testing-library/react-native';
import type { ReactElement } from 'react';
import { StyleSheet } from 'react-native';
import {
  Avatar,
  Badge,
  Button,
  Card,
  Carousel,
  Chip,
  CountBadge,
  DatePicker,
  Divider,
  Fab,
  getInitials,
  Icon,
  Input,
  List,
  Loading,
  Logo,
  Modal,
  ModalActions,
  PickerField,
  SearchBar,
  SectionHeader,
  Select,
  Spacer,
  SwipeableRow,
  Switch,
  Tabs,
  Text,
  Touchable,
} from '@/components/ui';
import { useSettingsStore } from '@/shared/store/settings-store';
import { darkTheme, lightTheme } from '@/shared/theme/theme';

const noop = () => undefined;
const TABS = [
  { key: 'a', label: 'Mới' },
  { key: 'b', label: 'Cũ' },
];

// Mọi component giao diện, kèm `testID` và tên mà trình đọc màn hình phải đọc được
const EVERY_COMPONENT: [name: string, element: ReactElement, label?: string][] = [
  ['Avatar chữ', <Avatar testID="x" name="Nguyễn Văn An" />, 'Ảnh đại diện của Nguyễn Văn An'],
  ['Avatar ảnh', <Avatar testID="x" name="An" uri="https://a/b.png" />, 'Ảnh đại diện của An'],
  ['Badge', <Badge testID="x" label="Mới" tone="success" />],
  ['Button', <Button testID="x" title="Lưu" onPress={noop} leftIcon="check" />, 'Lưu'],
  ['Card', <Card testID="x" children={null} />],
  [
    'Card bấm được',
    <Card testID="x" accessibilityLabel="Đơn" onPress={noop} children={null} />,
    'Đơn',
  ],
  ['Chip', <Chip testID="x" label="Lọc" icon="filter" selected onPress={noop} />, 'Lọc'],
  [
    'CountBadge',
    <CountBadge testID="x" count={3}>
      <Icon name="bell" />
    </CountBadge>,
    '3 mục mới',
  ],
  [
    'DatePicker',
    <DatePicker testID="x" label="Ngày sinh" value={null} onChange={noop} />,
    'Ngày sinh',
  ],
  ['Divider', <Divider testID="x" label="Hoặc" />],
  ['Fab', <Fab testID="x" accessibilityLabel="Thêm" onPress={noop} />, 'Thêm'],
  ['Input', <Input testID="x" label="Tên" error="Sai" required />, 'Tên'],
  ['Loading', <Loading testID="x" />, 'Đang tải'],
  ['Logo', <Logo testID="x" />, 'Logo'],
  [
    'Modal',
    <Modal testID="x" visible title="Xóa?" position="bottom" onClose={noop} children={null} />,
    'Đóng',
  ],
  ['PickerField', <PickerField testID="x" label="Tỉnh" onPress={noop} />, 'Tỉnh'],
  ['SearchBar', <SearchBar testID="x" value="a" onChangeText={noop} />, 'Tìm kiếm...'],
  [
    'SectionHeader',
    <SectionHeader testID="x" title="Tin tức" onAction={noop} />,
    'Xem tất cả: Tin tức',
  ],
  ['Select', <Select testID="x" label="Tỉnh" options={[]} onChange={noop} />, 'Tỉnh'],
  ['Spacer', <Spacer testID="x" />],
  ['Switch', <Switch testID="x" label="Thông báo" value onValueChange={noop} />, 'Thông báo'],
  ['Tabs segment', <Tabs testID="x" tabs={TABS} activeKey="a" onChange={noop} />, 'Mới'],
  [
    'Tabs underline',
    <Tabs testID="x" variant="underline" tabs={TABS} activeKey="b" onChange={noop} />,
    'Cũ',
  ],
  ['Text', <Text testID="x">Xin chào</Text>],
  ['Touchable', <Touchable testID="x" accessibilityLabel="Mở" onPress={noop} />, 'Mở'],
];

afterEach(() => useSettingsStore.setState({ themeMode: 'light' }));

describe.each(['light', 'dark'] as const)('giao diện %s', themeMode => {
  test.each(EVERY_COMPONENT.map(([name, element, label]) => ({ name, element, label })))(
    '$name vẽ được, tìm được, đọc được',
    ({ element, label }) => {
      useSettingsStore.setState({ themeMode });
      render(element);
      expect(screen.getByTestId('x')).toBeOnTheScreen();
      if (label) {
        expect(screen.getAllByLabelText(label).length).toBeGreaterThan(0);
      }
    },
  );
});

test('chế độ tối đổi cả nền lẫn chữ của ô nhập', () => {
  useSettingsStore.setState({ themeMode: 'dark' });
  render(<Input testID="x" label="Tên" />);
  expect(screen.getByTestId('x')).toHaveStyle({ color: darkTheme.colors.text });
  expect(screen.getByTestId('x').parent?.parent).toHaveStyle({
    backgroundColor: darkTheme.colors.surface,
  });
});

describe('nút bấm', () => {
  test('bị khóa hoặc đang tải thì không bấm được và trông mờ đi', () => {
    const onPress = jest.fn();
    render(<Button testID="x" title="Lưu" onPress={onPress} disabled rightIcon="check" />);
    fireEvent.press(screen.getByTestId('x'));
    expect(screen.getByTestId('x')).toHaveStyle({ opacity: 0.5 });
    expect(screen.getByTestId('x')).toBeDisabled();

    screen.rerender(<Button testID="x" title="Lưu" onPress={onPress} loading />);
    fireEvent.press(screen.getByTestId('x'));
    expect(screen.getByTestId('x')).toBeBusy();
    expect(onPress).not.toHaveBeenCalled();

    screen.rerender(<Button testID="x" title="Lưu" onPress={onPress} />);
    fireEvent.press(screen.getByTestId('x'));
    expect(onPress).toHaveBeenCalledTimes(1);
  });
});

describe('ô nhập', () => {
  test('nút con mắt bật tắt mật khẩu', () => {
    render(<Input testID="x" label="Mật khẩu" secureTextEntry />);
    expect(screen.getByTestId('x').props.secureTextEntry).toBe(true);
    fireEvent.press(screen.getByLabelText('Hiện mật khẩu'));
    expect(screen.getByTestId('x').props.secureTextEntry).toBe(false);
    expect(screen.getByLabelText('Ẩn mật khẩu')).toBeOnTheScreen();
  });

  test('đang gõ thì viền đổi màu, vẫn gọi hàm của nơi dùng', () => {
    const onFocus = jest.fn();
    const onBlur = jest.fn();
    render(<Input testID="x" onFocus={onFocus} onBlur={onBlur} multiline />);
    // Tìm khung bao quanh ô chữ
    const borderColor = () =>
      StyleSheet.flatten(screen.getByTestId('x').parent?.parent?.props.style).borderColor;

    fireEvent(screen.getByTestId('x'), 'focus');
    expect(borderColor()).toBe(lightTheme.colors.primary);
    fireEvent(screen.getByTestId('x'), 'blur');
    expect(borderColor()).toBe(lightTheme.colors.border);
    expect(onFocus).toHaveBeenCalledTimes(1);
    expect(onBlur).toHaveBeenCalledTimes(1);
  });

  test('ô tìm kiếm xóa nhanh được', () => {
    const onChangeText = jest.fn();
    render(<SearchBar value="abc" onChangeText={onChangeText} />);
    fireEvent.press(screen.getByLabelText('Xóa nội dung tìm kiếm'));
    expect(onChangeText).toHaveBeenCalledWith('');
    screen.rerender(<SearchBar value="" onChangeText={onChangeText} />);
    expect(screen.queryByLabelText('Xóa nội dung tìm kiếm')).toBeNull();
  });
});

test('tên viết tắt của ảnh đại diện', () => {
  expect(getInitials('Nguyễn Văn An')).toBe('NA');
  expect(getInitials('  an ')).toBe('A');
  expect(getInitials('')).toBe('?');
});

test('số thông báo: quá 99 thì gọn lại, bằng 0 thì ẩn', () => {
  render(<CountBadge count={120} children={null} />);
  expect(screen.getByText('99+')).toBeOnTheScreen();
  screen.rerender(<CountBadge testID="x" count={0} children={null} />);
  expect(screen.queryByTestId('x')).toBeNull();
});

test('hộp thoại đóng bằng nút X, bấm ra ngoài và nút Back', () => {
  const onClose = jest.fn();
  const onConfirm = jest.fn();
  render(
    <Modal testID="x" visible title="Xóa?" onClose={onClose}>
      <ModalActions onConfirm={onConfirm} onCancel={onClose} confirmVariant="danger" />
    </Modal>,
  );
  fireEvent.press(screen.getByLabelText('Đóng'));
  fireEvent.press(screen.getByLabelText('Đóng hộp thoại', { includeHiddenElements: true }));
  fireEvent.press(screen.getByLabelText('Hủy'));
  expect(onClose).toHaveBeenCalledTimes(3);
  fireEvent.press(screen.getByLabelText('Đồng ý'));
  expect(onConfirm).toHaveBeenCalledTimes(1);
});

describe('chọn trong danh sách', () => {
  const options = [
    { label: 'Hà Nội', value: 'hn' },
    { label: 'Đà Nẵng', value: 'dn' },
  ];

  test('mở bảng, tìm không dấu, chọn rồi tự đóng', () => {
    const onChange = jest.fn();
    render(
      <Select
        testID="x"
        label="Tỉnh"
        options={options}
        value="hn"
        onChange={onChange}
        searchable
      />,
    );
    expect(screen.getByText('Hà Nội')).toBeOnTheScreen();

    fireEvent.press(screen.getByTestId('x'));
    fireEvent.changeText(screen.getByLabelText('Tìm kiếm...'), 'da nang');
    fireEvent.press(screen.getByLabelText('Đà Nẵng'));
    expect(onChange).toHaveBeenCalledWith('dn');
    expect(screen.queryByLabelText('Tìm kiếm...')).toBeNull();
  });

  test('chọn ngày: bấm Chọn mới đổi, bấm Hủy thì thôi', () => {
    const onChange = jest.fn();
    render(<DatePicker testID="x" value={new Date(2026, 11, 25)} onChange={onChange} />);
    expect(screen.getByText('25/12/2026')).toBeOnTheScreen();

    fireEvent.press(screen.getByTestId('x'));
    fireEvent.press(screen.getByText('10'));
    fireEvent.press(screen.getByLabelText('Hủy'));
    expect(onChange).not.toHaveBeenCalled();

    fireEvent.press(screen.getByTestId('x'));
    fireEvent.press(screen.getByText('10'));
    fireEvent.press(screen.getByLabelText('Chọn'));
    expect(onChange).toHaveBeenCalledWith(new Date(2026, 11, 10));
  });

  test('bấm tab thì báo đúng mục', () => {
    const onChange = jest.fn();
    render(<Tabs testID="x" tabs={TABS} activeKey="a" onChange={onChange} />);
    expect(screen.getByLabelText('Mới')).toBeSelected();
    fireEvent.press(screen.getByLabelText('Cũ'));
    expect(onChange).toHaveBeenCalledWith('b');
  });
});

describe('danh sách', () => {
  test('trống thì có câu báo, đang tải thêm thì có vòng quay', () => {
    render(<List data={[]} renderItem={() => null} emptyText="Chưa có đơn" isLoadingMore />);
    expect(screen.getByText('Chưa có đơn')).toBeOnTheScreen();
    expect(screen.getByLabelText('Đang tải thêm')).toBeOnTheScreen();
  });

  test('băng chuyền tự chạy vòng, đang kéo thì dừng', () => {
    jest.useFakeTimers();
    render(
      <Carousel
        testID="x"
        data={['a', 'b']}
        keyExtractor={item => item}
        renderItem={item => <Text>{item}</Text>}
        autoPlaySeconds={3}
      />,
    );
    const carousel = screen.getByTestId('x');
    const list = () => screen.getByText('a').parent!;
    fireEvent(carousel, 'layout', { nativeEvent: { layout: { width: 300 } } });
    expect(screen.getByLabelText('Trang 1 trên 2')).toBeOnTheScreen();

    act(() => jest.advanceTimersByTime(3000));
    expect(screen.getByLabelText('Trang 2 trên 2')).toBeOnTheScreen();

    fireEvent(list(), 'scrollBeginDrag');
    act(() => jest.advanceTimersByTime(9000));
    expect(screen.getByLabelText('Trang 2 trên 2')).toBeOnTheScreen();

    fireEvent(list(), 'scrollEndDrag', { nativeEvent: { contentOffset: { x: 0 } } });
    fireEvent(list(), 'momentumScrollEnd', { nativeEvent: { contentOffset: { x: 0 } } });
    expect(screen.getByLabelText('Trang 1 trên 2')).toBeOnTheScreen();
    jest.useRealTimers();
  });

  test('dòng vuốt được: trình đọc màn hình chọn thao tác không cần vuốt', () => {
    // Reanimated giả không có luồng giao diện nên gesture-handler nhắc một câu, máy thật không có
    jest.spyOn(console, 'error').mockImplementation(() => undefined);
    const onPress = jest.fn();
    render(
      <SwipeableRow
        testID="row"
        actions={[{ key: 'delete', label: 'Xóa', icon: 'trash', tone: 'error', onPress }]}
      >
        <Text>Đơn 1</Text>
      </SwipeableRow>,
    );
    fireEvent(screen.getByTestId('row-content'), 'accessibilityAction', {
      nativeEvent: { actionName: 'delete' },
    });
    expect(onPress).toHaveBeenCalledTimes(1);
  });
});
