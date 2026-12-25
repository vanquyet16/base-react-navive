# Checklist review base React Native

> Review tại commit `cde2148`, đã đọc toàn bộ `src/`, test, config, native Android/iOS, tài liệu và CI.
> Lượt này chỉ review, **chưa sửa dòng source nào**. Sửa xong mục nào thì đổi `[ ]` thành `[x]`.

## 1. Kết luận

**Chưa đạt chuẩn senior.** Khung dự án đúng hướng: chia theo feature, `shared` tách riêng, có TanStack Query, Zustand và theme có type. Nhưng 4 phần dưới đây phải sửa trước khi dùng làm base cho dự án khác.

| Phần                    | Đánh giá    | Lý do chính                                                                     |
| ----------------------- | ----------- | ------------------------------------------------------------------------------- |
| Đăng nhập, phiên, token | ❌ Chưa đạt | Sai mật khẩu gây vòng lặp gọi API, đăng xuất không xóa token                    |
| Thông báo lỗi           | ❌ Chưa đạt | Toast không hiện, mọi lỗi HTTP ra cùng một câu                                  |
| Hook responsive         | ❌ Chưa đạt | Nhận điện thoại xoay ngang là tablet, 3 cơ chế scale chạy song song             |
| Component dùng chung    | ⚠️ Một phần | Có bug hiển thị, trùng lặp, lẫn nghiệp vụ dự án cũ                              |
| Cấu trúc thư mục        | ⚠️ Gần đạt  | Chia tầng tốt, còn 2 import sai tầng, 1 vòng import, 27 file không dùng         |
| Cấu hình, CI, test      | ❌ Chưa đạt | Không có môi trường staging, CI không chạy lint/test/tsc, chưa có test cho auth |
| TypeScript, ESLint      | ✅ Đạt      | `tsc` và `eslint` không có lỗi, nhưng còn 83 chỗ `any`                          |

**Cách đọc:** 🧪 là lỗi đã tái hiện bằng test, 👀 là kết luận từ đọc code. Mức ưu tiên: P0 sửa ngay, P1 sửa trước khi làm tính năng mới, P2 dọn dẹp để dễ mở rộng.

---

## 2. P0: lỗi phải sửa ngay

### Đăng nhập và phiên

- [ ] **P0-1. Sai mật khẩu gây vòng lặp gọi API logout** 🧪
  - Ở đâu: `src/shared/services/http/axios-interceptors.ts:134`, `src/features/auth/services/auth.service.ts:114` và `:163`
  - Lỗi: server trả 401 cho login thì interceptor lại đi refresh token. Refresh lỗi thì gọi logout, logout cũng nhận 401, rồi lặp lại. Test dừng ở 61 request do tôi chặn. Người dùng nhận câu "No refresh token available" thay cho "Sai mật khẩu".
  - Điều kiện: server trả 401 khi sai mật khẩu và khi gọi logout không có token. Nếu server trả 400 cho login thì không bị.
  - Sửa: bỏ qua refresh khi request có `skipAuth`; logout dùng `skipRefresh: true`; refresh lỗi thì chỉ dọn dữ liệu trong máy, không gọi API. Xem code ở mục 2.1.
- [ ] **P0-2. Đăng xuất từ menu không xóa token** 🧪
  - Ở đâu: `src/components/navigation/CustomDrawer.tsx:44`
  - Lỗi: chỉ gọi `clearSession()`. Token và cache của người cũ còn nguyên, mở lại app sẽ tự đăng nhập lại.
  - Sửa: dùng `useLogout()` đã có sẵn, sau khi sửa P0-3.
- [ ] **P0-3. Hàm service bị mất `this`** 🧪
  - Ở đâu: `src/features/auth/hooks/queries/useAuth.ts:42`, `:154`, `:188`, `:207`
  - Lỗi: truyền thẳng `authService.logout`. API logout không bao giờ được gọi mà không báo gì; lấy user, cập nhật hồ sơ và refresh token thì văng `TypeError`.
  - Sửa: `mutationFn: () => authService.logout()`, làm tương tự cho 3 chỗ còn lại.
- [ ] **P0-4. Refresh token hỏng nhưng app không về màn Login** 🧪
  - Ở đâu: `auth.service.ts:163`
  - Lỗi: token đã xóa nhưng `isAuthenticated` vẫn là `true`. Người dùng kẹt trong app và mọi request đều lỗi.
  - Sửa: xóa token, `clearSession()` và `queryClient.clear()` cùng lúc.
