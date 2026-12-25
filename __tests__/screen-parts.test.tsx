import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { act, fireEvent, render, renderHook, screen } from '@testing-library/react-native';
import { useForm, type Control } from 'react-hook-form';
import { DeviceEventEmitter, KeyboardAvoidingView, StatusBar, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ErrorBoundary } from '@/app/ErrorBoundary';
import { FormDatePicker } from '@/components/form/FormDatePicker';
import { FormInput } from '@/components/form/FormInput';
import { FormSelect } from '@/components/form/FormSelect';
import { AppHeader, HeaderButton } from '@/components/layout/AppHeader';
import { Screen } from '@/components/layout/Screen';
import { TopTabs } from '@/components/layout/TopTabs';
import { Button, Text } from '@/components/ui';
import { useCollapsibleHeader } from '@/shared/hooks/useCollapsibleHeader';
import { useScrollFab } from '@/shared/hooks/useScrollFab';

interface FormValues {
  name: string;
  city: string;
  birthday: Date | null;
}

describe('form', () => {
  test('gõ một ô thì cả form không render lại', () => {
    const formRender = jest.fn();
    const Form = () => {
      formRender();
      const { control } = useForm<FormValues>({ defaultValues: { name: '' } });
      return <FormInput control={control} name="name" testID="name" />;
    };
    render(<Form />);
    // react-hook-form tự render thêm một lần lúc khởi động, chỉ đếm từ lúc bắt đầu gõ
    formRender.mockClear();
    'Nguyễn'.split('').forEach((_letter, index) => {
      fireEvent.changeText(screen.getByTestId('name'), 'Nguyễn'.slice(0, index + 1));
    });
    expect(screen.getByTestId('name').props.value).toBe('Nguyễn');
    expect(formRender).not.toHaveBeenCalled();
  });

  // Ba loại ô nằm chung một form
  const Fields = ({ control }: { control: Control<FormValues> }) => (
    <>
      <FormInput control={control} name="name" rules={{ required: 'Thiếu tên' }} testID="name" />
      <FormSelect
        control={control}
        name="city"
        label="Tỉnh"
        rules={{ required: 'Thiếu tỉnh' }}
        options={[{ label: 'Hà Nội', value: 'hn' }]}
        testID="city"
      />
      <FormDatePicker
        control={control}
        name="birthday"
        label="Ngày sinh"
        rules={{ required: 'Thiếu ngày' }}
        testID="birthday"
      />
    </>
  );

  test('tự hiện lỗi từng ô, điền đủ thì gửi đúng dữ liệu', async () => {
    const onSubmit = jest.fn();
    const Form = () => {
      const { control, handleSubmit } = useForm<FormValues>({
        defaultValues: { name: '', city: '', birthday: null },
      });
      return (
        <>
          <Fields control={control} />
          <Button title="Gửi" onPress={handleSubmit(values => onSubmit(values))} />
        </>
      );
    };
    render(<Form />);
    await act(async () => fireEvent.press(screen.getByLabelText('Gửi')));
    ['Thiếu tên', 'Thiếu tỉnh', 'Thiếu ngày'].forEach(message =>
      expect(screen.getByText(message)).toBeOnTheScreen(),
    );

    fireEvent.changeText(screen.getByTestId('name'), 'An');
    fireEvent.press(screen.getByTestId('city'));
    fireEvent.press(screen.getByLabelText('Hà Nội'));
    fireEvent.press(screen.getByTestId('birthday'));
    fireEvent.press(screen.getByLabelText('Chọn'));
    await act(async () => fireEvent.press(screen.getByLabelText('Gửi')));
    expect(onSubmit).toHaveBeenCalledWith({
      name: 'An',
      city: 'hn',
      birthday: expect.any(Date),
    });
  });
});

