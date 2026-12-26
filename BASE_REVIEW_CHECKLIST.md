# Checklist base React Native

> Bản review ban đầu (commit `cde2148`) được **17,5/100**. Bản này ghi kết quả sau khi dựng lại base.
> Code cũ còn nguyên ở nhánh `archive/unused-code`.

## 1. Kết quả: 95/100

5 điểm còn lại cần đo trên máy thật nên chưa chấm. Đây là điểm tự chấm theo 20 tiêu chí đã thống nhất, mỗi tiêu chí 5 điểm.

|                         | Trước   | Sau          |
| ----------------------- | ------- | ------------ |
| File code trong `src/`  | 156     | 80           |
| Số dòng                 | 16.784  | khoảng 3.800 |
| Thư viện chạy trong app | 39      | 26           |
| Ảnh và tài nguyên       | 13,4 MB | dưới 1 MB    |
| Test                    | 15      | 136          |

## 2. Bảng điểm

| #   | Tiêu chí                                                | Điểm          | Bằng chứng                                                          |
| --- | ------------------------------------------------------- | ------------- | ------------------------------------------------------------------- |
| 1   | Không còn file, ảnh, thư viện thừa                      | 5             | `yarn structure`: 80 file, 0 lỗi                                    |
| 2   | Import đúng chiều, không vòng lặp                       | 5             | `yarn lint`, `yarn structure`                                       |
| 3   | Mỗi việc toàn cục một nơi                               | 5             | Bảng ở mục 1 của `CLAUDE.md`, ESLint chặn gọi thẳng thư viện đã bọc |
| 4   | Tên file thống nhất                                     | 5             | `yarn structure`                                                    |
| 5   | Đăng nhập, đăng xuất, làm mới token                     | 5             | `app-flow.test.tsx`, `session.test.ts`                              |
| 6   | Mất mạng vẫn giữ phiên, thử lại được                    | 5             | `app-flow.test.tsx`: "mở app lúc mất mạng"                          |
| 7   | Token mã hóa, log không lộ dữ liệu                      | 5             | `shared.test.ts`: phần "token" và "log"                             |
| 8   | Release không dùng khóa debug, không địa chỉ viết cứng  | 5             | `android/app/build.gradle`, `.env*`, `env.ts`                       |
| 9   | Câu lỗi đúng từng loại, toast hiện                      | 5             | `api.test.ts`: phần "câu báo lỗi"                                   |
| 10  | Thử lại, cache, có mạng thì tải lại                     | 5             | `api.test.ts`: phần "query client"                                  |
| 11  | Một hook responsive, đúng ở 6 cỡ màn hình               | 5             | `theme.test.tsx`: phần "responsive"                                 |
| 12  | Không màu viết cứng                                     | 5             | ESLint                                                              |
| 13  | Dark mode, safe area, bàn phím                          | 5             | `ui.test.tsx`, `screen-parts.test.tsx`                              |
| 14  | Accessibility và `testID` cho component `ui/`           | 5             | `ui.test.tsx`: chạy từng component ở cả hai giao diện               |
| 15  | TypeScript strict, 0 `any`                              | 5             | `yarn typecheck`, ESLint                                            |
| 16  | ESLint, Prettier sạch                                   | 5             | `yarn lint`, `yarn format:check`                                    |
| 17  | Một file một trách nhiệm, gõ một ô không render cả form | 5             | `screen-parts.test.tsx`: đếm số lần render                          |
| 18  | Test phủ từ 80% cho phần lõi                            | 5             | Cả dự án 97,8%; `jest.config.js` đặt ngưỡng 80%                     |
| 19  | CI xanh, `CLAUDE.md` khớp code, đủ comment              | 5             | GitHub Actions, `yarn structure`                                    |
| 20  | Build Android, iOS và đạt 60 fps                        | **chưa chấm** | Xem mục 3                                                           |