- [ ] **P0-5. Mở app lúc mất mạng là bị đăng xuất** 🧪
  - Ở đâu: `src/app/hooks/use-app-init.ts:61-65`, `axios-interceptors.ts:170-176`
  - Lỗi: mọi lỗi, kể cả mất mạng hoặc server 5xx, đều dẫn tới xóa token.
  - Sửa: chỉ xóa khi server trả lời token không hợp lệ (`isAuthError`). Tốt hơn nữa là vào app bằng phiên đã lưu rồi kiểm tra lại ở nền, để splash không phải chờ API.
- [ ] **P0-6. Token lưu không mã hóa** 👀
  - Ở đâu: `src/shared/store/token-store.ts:17-21`
  - Sửa: lưu token trong Keychain/Keystore, hoặc mã hóa MMKV bằng khóa ngẫu nhiên cất trong Keychain. Không viết cứng khóa trong code.
- [ ] **P0-7. Log in cả token** 👀
  - Ở đâu: `axios-interceptors.ts:88-114`
  - Lỗi: bản DEV log header `Authorization`, mật khẩu trong body và response chứa token.
  - Sửa: che `Authorization`, `password`, `accessToken`, `refreshToken` trước khi log.

### Thông báo lỗi

- [ ] **P0-8. Toast không bao giờ hiện** 👀
  - Ở đâu: gọi ở `useBaseForm.ts:16`, `useBaseMutation.ts:2`, `errorHandler.ts:6`, nhưng không nơi nào render `<Toast />`
  - Sửa: thêm `<Toast />` một lần ở `src/app/app-root.tsx`, đặt sau navigator. Xóa `CustomToast.ts` (hệ toast thứ hai, không ai dùng).
- [ ] **P0-9. Mọi lỗi HTTP ra cùng câu "Lỗi kết nối không xác định"** 🧪
  - Ở đâu: `src/shared/utils/errorHandler.ts:78-113`, `src/shared/hooks/useBaseQuery.ts:30-32`, `useAuth.ts:50`
  - Lỗi: interceptor trả `AppHttpError` có `statusCode`, còn các chỗ này lại đọc `error.response.status`. Test với 401, 403, 404, 500 đều ra cùng một câu, và 401/403/404 vẫn bị gọi lại.
  - Sửa: đọc `error.statusCode`; bỏ phần retry riêng trong `useBaseQuery` vì `query-client.ts` đã xử lý đúng.
- [ ] **P0-10. Request ghi dữ liệu tự gửi lại một lần** 👀
  - Ở đâu: `src/shared/constants/query-defaults.ts:41`
  - Lỗi: `MUTATION: 1` có thể tạo hai đơn hoặc hai giao dịch khi mạng chập chờn.
  - Sửa: đặt `0`. Chỉ bật retry cho API chống trùng được.

### Phát hành

- [ ] **P0-11. Bản release Android ký bằng khóa debug** 👀
  - Ở đâu: `android/app/build.gradle:60`, `:85`, `:103`
  - Sửa: tạo keystore riêng, đọc mật khẩu từ biến môi trường hoặc CI, bật R8 rồi test lại bản release, tăng `versionCode` theo build.
- [ ] **P0-12. iOS còn thông tin mẫu** 👀
  - Ở đâu: `ios/BaseReactNative083.xcodeproj/project.pbxproj:284`, `:311`; `ios/BaseReactNative083/Info.plist:36`
  - Lỗi: bundle id vẫn là `org.reactjs.native.example.*`; mô tả quyền vị trí để rỗng, dễ bị App Store từ chối.
  - Sửa: đặt bundle id thật; xóa quyền vị trí nếu không dùng.

### 2.1. Code đề xuất cho P0-1, P0-4, P0-5

Tôi đã thử đoạn này trên bản sao và 5 test đều qua: sai mật khẩu chỉ gọi 1 request và ra đúng câu lỗi; refresh 401 thì về Login; refresh lúc mất mạng vẫn giữ phiên; 3 request song song chỉ refresh 1 lần; mở app lúc mất mạng vẫn giữ token.

```ts
// axios-interceptors.ts
const shouldRefresh =
    is401 &&
    !originalRequest._retry &&
    !originalRequest.skipAuth &&
    !originalRequest.skipRefresh;

if (shouldRefresh && refreshTokenFn) {
    originalRequest._retry = true; // đặt trước nhánh isRefreshing
    // ...
}

// trong catch (refreshError)
const httpError = createHttpError(refreshError);
if (onTokenRefreshFailed && !httpError.isNetworkError && !httpError.isServerError) {
    onTokenRefreshFailed();
}

// auth.service.ts
await this.authApiClient.post(API_ENDPOINTS.AUTH.LOGOUT, undefined, { skipRefresh: true });

private async handleRefreshFailed(): Promise<void> {
    tokenStore.clearTokens();
    useAppStore.getState().clearSession();
    queryClient.clear();
}

// use-app-init.ts, trong catch của getCurrentUser()
if (!createHttpError(error).isAuthError) throw error; // giữ token, hiện màn lỗi có nút Thử lại
await tokenStore.clearTokens();
```

