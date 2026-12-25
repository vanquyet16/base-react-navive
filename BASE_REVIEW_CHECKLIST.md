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

## 4. Các lỗi cũ

### Đăng nhập, phiên, token

- [x] Sai mật khẩu làm lặp vô hạn request đăng xuất
- [x] Đăng xuất từ menu không xóa token
- [x] Hàm của auth service mất `this`, API đăng xuất không bao giờ được gọi
- [x] Refresh token hỏng nhưng không về màn Login
- [x] Mở app lúc mất mạng là bị đăng xuất
- [x] Token lưu không mã hóa, log in cả token và mật khẩu
- [x] Hạn của token cũ đè lên token mới

### Thông báo lỗi và dữ liệu

- [x] Toast không bao giờ hiện, mỗi lỗi chỉ hiện 5 lần
- [x] Mọi lỗi HTTP ra cùng một câu
- [x] Request ghi dữ liệu tự gửi lại, dễ tạo trùng
- [x] Có mạng lại không tự tải lại dữ liệu
- [x] Nút "Thử lại" không có tác dụng

### Responsive và giao diện

- [x] Điện thoại xoay ngang bị nhận là tablet
- [x] Ba cách tính kích thước chạy song song, icon bị nhân tỉ lệ hai lần
- [x] Nút bị khóa trông như đang bật, tab đang chọn mất màu nền
- [x] Thanh tab che nội dung
- [x] Thiếu nhãn cho trình đọc màn hình và `testID`
- [x] Ô nhập không nhảy sang ô kế tiếp, bàn phím che ô nhập

### Cấu trúc và cấu hình

- [x] Import sai tầng, vòng import 13 file, 27 file không dùng
- [x] Component trùng nhau, nghiệp vụ và demo của dự án cũ
- [x] 83 chỗ `any`, 60 mã màu viết cứng, 108 file sai định dạng
- [x] Địa chỉ API viết cứng, không có môi trường staging
- [x] Release Android ký bằng khóa debug, chưa bật R8
- [x] CI không chạy typecheck, lint và test
- [x] iOS xin quyền vị trí với mô tả rỗng, chưa khai báo hỗ trợ iPad

## 5. Việc cần bạn làm trước khi phát hành

- [ ] Địa chỉ API thật trong `.env`, `.env.staging`, `.env.production` và mẫu dữ liệu của API login
- [ ] Khóa ký Android, `applicationId`, bundle id iOS (đang là tên mẫu)
- [ ] Chạy `pod install` để cập nhật `Podfile.lock`

## 6. Chưa có trong base

Những thứ này không nằm trong phạm vi đã chốt, thêm khi dự án cần: theo dõi lỗi production (Sentry, Crashlytics), đa ngôn ngữ, deep link.