## 3. Đã chạy thử và chưa chạy thử

- [x] Build Android release (arm64, có R8): thành công, APK 23,6 MB, ký bằng khóa truyền từ biến môi trường
- [x] Xem bên trong APK: đọc đúng `.env.production`, chỉ có 2 bộ icon, chặn HTTP thường, tắt backup, thư viện native căn 16 KB theo yêu cầu của Google Play
- [x] Build release thiếu khóa ký: dừng ngay và báo rõ thiếu biến nào
- [x] Clone sạch từ GitHub rồi chạy `yarn install` và `yarn verify`: qua hết
- [x] Đóng gói JS cho Android và iOS bằng `react-native bundle`: qua
- [ ] Chạy app trên điện thoại thật hoặc máy ảo
- [ ] Build iOS (cần máy Mac có Xcode)
- [ ] Đo fps trên bản release

## 4. Tiến độ 69 lỗi của checklist gốc

Tiến độ: ✅ xong · 🟡 xong một phần · ⏳ chờ làm · 🙋 chờ thông tin từ bạn · 📱 đã sửa, cần nhìn lại trên máy thật

**65 đã xử lý, 3 xong một phần, 1 chưa làm.**

### P0: sửa ngay (11/12)

| Mã    | Lỗi                                 | Cách sửa                                                 | Tiến độ             |
| ----- | ----------------------------------- | -------------------------------------------------------- | ------------------- |
| P0-1  | Sai mật khẩu gây lặp request        | Login đánh dấu `skipAuth`, gặp 401 không làm mới token   | ✅                  |
| P0-2  | Đăng xuất từ menu không xóa token   | Menu dùng `useLogout`, dọn hết trong `endSession`        | ✅                  |
| P0-3  | Hàm service mất `this`              | Bỏ class, dùng hàm thường trong `authApi`                | ✅                  |
| P0-4  | Refresh token hỏng, không về Login  | Dọn phiên, màn hình tự đổi theo người dùng               | ✅                  |
| P0-5  | Mất mạng lúc mở app là bị đăng xuất | Chỉ xóa khi server từ chối token, còn lại hiện "Thử lại" | ✅                  |
| P0-6  | Token không mã hóa                  | Lưu bằng Keychain, Keystore                              | ✅                  |
| P0-7  | Log in cả token                     | `logger` che mật khẩu, token trước khi in                | ✅                  |
| P0-8  | Toast không hiện                    | Đặt `ToastHost` một lần ở `App.tsx`                      | ✅                  |
| P0-9  | Mọi lỗi ra cùng một câu             | `HttpError` phân loại, `getErrorMessage` chọn câu        | ✅                  |
| P0-10 | Request ghi dữ liệu tự gửi lại      | Tắt thử lại cho mutation                                 | ✅                  |
| P0-11 | Release ký bằng khóa debug          | Đọc khóa từ biến môi trường, thiếu thì dừng build        | ✅                  |
| P0-12 | iOS còn thông tin mẫu               | Đã bỏ quyền vị trí rỗng; còn đổi bundle id               | 🟡 🙋 cần bundle id |

### Responsive (13/13)