Cần sửa kèm P1-5, nếu không nút "Thử lại" ở màn lỗi sẽ không hoạt động.

---

## 3. Hook responsive: chưa chuẩn

File chính: `src/shared/hooks/useResponsiveSize.ts`

### 3.1. Kết quả đo hook hiện tại 🧪

| Màn hình                             | `isTablet` | `font(16)` | `padding(16)` | `scale(50)` | Nhận xét                         |
| ------------------------------------ | ---------- | ---------- | ------------- | ----------- | -------------------------------- |
| iPhone 14 dọc, 390x844               | false      | 16         | 16            | 50          | Đúng                             |
| **iPhone 14 ngang, 844x390**         | **true**   | **20**     | **23**        | **108**     | Sai, đây là điện thoại           |
| **iPhone 15 Pro Max ngang, 932x430** | **true**   | **20**     | **23**        | **119**     | Sai                              |
| **Tablet 7 inch, 600x960**           | **false**  | 18         | 19            | 77          | Sai, phải là tablet              |
| **iPad mini dọc, 744x1133**          | **false**  | 18         | 19            | 95          | Sai, xoay ngang lại thành tablet |
| iPad Pro 12.9, 1024x1366             | true       | 20         | 23            | **131**     | `scale` không có giới hạn        |

App đang cho xoay ngang trên cả iOS và Android nên người dùng gặp được lỗi này.

### 3.2. Việc cần làm

- [ ] **R-1. Sai cách nhận tablet** 🧪 `useResponsiveSize.ts:133` dùng `width >= 768`. Sửa: `Math.min(width, height) >= 600`.
- [ ] **R-2. Dùng chiều rộng hiện tại để scale** 🧪 Xoay máy là chữ và nút phình ra. Sửa: scale theo cạnh ngắn.
- [ ] **R-3. `scale`, `verticalScale`, `borderWidth` không giới hạn** 🧪 Viền 1px thành 4px trên iPad Pro ngang; nút 50 thành 175. Sửa: không cho component dùng trực tiếp 3 hàm này, viền dùng thẳng `1` hoặc `StyleSheet.hairlineWidth`.
- [ ] **R-4. `select()` và `columns()` ưu tiên ngược nhau** 🧪 `:263` ưu tiên tablet, `:275` ưu tiên xoay ngang. iPad xoay ngang nhận số cột của tablet nhưng giao diện của landscape.
- [ ] **R-5. `containerWidth` nhảy cỡ** 🧪 iPad mini 744 ra 684px, iPad 768 lại còn 461px. Sửa: `Math.min(width * 0.92, 640)`.
- [ ] **R-6. Ba cơ chế scale chạy song song** 👀 Hook tính theo màn 390, thư viện `react-native-size-matters` theo màn 350 và chỉ tính lúc mở app, cộng thêm `src/shared/utils/sizeMatters.ts` (367 dòng). Có 26 file import thẳng thư viện, nhiều file trộn hai cách trong cùng một style. Sửa: chỉ giữ hook, chuyển dần từng file rồi gỡ thư viện.
- [ ] **R-7. Icon bị scale hai lần** 👀 `src/components/base/AppIcon.tsx:43` tự scale, nhưng nơi gọi đã truyền `moderateScale(...)`, ví dụ `AppHeader.tsx:142`, `CustomModal.tsx:98`, `FilterChip.tsx:78`. Sửa: `AppIcon` nhận số gốc, nơi gọi chỉ viết `size={24}`.
- [ ] **R-8. `utils/sizeMatters.ts` nhận nhầm iPhone là tablet** 👀 `:294-304` coi máy có `pixelRatio <= 2` là tablet, trúng iPhone SE, XR, 11. Kích thước màn cũng không cập nhật khi xoay. Sửa: chuyển `CustomFlashList`, `CustomSwiper`, `CustomTabs` sang hook rồi xóa file.
- [ ] **R-9. Kích thước tính một lần ở đầu file** 👀 `src/shared/constants/ui.ts:22` `BOTTOM_TAB_HEIGHT`. Sửa: tính trong hook.
- [ ] **R-10. API quá nhiều tên trùng** 👀 `padding`, `margin`, `px`, `py`, `mx`, `my` là cùng một hàm. `lineHeight` nhận cỡ chữ gốc nên dễ truyền nhầm số đã scale. `isDesktop` không cần vì dự án không có web.
- [ ] **R-11. Còn px viết cứng** 👀 `CustomDrawer`, `ErrorBoundary`, `LayoutExample`, `AdvancedLazyScreen`. Drawer rộng 80% cả trên tablet; nên giới hạn khoảng 360.
- [ ] **R-12. iPad có thể đang chạy chế độ iPhone** 👀 Xcode project không khai báo `TARGETED_DEVICE_FAMILY`. Mở Xcode kiểm tra, muốn hỗ trợ iPad thì đặt `1,2`.
- [ ] **R-13. Tài liệu mâu thuẫn** 👀 `NAVIGATION_GUIDE.md:85` dạy dùng `size-matters`, còn `RESPONSIVE_RULES.md` cấm. `RESPONSIVE_RULES.md:63` cũng ghi ngưỡng 768. Sửa cả hai theo hook mới.

