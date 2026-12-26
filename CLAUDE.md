# Quy tắc dự án

> **AI bắt buộc đọc hết file này trước khi đọc hay sửa bất kỳ dòng code nào, và tuân thủ chặt chẽ từng mục.**
> Yêu cầu nào trái với quy tắc ở đây thì hỏi lại người dùng trước, không tự ý làm khác.
> Trước khi báo xong phải chạy `yarn verify` và qua hết.

App React Native 0.83 (CLI, không dùng Expo), React 19, TypeScript strict, New Architecture, Hermes. Dùng **yarn**.

## 1. Cấu trúc thư mục

```text
src/
├── app/          # Khởi động app: App, AppContent, ErrorBoundary, ErrorScreen, useAppInit
├── navigation/   # RootNavigator, types.ts, navigators/, components/ (menu trái, thanh tab)
├── features/     # Mỗi nghiệp vụ một thư mục
│   ├── auth/     # api/  components/  hooks/  screens/  types.ts  index.ts
│   └── home/     # screens/  index.ts
├── components/
│   ├── ui/       # Component giao diện cơ bản
│   ├── form/     # Ô nhập gắn với react-hook-form
│   └── layout/   # Khung màn hình, header, tab ngang
├── shared/       # Phần toàn cục, không biết gì về nghiệp vụ
│   ├── api/      # Gọi API, lỗi, cache
│   ├── config/   # Biến môi trường
│   ├── hooks/    # Hook dùng chung
│   ├── store/    # Token, phiên đăng nhập, cài đặt
│   ├── theme/    # Màu, cỡ chữ, responsive
│   ├── types/    # Kiểu dữ liệu nhiều nơi dùng
│   ├── ui-feedback/  # Toast
│   └── utils/    # Hàm thuần: ngày, log, tìm kiếm
└── assets/
```

**Chiều import, chỉ đi từ trái sang phải:** `app → navigation → features → components → shared`

- Feature này cần feature kia thì chỉ import từ `index.ts`, ví dụ `@/features/auth`.
- Trong cùng một feature thì dùng đường dẫn tương đối (`../hooks/useLogin`), ra ngoài thì dùng `@/`.
- `index.ts` chỉ có ở gốc mỗi feature và ở `components/ui`.
- Chỉ tạo thư mục con khi có file thật. Không tạo sẵn thư mục rỗng.

**Đặt tên file:** component là `PascalCase.tsx`, hook là `useTenHook.ts`, còn lại là `chu-thuong.ts`. Ba hook trong `shared/theme` đi chung với file cùng nhóm nên đặt kiểu `use-theme.ts`.

### Mỗi việc toàn cục chỉ có một nơi

| Việc                                 | Nơi duy nhất                                 |
| ------------------------------------ | -------------------------------------------- |
| Địa chỉ API theo môi trường          | `.env*`, đọc qua `shared/config/env.ts`      |
| Gọi API, gắn token, tự làm mới token | `api` trong `shared/api/http-client.ts`      |
| Phân loại lỗi                        | `HttpError` trong `shared/api/http-error.ts` |
| Câu báo lỗi cho người dùng           | `shared/api/get-error-message.ts`            |
| Cache, thử lại, toast tự động        | `shared/api/query-client.ts`                 |
| Token (Keychain, Keystore)           | `shared/store/token-store.ts`                |
| Người đang đăng nhập                 | `shared/store/session-store.ts`              |
| Cài đặt sáng, tối                    | `shared/store/settings-store.ts`             |
| Đăng nhập, đăng xuất, mở lại phiên   | `features/auth/api/session.ts`               |
| Màu                                  | `shared/theme/theme.ts`                      |
| Cỡ chữ, bo góc                       | `shared/theme/tokens.ts`, `theme.ts`         |
| Responsive                           | `shared/theme/use-responsive.ts`             |
| Toast                                | `toast` trong `shared/ui-feedback/toast.ts`  |
| Log                                  | `logger` trong `shared/utils/logger.ts`      |
| Tên màn hình và tham số              | `navigation/types.ts`                        |

Dữ liệu từ server nằm trong TanStack Query, **không** chép sang Zustand. Zustand chỉ giữ thứ thuộc về máy: phiên và cài đặt.

## 2. Tách component theo trách nhiệm, không đếm dòng

**Nên tách khi:**

- Mô tả component phải dùng chữ "và": vừa tải dữ liệu, vừa kiểm tra form, vừa vẽ danh sách.
- Có khoảng 4 đến 5 `useState`, hoặc nhiều `useEffect` không liên quan nhau.
- JSX lồng quá sâu, nhiều điều kiện `? :` chồng nhau.
- Gõ một ô nhập mà cả màn hình render lại.
- Khó viết test hoặc khó đặt tên.

**Không nên tách khi:**