describe('khung màn hình', () => {
  const Stack = createNativeStackNavigator();

  // Đặt một màn vào bộ điều hướng thật
  const renderScreen = (component: () => React.JSX.Element) =>
    render(
      <NavigationContainer>
        <Stack.Navigator screenOptions={{ headerShown: false }}>
          <Stack.Screen name="Test" component={component} />
        </Stack.Navigator>
      </NavigationContainer>,
    );

  test('không có header thì tự chừa tai thỏ và chữ thanh trạng thái màu tối', () => {
    renderScreen(() => (
      <Screen scroll>
        <Text>Nội dung</Text>
      </Screen>
    ));
    expect(screen.getByText('Nội dung')).toBeOnTheScreen();
    expect(screen.UNSAFE_getByType(SafeAreaView).props.edges).toEqual([
      'left',
      'right',
      'top',
      'bottom',
    ]);
    expect(screen.UNSAFE_getByType(StatusBar).props.barStyle).toBe('dark-content');
  });

  test('có header thì header tự chừa chỗ, nút bên phải bấm được', () => {
    const onPress = jest.fn();
    renderScreen(() => (
      <Screen
        header={
          <AppHeader
            title="Đơn hàng"
            subtitle="Tháng 12"
            right={<HeaderButton icon="bell" label="Thông báo" count={2} onPress={onPress} />}
          />
        }
      >
        <Text>Nội dung</Text>
      </Screen>
    ));
    expect(screen.UNSAFE_getByType(SafeAreaView).props.edges).not.toContain('top');
    expect(screen.UNSAFE_getByType(StatusBar).props.barStyle).toBe('light-content');
    expect(screen.queryByLabelText('Quay lại')).toBeNull();
    fireEvent.press(screen.getByLabelText('Thông báo'));
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  test('bàn phím hiện lên thì khung thu lại vừa đủ, tính cả phần header', async () => {
    renderScreen(() => (
      <Screen header={<AppHeader title="Đơn hàng" />}>
        <Text>Nội dung</Text>
      </Screen>
    ));
    const frame = screen.UNSAFE_getByType(KeyboardAvoidingView);

    // Header phải nằm trong khung, nếu không sẽ hụt đúng bằng chiều cao header
    expect(frame.findAllByType(AppHeader)).toHaveLength(1);

    // Màn cao 844, bàn phím chiếm 300 ở đáy
    await act(async () => {
      frame
        .findAll(node => typeof node.type === 'string')[0]
        .props.onLayout({
          persist: () => undefined,
          nativeEvent: { layout: { x: 0, y: 0, width: 390, height: 844 } },
        });
      DeviceEventEmitter.emit('keyboardWillShow', {
        duration: 0,
        easing: 'keyboard',
        endCoordinates: { screenX: 0, screenY: 544, width: 390, height: 300 },
      });
    });
    const root = frame.findAll(node => typeof node.type === 'string')[0];
    expect(StyleSheet.flatten(root.props.style).paddingBottom).toBe(300);
  });

  test('tab ngang chuyển trang khi bấm', () => {
    renderScreen(() => (
      <TopTabs
        tabs={[
          { key: 'new', label: 'Mới', component: () => <Text>Trang mới</Text> },
          { key: 'old', label: 'Cũ', component: () => <Text>Trang cũ</Text> },
        ]}
      />
    ));
    expect(screen.getByText('Trang mới')).toBeOnTheScreen();
    fireEvent.press(screen.getByLabelText('Cũ'));
    expect(screen.getByText('Trang cũ')).toBeOnTheScreen();
    expect(screen.getByLabelText('Cũ')).toBeSelected();
  });
});

test('giao diện bị lỗi thì hiện màn báo lỗi, bấm Thử lại thì chạy tiếp', () => {
  jest.spyOn(console, 'error').mockImplementation(() => undefined);
  let isBroken = true;
  const Page = () => {
    if (isBroken) {
      throw new Error('hỏng');
    }
    return <Text>Chạy tốt</Text>;
  };
  render(
    <ErrorBoundary>
      <Page />
    </ErrorBoundary>,
  );
  expect(screen.getByText('Có lỗi xảy ra')).toBeOnTheScreen();

  isBroken = false;
  fireEvent.press(screen.getByTestId('retry'));
  expect(screen.getByText('Chạy tốt')).toBeOnTheScreen();
});

test('hook cuộn chỉ đổi transform và opacity, không đổi chiều cao', () => {
  const fab = renderHook(useScrollFab).result.current;
  expect(Object.keys(fab.fabStyle)).toEqual(['transform']);

  const header = renderHook(() =>
    useCollapsibleHeader({ expandedHeight: 200, collapsedHeight: 60 }),
  ).result.current;
  expect(Object.keys(header.headerStyle)).toEqual(['transform']);
  expect(Object.keys(header.expandedStyle)).toEqual(['opacity']);
  expect(Object.keys(header.collapsedStyle)).toEqual(['opacity']);
});