### 3.3. Hook đề xuất

Đã thử trên bản sao, `tsc` không báo lỗi. Chỉ còn 3 hàm scale cần nhớ: `font` cho chữ, `space` cho khoảng cách, `size` cho icon, nút, avatar.

```ts
import { useWindowDimensions } from 'react-native';

const BASE_WIDTH = 390;
const TABLET_MIN_SHORT_SIDE = 600;

const clamp = (v: number, min: number, max: number) => Math.min(Math.max(v, min), max);

export const createResponsive = (width: number, height: number) => {
  const shortSide = Math.min(width, height);
  const isTablet = shortSide >= TABLET_MIN_SHORT_SIDE;
  const isLandscape = width > height;
  const ratio = shortSide / BASE_WIDTH;

  const scaleWith = (factor: number, phone: [number, number], tablet: [number, number]) => {
    const [min, max] = isTablet ? tablet : phone;
    const k = clamp(1 + (ratio - 1) * factor, min, max);
    return (size: number) => Math.round(size * k);
  };

  return {
    width,
    height,
    isTablet,
    isLandscape,
    font: scaleWith(0.25, [0.9, 1.12], [1.08, 1.25]),
    space: scaleWith(0.5, [0.85, 1.2], [1.15, 1.45]),
    size: scaleWith(0.5, [0.88, 1.15], [1.1, 1.3]),
    containerWidth: Math.min(width * 0.92, 640),
    select: <T>(o: { phone: T; tablet?: T }): T =>
      isTablet && o.tablet !== undefined ? o.tablet : o.phone,
  };
};

export type Responsive = ReturnType<typeof createResponsive>;

let last: Responsive | null = null;

const getResponsive = (width: number, height: number): Responsive => {
  if (!last || last.width !== width || last.height !== height) {
    last = createResponsive(width, height);
  }
  return last;
};

export const useResponsive = (): Responsive => {
  const { width, height } = useWindowDimensions();
  return getResponsive(width, height);
};
```

| Màn hình             | `isTablet` | `font(16)` | `space(16)` | `size(50)` | `containerWidth` |
| -------------------- | ---------- | ---------- | ----------- | ---------- | ---------------- |
| 320x568              | false      | 15         | 15          | 46         | 294              |
| 390x844              | false      | 16         | 16          | 50         | 359              |
| 844x390 (xoay ngang) | false      | 16         | 16          | 50         | 640              |
| 600x960              | true       | 18         | 20          | 63         | 552              |
| 744x1133             | true       | 20         | 23          | 65         | 640              |
| 1366x1024            | true       | 20         | 23          | 65         | 640              |

Cách chuyển: thêm hook mới cạnh hook cũ, đổi `create-styles.ts` sang hook mới, chuyển từng component, cuối cùng xóa hook cũ.

---

## 4. P1: lỗi giao diện và hành vi