- Phần tách ra chỉ dùng một chỗ mà phải truyền cả chục prop.
- Người đọc phải nhảy qua 5 file mới hiểu một luồng.

Một file 250 dòng mạch lạc vẫn tốt hơn 8 file vụn.

**Màn hình chỉ lắp ghép.** Mỗi phần giao diện rõ ràng là một component trong `components/` của feature, phần xử lý nằm trong hook. Mẫu để làm theo:

| File                       | Trách nhiệm                            |
| -------------------------- | -------------------------------------- |
| `screens/LoginScreen.tsx`  | Lắp logo, tiêu đề và form lại với nhau |
| `components/LoginForm.tsx` | Vẽ các ô nhập và nút                   |
| `hooks/useLoginForm.ts`    | Giữ giá trị, kiểm tra, gửi đi          |
| `hooks/useLogin.ts`        | Nối React Query với API                |
| `api/session.ts`           | Các bước đăng nhập: gọi API, lưu token |
| `api/auth-api.ts`          | Địa chỉ API và đổi dữ liệu của backend |

## 3. Luôn dùng component và hook có sẵn

**Trước khi viết component hay hook mới phải tìm trong các bảng dưới đây.** Có rồi thì dùng, thiếu một chút thì thêm prop, không tạo bản thứ hai. Tạo mới thì phải ghi vào bảng, `yarn structure` sẽ báo lỗi nếu quên.

### Responsive và style (dùng ở mọi giao diện)

Mọi kích thước **bắt buộc** đi qua `useResponsive`. Trong style thì `createStyles` đã đưa sẵn nó vào tham số `rs`:

```tsx
const useStyles = createStyles((theme, rs) => ({
  card: {
    padding: rs.space(16), // padding, margin, gap
    height: rs.controlHeight('md'), // nút, ô nhập
    borderRadius: theme.radius.md,
    backgroundColor: theme.colors.surface,
  },
  photo: { width: rs.size(80), height: rs.size(80) }, // ảnh, icon, khối
}));
```

| Cần gì                                | Dùng                                              |
| ------------------------------------- | ------------------------------------------------- |
| Khoảng cách                           | `rs.space(16)`, chỉ nhận các số trong thang chuẩn |
| Kích thước khối, ảnh                  | `rs.size(80)`                                     |
| Chiều cao nút, ô nhập                 | `rs.controlHeight('sm' \| 'md' \| 'lg')`          |
| Cỡ chữ                                | `<Text variant="body">`, không tự đặt `fontSize`  |
| Khác nhau giữa điện thoại và tablet   | `rs.select({ phone: 2, tablet: 4 })`              |
| Form, nội dung đọc không quá rộng     | `rs.contentWidth`                                 |
| Biết là tablet hay đang xoay ngang    | `rs.isTablet`, `rs.isLandscape`                   |
| Cần kích thước trong JSX, ngoài style | `const rs = useResponsive()`                      |
| Cần màu trong JSX, ngoài style        | `const theme = useTheme()`                        |

### Component giao diện: `@/components/ui`

| Component       | Dùng khi                                                                   |
| --------------- | -------------------------------------------------------------------------- |
| `Text`          | Mọi chữ trên màn hình. Chọn `variant` và `tone`                            |
| `Button`        | Nút có chữ. Có `variant`, `size`, `loading`, icon hai bên                  |
| `Touchable`     | Vùng bấm tự vẽ. Là nền của mọi thứ bấm được, bắt buộc có tên cho trình đọc |
| `Icon`          | Mọi icon, bộ Feather và MaterialCommunityIcons                             |
| `Input`         | Ô nhập chữ, có nhãn, lỗi, ẩn hiện mật khẩu                                 |
| `SearchBar`     | Ô tìm kiếm có nút xóa nhanh                                                |
| `Select`        | Chọn một mục trong danh sách, có tìm không dấu                             |
| `DatePicker`    | Chọn ngày                                                                  |
| `PickerField`   | Ô bấm để mở bảng chọn. Dùng khi tự làm loại ô chọn mới                     |
| `Switch`        | Công tắc bật tắt có nhãn                                                   |
| `Chip`          | Nút lọc nhỏ, chọn hoặc bỏ chọn                                             |
| `Tabs`          | Hàng tab nhỏ trong một màn, kiểu `segment` hoặc `underline`                |
| `Card`          | Khối nền nổi, bấm được nếu truyền `onPress`                                |
| `List`          | Mọi danh sách dài hoặc không biết trước độ dài                             |
| `SwipeableRow`  | Dòng vuốt sang để hiện thao tác                                            |
| `Carousel`      | Ảnh hoặc thẻ trượt ngang, tự chạy                                          |
| `Modal`         | Hộp thoại giữa màn hoặc bảng trượt từ dưới lên                             |
| `ModalActions`  | Cặp nút Hủy và Đồng ý trong `Modal`                                        |
| `Fab`           | Nút tròn nổi                                                               |
| `Avatar`        | Ảnh đại diện, không có ảnh thì hiện chữ viết tắt                           |
| `Badge`         | Nhãn trạng thái. Kèm `CountBadge` để gắn số lên icon                       |
| `SectionHeader` | Tiêu đề một mục, có thể kèm "Xem tất cả"                                   |
| `Divider`       | Đường kẻ, có thể kèm chữ ở giữa                                            |
| `Spacer`        | Khoảng trống. Ưu tiên `gap`, chỉ dùng khi `gap` không làm được             |
| `Loading`       | Vòng quay chờ                                                              |
| `Logo`          | Logo app                                                                   |