| Mã   | Lỗi                                | Cách sửa                                     | Tiến độ |
| ---- | ---------------------------------- | -------------------------------------------- | ------- |
| R-1  | Nhầm điện thoại ngang là tablet    | Xét cạnh ngắn từ 600                         | ✅      |
| R-2  | Xoay máy là chữ, nút phình ra      | Tính tỉ lệ theo cạnh ngắn                    | ✅      |
| R-3  | Kích thước không giới hạn          | Đặt mức nhỏ nhất, lớn nhất cho từng loại     | ✅      |
| R-4  | `select()`, `columns()` ngược nhau | Chỉ giữ `select({ phone, tablet })`          | ✅      |
| R-5  | Bề rộng nội dung nhảy cỡ           | `contentWidth` tối đa 640                    | ✅      |
| R-6  | Ba cách tính song song             | Còn một `useResponsive`, gỡ `size-matters`   | ✅      |
| R-7  | Icon nhân tỉ lệ hai lần            | Chỉ `Icon` tự tính                           | ✅      |
| R-8  | Nhầm iPhone là tablet              | Xóa cách nhận theo mật độ điểm ảnh           | ✅      |
| R-9  | Chỉ tính một lần ở đầu file        | Tính trong hook, xoay máy thì tính lại       | ✅      |
| R-10 | Nhiều hàm trùng tên                | Còn `space`, `size`, `controlHeight`, `text` | ✅      |
| R-11 | Còn px viết cứng                   | ESLint báo lỗi                               | ✅      |
| R-12 | iPad chạy chế độ iPhone            | Khai báo hỗ trợ cả iPhone và iPad            | ✅ 📱   |
| R-13 | Tài liệu mâu thuẫn                 | Gom về `CLAUDE.md`                           | ✅      |

### P1: giao diện và hành vi (19/20)

| Mã    | Lỗi                                  | Cách sửa                                      | Tiến độ                        |
| ----- | ------------------------------------ | --------------------------------------------- | ------------------------------ |
| P1-1  | Nút bị khóa trông như đang bật       | `Touchable` làm mờ ở một chỗ                  | ✅                             |
| P1-2  | Tab đang chọn mất màu nền            | Dùng màu theo vai trò trong theme             | ✅                             |
| P1-3  | Thanh tab che nội dung               | Bỏ `position: absolute`                       | ✅ 📱                          |
| P1-4  | Menu điều hướng sai với bản 7        | Điều hướng lồng theo `navigation/types.ts`    | ✅                             |
| P1-5  | "Thử lại" không tác dụng             | Tách lỗi khởi động khỏi `ErrorBoundary`       | ✅                             |
| P1-6  | Icon không hiện trên iOS             | Chỉ dùng 2 bộ, khai báo đủ trong `Info.plist` | ✅ 📱                          |
| P1-7  | Tên icon không tồn tại               | Kiểu `IconName` để TypeScript kiểm tra        | ✅                             |
| P1-8  | Hạn token cũ đè token mới            | Bỏ mốc hạn lưu ở máy, dựa vào 401 của server  | ✅                             |
| P1-9  | Lỗi form bị ném ra ngoài             | Gửi bằng `mutate`, lỗi tự thành toast         | ✅                             |
| P1-10 | Mỗi lỗi chỉ hiện 5 lần               | Bỏ bộ đếm                                     | ✅                             |
| P1-11 | Tài khoản rỗng hoặc `...` vẫn hợp lệ | Đã chặn để trống; `...` để server kiểm tra    | 🟡 🙋 cần quy định của backend |
| P1-12 | Có mạng lại không tải lại            | `watchAppStatus` nối NetInfo với React Query  | ✅                             |
| P1-13 | Màn hình cố tình chờ 1 giây          | Xóa LazyScreen                                | ✅                             |
| P1-14 | Danh sách lỗi khi truyền footer      | Viết lại `List`                               | ✅                             |
| P1-15 | Prop không còn trong bản 7           | Bỏ prop và các file `.d.ts` che lỗi           | ✅                             |
| P1-16 | Form thiếu xử lý bàn phím            | `Screen` tránh bàn phím, bấm "Tiếp" nhảy ô    | ✅ 📱                          |
| P1-17 | Prop khai báo mà không dùng          | Bỏ hết khi viết lại                           | ✅                             |
| P1-18 | Chức năng rỗng hoặc giả              | Xóa quên mật khẩu, sinh trắc học, VNeID giả   | ✅                             |
| P1-19 | Android 15 vẽ tràn viền              | Bật edge-to-edge, chừa chỗ trong `Screen`     | ✅ 📱                          |
| P1-20 | Thiếu trình đọc màn hình, `testID`   | Thêm và test từng component `ui/`             | ✅                             |