- [ ] **P1-1. Nút bị khóa trông như đang bật** 🧪 `CustomButton.tsx:182`, `FilterChip.tsx:70`, `CustomPickerInput.tsx:80`. `opacity: 1` đè lên `0.5` của trạng thái disabled. Sửa: `pressed && { opacity: 0.7 }`.
- [ ] **P1-2. Tab đang chọn bị mất màu nền** 🧪 `CustomTabs.tsx:224`, `:301` dùng `theme.colors.secondary[500]` trong khi `secondary` là chuỗi, nên ra `undefined` và chữ trắng nằm trên nền trắng. Sửa: `theme.colors.secondary`.
- [ ] **P1-3. Nội dung bị thanh tab che** 👀 `CustomBottomTabBar.tsx:187` dùng `position: 'absolute'`, còn `MainTabs.tsx:37` không truyền `tabsProps` nên không có khoảng đệm. Sửa: bỏ `absolute`, xóa phần xử lý tab trong `MainLayout`.
- [ ] **P1-4. Menu bên điều hướng sai với React Navigation 7** 👀 `CustomDrawer.tsx:50` gọi thẳng màn con và ép `any`. Sửa: `navigate('MainStack', { screen: ... })` có type.
- [ ] **P1-5. Nút "Thử lại" không có tác dụng khi khởi động lỗi** 🧪 `ErrorBoundary.tsx:38-44`. `props.error` vẫn còn nên màn lỗi không mất. Sửa: thêm prop `onRetry`, truyền hàm khởi động lại từ `useAppInit`.
- [ ] **P1-6. Icon không hiện trên iOS** 👀 4 file dùng font `MaterialIcons` nhưng `Info.plist` chưa khai báo font này: `CustomDrawer`, `LoginOther`, `NewsBox`, `AdvancedLazyScreen`. Sửa: dùng `AppIcon` ở mọi nơi.
- [ ] **P1-7. Tên icon không tồn tại trong bộ font** 🧪 `LoginOther.tsx:39` `face-recognition`; `InfoBox.tsx:145`, `:354`, `:383` `appstore-o`, `bulb`, `like-o`. Sửa: đổi sang icon có thật và cho `AppIcon` kiểm tra tên bằng type.
- [ ] **P1-8. Hết hạn token cũ đè lên token mới** 🧪 `token-store.ts:98`. Token mới không có `expiresAt` thì mốc cũ còn lại, token vừa lấy đã bị coi là hết hạn. Sửa: xóa mốc cũ khi không có giá trị mới.
- [ ] **P1-9. Lỗi form bị ném ra ngoài** 🧪 `useBaseForm.ts:107` ném lại lỗi trong `onPress`, thành unhandled rejection. Sửa: xử lý xong thì dừng, không ném lại.
- [ ] **P1-10. Mỗi thông báo lỗi chỉ hiện 5 lần** 🧪 `errorHandler.ts:184-200` đếm cả phiên và không nơi nào reset. Sửa: bỏ bộ đếm, chặn trùng trong vài giây là đủ.
- [ ] **P1-11. Username rỗng hoặc `...` vẫn hợp lệ** 🧪 `src/shared/constants/index.ts:16` regex dùng `*`. Sửa: dùng `+` và quy định ký tự đầu.
- [ ] **P1-12. Có mạng lại không tự tải lại dữ liệu** 👀 `refetchOnReconnect` cần nối `onlineManager` với NetInfo và `focusManager` với `AppState`; hiện chưa có.
- [ ] **P1-13. Màn lazy cố tình chờ 1 giây** 👀 `AdvancedLazyScreen.tsx:48` là code mô phỏng. Sửa: xóa file này và `LazyScreen.tsx`.
- [ ] **P1-14. Danh sách nhận component footer sẽ lỗi** 👀 `CustomFlashList.tsx:55-64` chỉ nhận element, và `onLoadMore` đè `onEndReached`. Sửa: chuyển nguyên prop xuống FlashList, giữ một tên prop.
- [ ] **P1-15. Prop `sceneContainerStyle` không còn trong v7** 🧪 `CustomTabNavigator.tsx:141`. Lỗi bị file `.d.ts` tự viết che mất, bỏ file đó là `tsc` báo ngay. Sửa: `screenOptions={{ sceneStyle }}`.
- [ ] **P1-16. Form thiếu xử lý bàn phím** 👀 `CustomInput` không nhận `ref` nên không nhảy sang ô kế tiếp; `RegisterScreen` không tránh bàn phím; nền khi focus viết cứng `#FFFFFF` nên hỏng dark mode.
- [ ] **P1-17. Prop khai báo nhưng không dùng** 👀 `MainLayout.backgroundColor`, `CustomSwitch.label`, `CustomBadge.size`, `SectionHeader.styleAction`, `tabBarBadge`. Sửa: dùng hoặc xóa.
- [ ] **P1-18. Chức năng rỗng hoặc giả** 👀 Quên mật khẩu (`Main.tsx:67`), sinh trắc học (`Footer.tsx:17`), VNeID không có `onPress`; `useVerifyEmail` luôn báo thành công (`useAuth.ts:250`). Sửa: ẩn đi cho tới khi làm thật.
- [ ] **P1-19. Android 15 trở lên vẽ tràn viền** 👀 `edgeToEdgeEnabled=false` nhưng target SDK 36. Sửa: bật edge-to-edge và dùng safe area cho mọi màn, gồm cả drawer.
- [ ] **P1-20. Thiếu hỗ trợ trình đọc màn hình và test ID** 👀 Chỉ `logo.tsx` có nhãn accessibility, toàn dự án không có `testID`. Sửa: thêm `accessibilityRole`, `accessibilityState`, `testID` vào component gốc trước.

---

## 5. Cấu trúc thư mục

### 5.1. Việc cần làm