### Form và khung màn hình

| Component        | Import từ                          | Dùng khi                                                         |
| ---------------- | ---------------------------------- | ---------------------------------------------------------------- |
| `FormInput`      | `@/components/form/FormInput`      | Ô nhập trong form                                                |
| `FormSelect`     | `@/components/form/FormSelect`     | Ô chọn trong form                                                |
| `FormDatePicker` | `@/components/form/FormDatePicker` | Ô ngày trong form                                                |
| `Screen`         | `@/components/layout/Screen`       | **Mọi màn hình.** Lo tai thỏ, bàn phím, thanh trạng thái         |
| `AppHeader`      | `@/components/layout/AppHeader`    | Header, truyền vào `Screen`. Kèm `HeaderButton` cho nút bên phải |
| `TopTabs`        | `@/components/layout/TopTabs`      | Tab ngang vuốt được, mỗi tab là một trang                        |

### Hook

| Hook                                       | Dùng khi                                 |
| ------------------------------------------ | ---------------------------------------- |
| `useResponsive` (`shared/theme`)           | Kích thước theo màn hình                 |
| `useTheme` (`shared/theme`)                | Màu, bo góc, bóng theo chế độ sáng tối   |
| `useScrollFab` (`shared/hooks`)            | Nút nổi tự ẩn khi cuộn xuống             |
| `useCollapsibleHeader` (`shared/hooks`)    | Header lớn thu gọn khi cuộn              |
| `useLogout` (`@/features/auth`)            | Đăng xuất. Không tự xóa token ở chỗ khác |
| `useQuery`, `useMutation` (TanStack Query) | Tải và gửi dữ liệu. Toast lỗi đã tự động |
| `useForm` (react-hook-form)                | Mọi form                                 |

Lỗi khi gọi API đã tự hiện toast, **không** viết `onError` để hiện lại. Muốn thêm hành vi thì dùng `meta`:

```ts
useMutation({
  mutationFn: orderApi.create,
  meta: { successMessage: 'Đã tạo đơn', invalidates: [['orders']] }, // tự báo và tải lại danh sách
});
useQuery({ queryKey: ['x'], queryFn, meta: { silent: true } }); // màn tự hiện lỗi, không cần toast
```

## 4. Comment tiếng Việt như người thật

- Mỗi hàm, component, hook phải có comment ngay phía trên: nó làm gì, dùng khi nào.
- Trong hàm, trước mỗi bước xử lý có một câu ngắn nói bước đó làm gì hoặc **vì sao** phải làm vậy.
- Viết như đang giải thích cho đồng nghiệp mới, câu ngắn, từ dễ hiểu. Không dịch lại tên biến.

```ts
// ✅ Tốt: đọc là hiểu vì sao
// Bấm lại đúng tab đang mở thì không làm gì, tránh tải lại màn hình
if (isFocused) {
  return;
}

// ❌ Thừa: nhìn code đã biết
// Nếu isFocused thì return
```

JSX và style chỉ comment ở chỗ khó hiểu. Sửa code thì sửa luôn comment.

## 5. Hiệu năng: mượt từ 60 fps

Mỗi khung hình chỉ có 16 ms, nên:

- Danh sách dài luôn dùng `List`, không dùng `ScrollView` kèm `.map()`.
- Animation chạy bằng Reanimated, chỉ đổi `transform` và `opacity`. Không đổi `width`, `height`, `top`, `margin` theo từng khung hình.
- Style luôn tạo bằng `createStyles`, đã có sẵn bộ nhớ đệm.
- Form dùng các ô `Form*`, nhờ vậy gõ một ô không render lại cả form. Không đọc `watch()` ở component cha.
- Lấy dữ liệu từ store bằng selector: `useSessionStore(state => state.user)`, không lấy cả store.
- State đặt ở component thấp nhất cần nó.
- **Không** thêm `useMemo`, `useCallback`, `memo` khi chưa đo thấy chậm.
- Đo trên máy thật, bản release. Chưa đo thì không được viết là "đạt 60 fps".

## 6. Cách làm những việc hay gặp

### Lắp API đăng nhập thật

