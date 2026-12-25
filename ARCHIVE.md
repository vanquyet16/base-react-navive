# Nhánh lưu trữ code không dùng

Nhánh này giữ nguyên toàn bộ base **trước khi dọn dẹp**. Không phát triển tiếp trên nhánh này.

Bản sạch nằm ở nhánh `claude/keen-hawking-hykk23`. Các file bên dưới đã bị bỏ khỏi bản sạch vì không màn hình nào dùng.

## Lấy lại một file

```bash
git fetch origin archive/unused-code
git checkout origin/archive/unused-code -- src/components/base/CustomModal.tsx
```

Nhiều file ở đây còn lỗi, xem `BASE_REVIEW_CHECKLIST.md` trước khi dùng. Khi mang về cần:

1. Đổi `react-native-size-matters` sang hook responsive của bản sạch.
2. Đổi màu viết cứng sang màu trong theme.
3. Cài lại thư viện mà file đó cần, xem `package.json` của nhánh này.
4. Đặt file đúng thư mục theo `CLAUDE.md` của bản sạch.

## Component

| File | Thư viện cần cài lại |
|---|---|
| `src/components/base/CustomCard.tsx` | `@ant-design/react-native` |
| `src/components/base/CustomDatePicker.tsx` | `react-native-calendars`, `react-native-size-matters` |
| `src/components/base/CustomDropdown.tsx` | `react-native-element-dropdown` |
| `src/components/base/CustomFlashList.tsx` | `@shopify/flash-list` |
| `src/components/base/CustomList.tsx` | `@ant-design/react-native` |
| `src/components/base/CustomLoading.tsx` | Không |
| `src/components/base/CustomModal.tsx` | `react-native-modal`, `react-native-size-matters` |
| `src/components/base/CustomPicker.tsx` | `@ant-design/react-native` |
| `src/components/base/CustomPickerInput.tsx` | `react-native-size-matters` |
| `src/components/base/CustomSearchFilter.tsx` | `react-native-size-matters` |
| `src/components/base/CustomSwiper.tsx` | `react-native-swiper` |
| `src/components/base/CustomSwitch.tsx` | `@ant-design/react-native` |
| `src/components/base/CustomTabs.tsx` | Không |
| `src/components/base/FilterChip.tsx` | `react-native-size-matters` |
| `src/components/base/FloatingActionButton.tsx` | `react-native-size-matters` |
| `src/components/base/HeaderAction.tsx` | Không |
| `src/components/base/InfoBox.tsx` | `react-native-fast-image`, `react-native-size-matters` |
| `src/components/base/LeverIdentity.tsx` | Không |
| `src/components/base/MediaUploadButton.tsx` | `react-native-size-matters` |
| `src/components/base/MediaUploadExample.tsx` | `react-native-size-matters` |
| `src/components/base/ModalActions.tsx` | `react-native-size-matters` |
| `src/components/base/NewsBox.tsx` | `react-native-fast-image`, `react-native-linear-gradient`, `react-native-size-matters` |
| `src/components/base/SectionHeader.tsx` | `react-native-size-matters` |
| `src/components/base/ShadowCard.tsx` | `react-native-size-matters` |
| `src/components/base/SwipeableItem.tsx` | `react-native-size-matters` |
| `src/components/base/avatar.tsx` | Không |
| `src/components/form/FormDatePicker.tsx` | Không |
| `src/components/form/FormDropdown.tsx` | Không |
| `src/components/layout/LayoutExample.tsx` | Không |
| `src/components/layout/screen-container.tsx` | Không |
| `src/components/navigation/CustomTabNavigator.tsx` | `@react-navigation/material-top-tabs` |
| `src/components/utility/AdvancedLazyScreen.tsx` | Không |
| `src/components/utility/LazyScreen.tsx` | Không |

## Code khác

| File | Dùng để làm gì |
|---|---|
| `src/assets/icons/IcBaoND.tsx` | Icon của dự án cũ |
| `src/features/home/animations/`, `hooks/`, `services/`, `types/` | Khung chờ sẵn cho Home, chưa có API thật |
| `src/hooks/useResponsiveSize.ts` | File trung gian, chỉ export lại |
| `src/shared/config/build-info.ts` | Thông tin bản build, trùng với `app.config.ts` |
| `src/shared/constants/validation.ts` | Quy tắc kiểm tra dữ liệu, trùng với `constants/index.ts` |
| `src/shared/hooks/useScrollFabAnimation.ts` | Ẩn hiện nút nổi khi cuộn |
| `src/shared/query/mutations.ts`, `query-keys.ts` | Hàm mẫu cho TanStack Query |
| `src/shared/services/http/http-client.examples.ts` | Ví dụ gọi API |
| `src/shared/utils/CustomToast.ts` | Toast của antd |
| `src/shared/utils/pdfUtils.ts` | Tải và lưu PDF, cần `react-native-blob-util` |
| `src/shared/utils/sizeMatters.ts` | Cách scale cũ, cần `react-native-size-matters` |
| `src/assets/images/` | Ảnh nền, ảnh demo của dự án cũ |