- [ ] **S-1. Hai import sai tầng** 👀 `components/navigation/CustomDrawer.tsx:14` và `features/auth/screens/RegisterScreen.tsx:13` import ngược từ `@/navigation`. Sửa: chuyển `components/navigation/*` vào `navigation/components/`; đưa tên route về `shared`.
- [ ] **S-2. Vòng import 13 file trong `components`** 🧪 Component import lẫn nhau qua `index.ts`. Sửa: bên trong `components` import thẳng file; bật rule `import/no-cycle`.
- [ ] **S-3. 27 file không được dùng** 🧪 Danh sách ở mục 5.3. Cần bạn xác nhận trước khi xóa.
- [ ] **S-4. Component trùng chức năng** 👀 Giữ cái bên trái, bỏ cái bên phải: `AppHeader` / `HeaderAction`; `CustomCard` / `ShadowCard`; `CustomDropdown` / `CustomPicker`; `LoadingScreen` / `CustomLoading`; `ScreenContainer` / `MainLayout`.
- [ ] **S-5. Nghiệp vụ dự án cũ nằm trong base** 👀 `NewsBox`, `InfoBox`, `LeverIdentity` (sai chính tả), `LoginOther`, "Cổng công dân số", màu `party*` và `newsBox` trong theme. Sửa: chuyển vào `features/` hoặc xóa.
- [ ] **S-6. File demo xuất ra cùng code thật** 👀 `components/layout/index.ts:6` export `LayoutExample`; thêm `MediaUploadExample`, `http-client.examples.ts`. Sửa: xóa hoặc chuyển ra `docs/`.
- [ ] **S-7. Đặt tên file không thống nhất** 👀 `app-root.tsx`, `avatar.tsx` nằm cạnh `CustomButton.tsx`. Đề xuất: component dùng `PascalCase`, hook dùng `useXxx`, còn lại `kebab-case`.
- [ ] **S-8. File rác trong git** 👀 `README.md.bak`, `ios-build.log` (581 KB, có đường dẫn máy cá nhân), `android/.settings/`. Sửa: xóa và thêm vào `.gitignore`.
- [ ] **S-9. Khoảng 12 MB ảnh không dùng** 🧪 `Logo2.png`, `LogoBND.svg`, `logo-cds.svg`, `loginBg.png`, `bgrdemo*.png`, `noidung*.jpg`. Code chỉ dùng `logo.png`, `logoVnid.png`, `imgbgrheader.jpg`.
- [ ] **S-10. Hai file lock** 👀 Có cả `package-lock.json` và `yarn.lock`, mà `npm ci` đang lỗi. Sửa: giữ `yarn.lock`, xóa file kia.
- [ ] **S-11. README sai với code** 👀 Mô tả `navigation/factories/` và lệnh `yarn type-check` không tồn tại; `NAVIGATION_GUIDE.md` chứa link tới máy cá nhân. Sửa: viết lại ngắn gọn theo code hiện tại.

### 5.2. Cây thư mục đề xuất

```text
src/
├── app/                  # Khởi động, providers, ErrorBoundary, Toast
├── navigation/
│   ├── components/       # Drawer, BottomTabBar, TabNavigator
│   └── navigators/
├── features/
│   └── <tên>/
│       ├── api/          # Service và query keys
│       ├── components/
│       ├── hooks/
│       ├── screens/
│       ├── types.ts
│       └── index.ts      # Chỉ export thứ nơi khác được dùng
├── components/
│   ├── ui/               # Button, Input, Text, Icon, Card, Modal
│   ├── form/
│   └── layout/           # AppHeader, ScreenContainer
├── shared/
│   ├── api/              # HTTP client, interceptor, lỗi, query client
│   ├── config/
│   ├── hooks/
│   ├── store/
│   ├── theme/            # Màu, spacing, radius, typography
│   ├── types/
│   └── utils/
└── assets/
```

Chiều import cho phép: `app → navigation → features → components → shared`. Không import ngược, và feature này không import feature khác. Nên khóa bằng ESLint để không phụ thuộc vào người review.

### 5.3. File không tới được từ `index.js`

- `components/`: `antd/index`, `CustomList`, `CustomLoading`, `CustomPicker`, `CustomSearchFilter`, `CustomSwitch`, `HeaderAction`, `LeverIdentity`, `MediaUploadExample`, `NewsBox`, `FormDatePicker`, `form/index`
- `features/`: `auth/types/index`, `home/animations/useHomeAnimations`, `home/types/*`
- `navigation/`: `index`, `config/index`
- `shared/`: `config/build-info`, `config/index`, `useScrollFabAnimation`, `query/mutations`, `query/query-keys`, `http-client.examples`, `theme/index`, `CustomToast`
- `src/hooks/useResponsiveSize`

Một số là component của base mà dự án sau có thể cần, như `CustomSwitch`, `FormDatePicker`. Nên giữ nhóm đó nhưng phải sửa lỗi và có test.