1. Sửa `API_URL` trong `.env`, rồi build lại app.
2. Mở `src/features/auth/api/auth-api.ts`, sửa đường dẫn trong `ENDPOINTS`.
3. Trong chính file đó, sửa các kiểu `...Response` và hai hàm `toTokens`, `toUser` cho khớp dữ liệu backend trả về.

Không phải sửa gì khác. Đăng nhập được thì app tự lưu token và vào Home.

### Thêm một màn hình

1. Tạo `src/features/<tên>/screens/<Tên>Screen.tsx`, bọc ngoài bằng `Screen`.
2. Export màn đó trong `src/features/<tên>/index.ts`.
3. Khai báo tên và tham số trong `src/navigation/types.ts`.
4. Thêm vào navigator: `TabNavigator` nếu là một tab, `MainNavigator` nếu mở đè lên thanh tab, `AuthNavigator` nếu chưa đăng nhập cũng vào được.

### Thêm một API

```ts
// src/features/orders/api/order-api.ts
export const orderApi = {
  // Lấy các đơn hàng của người đang đăng nhập
  getList: () => api.get<Order[]>('/orders'),
};

// src/features/orders/hooks/useOrders.ts
// Danh sách đơn hàng, có sẵn cache và tự tải lại khi có mạng
export const useOrders = () => useQuery({ queryKey: ['orders'], queryFn: orderApi.getList });
```

Component chỉ gọi hook, không gọi thẳng `orderApi`.

### Thêm component dùng chung

1. Chỉ đưa vào `components/ui` khi từ hai feature trở lên cần tới, và không chứa nghiệp vụ.
2. Có `testID`; thứ bấm được phải có `accessibilityLabel`.
3. Export trong `components/ui/index.ts`, ghi vào bảng ở mục 3, thêm một dòng vào `EVERY_COMPONENT` trong `__tests__/ui.test.tsx`.

### Thêm thư viện

Hỏi người dùng trước. Chỉ thêm khi tự viết tốn công hơn hẳn, và thư viện hỗ trợ New Architecture.

## 7. Điều cấm

ESLint và `yarn structure` tự bắt phần lớn các lỗi này:

- Viết px hay mã màu trực tiếp trong style.
- Dùng `any`, `@ts-ignore`, `console.log`.
- Import ngược tầng, import vòng tròn, import vào ruột của feature khác.
- Gọi thẳng `axios`, `react-native-mmkv`, `react-native-keychain`, `react-native-toast-message`; dùng `Text`, `TextInput`, `Pressable`, `Modal`, `useWindowDimensions` của React Native ở ngoài `components/ui` và `shared`.
- Để lại file, ảnh, thư viện, biến không ai dùng, hoặc code bị comment lại.
- Tắt rule bằng `eslint-disable` mà không ghi lý do.
- Bỏ qua hoặc xóa test để cho xanh.
- Đưa mật khẩu, khóa ký, token vào git. File `.env*` chỉ chứa địa chỉ công khai.
- Log mật khẩu hoặc token.
- Sửa `package-lock.json` hay dùng `npm install`. Dự án dùng yarn.

## 8. Kiểm tra trước khi báo xong

```bash
yarn verify
```

Lệnh này chạy lần lượt `typecheck`, `lint`, `format:check`, `structure` và `test --coverage`. Sai định dạng thì chạy `yarn format`.

- Sửa lỗi thì viết test tái hiện lỗi đó trước.
- Sửa luồng đăng nhập thì `__tests__/app-flow.test.tsx` và `__tests__/session.test.ts` phải qua.
- Sửa phần native thì phải build thử trên máy thật hoặc máy ảo. Chưa build thì nói rõ là chưa build.

## 9. Cách viết plan và checklist

- Plan mới nhất luôn đặt **trên đầu** file, plan cũ giữ lại ở dưới để đối chiếu.
- Mỗi việc là một dòng trong bảng, bắt buộc có cột **Cách sửa** và cột **Tiến độ**:

| #   | Lỗi hoặc việc cần làm     | Cách sửa                       | Tiến độ |
| --- | ------------------------- | ------------------------------ | ------- |
| 1   | Sai mật khẩu bị lặp gọi   | Login đánh dấu `skipAuth`      | ✅      |
| 2   | Chưa có màn Quên mật khẩu | Thêm màn trong `features/auth` | ⏳      |

- Tiến độ: ✅ xong, 🟡 xong một phần, ⏳ chờ làm, 🙋 chờ người dùng, 📱 đã sửa nhưng cần nhìn lại trên máy thật.
- Làm xong việc nào thì cập nhật dòng đó ngay. Chỉ ghi ✅ khi đã kiểm tra thật.
- Báo cáo cuối dùng lại đúng bảng này. Danh sách lỗi của base nằm trong `BASE_REVIEW_CHECKLIST.md`.