### Cấu trúc (11/11)

| Mã   | Lỗi                       | Cách sửa                                     | Tiến độ |
| ---- | ------------------------- | -------------------------------------------- | ------- |
| S-1  | Import sai tầng           | ESLint chặn import ngược                     | ✅      |
| S-2  | Vòng import 13 file       | Import thẳng file, `yarn structure` kiểm tra | ✅      |
| S-3  | 27 file không dùng        | Xóa, `yarn structure` kiểm tra               | ✅      |
| S-4  | Component trùng chức năng | Mỗi việc giữ một component                   | ✅      |
| S-5  | Nghiệp vụ dự án cũ        | Xóa, còn ở nhánh lưu trữ                     | ✅      |
| S-6  | File demo lẫn code thật   | Xóa                                          | ✅      |
| S-7  | Tên file không thống nhất | Đặt lại, `yarn structure` kiểm tra           | ✅      |
| S-8  | File rác trong git        | Xóa                                          | ✅      |
| S-9  | Ảnh không dùng            | 13,4 MB còn dưới 1 MB                        | ✅      |
| S-10 | Hai file lock             | Chỉ giữ `yarn.lock`                          | ✅      |
| S-11 | README sai với code       | Viết lại ngắn gọn                            | ✅      |

### Cấu hình và thư viện (11/13)

| Mã   | Lỗi                                | Cách sửa                                             | Tiến độ             |
| ---- | ---------------------------------- | ---------------------------------------------------- | ------------------- |
| C-1  | Địa chỉ API viết cứng              | Chuyển vào `.env`, `.env.staging`, `.env.production` | ✅                  |
| C-2  | Hằng số trùng lặp                  | Mỗi hằng số đặt cạnh nơi dùng                        | ✅                  |
| C-3  | CI thiếu kiểm tra                  | `ci.yml` chạy đủ 5 bước                              | ✅                  |
| C-4  | 108 file sai định dạng             | Chạy Prettier; CI kiểm tra, không dùng husky         | ✅                  |
| C-5  | Test quá ít                        | Từ 15 lên 136                                        | ✅                  |
| C-6  | 83 chỗ `any`                       | Còn 0, ESLint chặn                                   | ✅                  |
| C-7  | Theme thiếu nền tảng               | Thêm cỡ chữ, bo góc, khoảng cách, màu theo vai trò   | ✅                  |
| C-8  | Dữ liệu lưu máy không có phiên bản | Thêm `version` và `migrateSettings`                  | ✅                  |
| C-9  | Cài đặt ngôn ngữ vô dụng           | Bỏ cài đặt này                                       | ✅                  |
| C-10 | Chưa theo dõi lỗi production       | Gắn Sentry hoặc Crashlytics vào `ErrorBoundary`      | ⏳ 🙋 cần tài khoản |
| C-11 | Điều hướng chưa đủ                 | Đã có theme; còn thêm `linking` cho deep link        | 🟡 🙋 cần tên miền  |
| C-12 | Thư viện nên thay                  | Gỡ fast-image, swiper; nâng FlashList lên v2         | ✅                  |
| C-13 | Thư viện không dùng                | Gỡ, `yarn structure` kiểm tra                        | ✅                  |

## 5. Việc cần bạn làm trước khi phát hành

- [ ] Địa chỉ API thật trong `.env`, `.env.staging`, `.env.production` và mẫu dữ liệu của API login
- [ ] Khóa ký Android, `applicationId`, bundle id iOS (đang là tên mẫu)
- [ ] Chạy `pod install` để cập nhật `Podfile.lock`

## 6. Chưa có trong base

Những thứ này không nằm trong phạm vi đã chốt, thêm khi dự án cần: theo dõi lỗi production (Sentry, Crashlytics), đa ngôn ngữ, deep link.