---

## 6. Chỗ lằng nhằng và cách làm gọn

| Xong | Chỗ                               | Rối ở đâu                                                                                            | Cách làm gọn                                                                                     |
| ---- | --------------------------------- | ---------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------ |
| [ ]  | `InfoBox.tsx`, 744 dòng           | 6 kiểu giao diện, khoảng 20 prop, tạo lại style mỗi lần render                                       | Tách mỗi kiểu thành một card riêng, dùng chung `Card`                                            |
| [ ]  | `MainLayout.tsx`                  | Có `config`, cờ kiểu cũ, `headerProps`, `headerNode` và cả xử lý tab                                 | Chỉ giữ `header`, `scroll`, `children`                                                           |
| [ ]  | `create-styles.ts`                | Tham số cũ còn ở 15 chỗ, thêm 7 chỗ gọi `useStyles(theme)`, tên phụ `makeStyles`, ghi ref lúc render | Một hàm `createStyles((theme, rs) => ...)`; phần động viết inline                                |
| [ ]  | `useBaseMutation`                 | Vừa `onSuccess` vừa `onSuccessCallback`, nhiều `any`                                                 | Dùng thẳng `useMutation`; toast lỗi đặt ở `MutationCache`                                        |
| [ ]  | `useBaseQuery`                    | `errorMessage` không dùng, `showSuccessToast` chỉ log, tự retry sai                                  | Xóa, dùng thẳng `useQuery`                                                                       |
| [ ]  | `useBaseForm`                     | Bọc lại hàm có sẵn của React Hook Form bằng `any`                                                    | Dùng thẳng `useForm`; giữ các ô `FormInput`. Muốn kiểm tra bằng schema thì thêm `zod` (chưa cài) |
| [ ]  | `errorHandler`                    | Class vừa đổi lỗi, vừa đếm, vừa hiện toast, vừa kiểm tra form                                        | Một hàm `getErrorMessage(error)`                                                                 |
| [ ]  | `auth.service` và `useAuth`       | Class singleton dễ mất `this`                                                                        | Dùng các hàm thường: `authApi.login`, `authApi.logout`                                           |
| [ ]  | HTTP client                       | `axiosInstance`, `httpClient` cũ vẫn export, có tùy chọn không dùng                                  | Chỉ giữ `createHttpClient`                                                                       |
| [ ]  | Splash                            | `SplashService` cộng `useSplashScreen`, khoảng 150 dòng                                              | Gọi hàm ẩn splash một lần trong `app-root`                                                       |
| [ ]  | `navigationConfig` và `routes.ts` | Hai lớp hằng số, còn route đã xóa                                                                    | Chỉ giữ ParamList và một file tên route                                                          |
| [ ]  | Type tự viết                      | 4 file `.d.ts` che type thật của thư viện, đã giấu lỗi P1-15                                         | Xóa 4 file, sửa lỗi `tsc` vừa lộ ra                                                              |
| [ ]  | `AppNavigationParamList`          | Gộp phẳng mọi stack nên cho phép điều hướng sai                                                      | Dùng `NavigatorScreenParams` lồng nhau                                                           |
| [ ]  | `SwipeableItem.tsx`               | Code trái và phải lặp nhau, animation rỗng                                                           | Một component `SwipeAction` nhận `side`                                                          |
| [ ]  | `pdfUtils.ts:16-24`               | Đọc cả file PDF thành base64 qua JS, tốn bộ nhớ                                                      | Tải thẳng xuống file bằng `config({ path })`                                                     |
| [ ]  | `useMemo`, `useCallback`, `memo`  | 173 dòng trong `components`, không có số đo đi kèm                                                   | Không thêm mới; chỉ giữ chỗ đo được là có ích                                                    |

---

## 7. P2: cấu hình, chất lượng và thư viện

- [ ] **C-1. Địa chỉ API viết cứng** 👀 `app.config.ts:26-39` có IP mạng nội bộ, production là địa chỉ giả, không có staging. Sửa: `react-native-config` hoặc flavor/scheme với `dev`, `staging`, `prod`.
- [ ] **C-2. Hằng số trùng lặp** 👀 Timeout và retry khai báo 3 nơi, prefix lưu trữ 2 nơi, `VALIDATION` trùng `validation.ts`, `APP_INFO` trùng `BUILD_INFO` và sai bundle id.
- [ ] **C-3. CI thiếu kiểm tra cơ bản** 👀 Chỉ chạy `react-doctor`, lại tắt 18 rule trong `doctor.config.json`. Sửa: thêm `tsc --noEmit`, `eslint --max-warnings 0`, `prettier --check`, `jest`; bật lại rule theo từng đợt.
- [ ] **C-4. 108 file chưa đúng format** 🧪 Chạy Prettier một lần trong commit riêng, rồi thêm husky và lint-staged.
- [ ] **C-5. Test quá ít** 👀 4 bộ, 15 test; `App.test` không kiểm tra gì. Viết trước cho: interceptor và refresh token, đăng nhập/đăng xuất, khởi động app, hook responsive.
- [ ] **C-6. 83 chỗ `any`** 👀 Sửa ở navigation, form, query trước, rồi bật `no-explicit-any`.
- [ ] **C-7. Theme thiếu nền tảng** 👀 `theme.ts` 446 dòng nhưng không có spacing, radius, typography; còn 60 mã màu viết cứng trong component. Sửa: thêm token và thay dần.
- [ ] **C-8. Store lưu máy không có phiên bản** 👀 `app-store.ts:58` thiếu `version` và `migrate`, đổi cấu trúc sau này dễ lỗi trên máy người dùng cũ.
- [ ] **C-9. Có cài đặt ngôn ngữ nhưng không có đa ngôn ngữ** 👀 Thêm i18n hoặc bỏ cài đặt này.
- [ ] **C-10. Chưa có theo dõi lỗi production** 👀 `logger` chỉ lưu trong RAM. Thêm Sentry hoặc Crashlytics và gọi từ `ErrorBoundary`.
- [ ] **C-11. Điều hướng chưa đủ** 👀 `NavigationContainer` chưa có theme, deep link và ref.
- [ ] **C-12. Thư viện nên thay** 👀
  - `react-native-fast-image`: chỉ khai báo hỗ trợ React 17/18, dự án dùng 19 nên `npm ci` lỗi.
  - `react-native-swiper`: ngừng bảo trì.
  - `@shopify/flash-list`: đang ở v1, v2 viết cho New Architecture.
- [ ] **C-13. Thư viện không thấy import** 👀 `date-fns`, `react-native-pdf`, `@react-navigation/stack`, `@react-native-documents/picker`, `@react-native-picker/picker`. Kiểm tra lại rồi gỡ. **Đừng gỡ** `@ant-design/icons-react-native`, `react-native-pager-view`, `react-native-screens` vì thư viện khác cần.

---

## 8. Đã đạt

- [x] `tsc --noEmit` và `eslint` không có lỗi; 15/15 test hiện có đều qua
- [x] Chia theo feature, có alias `@/`
- [x] `shared` không import ngược từ `components`, `features`, `navigation`, `app`
- [x] Zustand chia slice, có selector, không lưu phiên đăng nhập ra máy
- [x] `query-client.ts` xử lý đúng retry: bỏ qua lỗi 4xx, giãn thời gian giữa các lần thử
- [x] Nhiều request 401 cùng lúc chỉ refresh token một lần
- [x] Lỗi HTTP được chuẩn hóa thành `AppHttpError` (chỉ còn phía đọc lỗi bị sai, xem P0-9)
- [x] Theme sáng/tối có type
- [x] Navigator chia theo trạng thái đăng nhập, có ParamList
- [x] `AppHeader` dùng slot, không chồng nhiều cờ boolean
- [x] Hook responsive cập nhật khi xoay máy, có type và test nền
- [x] `createStyles` cache đúng theo theme và kích thước màn hình
- [x] `HomeScreen`, `CustomText` dùng hook responsive đúng cách
- [x] Android tắt backup, bản release chặn HTTP thường; iOS có privacy manifest

---

## 9. Thứ tự sửa đề xuất

1. **Auth và thông báo lỗi:** P0-1 đến P0-10, P1-5, P1-8, kèm test cho interceptor.
2. **Khóa chất lượng:** C-3, C-4, S-2 để lỗi cũ không quay lại.
3. **Responsive:** thêm hook mới, sửa `createStyles` và `AppIcon`, chuyển 26 file, gỡ `size-matters`.
4. **Lỗi giao diện:** các mục P1 còn lại.
5. **Dọn dẹp:** S-1 đến S-11, sau khi bạn duyệt danh sách xóa.
6. **Làm gọn:** mục 6, mỗi dòng một commit.
7. **Trước khi phát hành:** P0-11, P0-12, C-1, C-10, R-12.

## 10. Giới hạn của lần review

- Chưa build iOS/Android và chưa chạy trên máy thật. Các mục P1-3, P1-4, P1-6, P1-19, R-12 cần xem lại trên thiết bị.
- Các mục 🧪 được tái hiện bằng Jest, script hoặc `tsc` trên bản sao, với API giả lập. Hành vi 401 phụ thuộc server thật của bạn.
- Hiệu năng (FPS, thời gian khởi động) chưa đo nên không kết luận.
