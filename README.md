# Base React Native

Bộ khung React Native 0.83 (CLI, TypeScript) để bắt đầu dự án mới. Có sẵn màn Login, màn Home, menu trái, thanh tab, gọi API, tự làm mới token, giao diện sáng tối và responsive cho điện thoại, tablet.

Cấu trúc và quy tắc viết code nằm trong [`CLAUDE.md`](./CLAUDE.md).

## Cài đặt và chạy

Cần Node 20 trở lên, yarn, JDK 17 và Android Studio. Làm iOS thì cần thêm Xcode và Ruby.

```bash
yarn install
yarn start      # mở một cửa sổ riêng
yarn android
```

Với iOS, chạy lần đầu hoặc sau khi thêm thư viện:

```bash
bundle install
cd ios && bundle exec pod install && cd ..
yarn ios
```

## Lắp API thật

1. Sửa `API_URL` trong `.env`.
2. Sửa đường dẫn và kiểu dữ liệu trong `src/features/auth/api/auth-api.ts`.
3. Build lại app. Đăng nhập được là vào thẳng Home.

App không có tài khoản giả, nên chưa lắp API thì chưa vào được Home.

## Môi trường

| File              | Dùng khi                                                     |
| ----------------- | ------------------------------------------------------------ |
| `.env`            | Phát triển, bản Debug                                        |
| `.env.staging`    | Bản thử nghiệm                                               |
| `.env.production` | Bản Release. Bắt buộc `https`, sai là app báo lỗi khi mở lên |

`.env.staging` và `.env.production` đang để địa chỉ mẫu `example.com`, cần đổi trước khi phát hành.

```bash
ENVFILE=.env.staging yarn android                      # Android staging
cd ios && ENVFILE=.env.staging bundle exec pod install # iOS staging, rồi build như thường
```

Các file này nằm trong git, chỉ ghi địa chỉ công khai.

## Build Android để phát hành

Khóa ký đọc từ biến môi trường, hoặc từ `~/.gradle/gradle.properties` trên máy bạn. Thiếu một trong bốn biến thì build báo lỗi.

```bash
export RELEASE_STORE_FILE=/duong/dan/tuyet/doi/release.keystore
export RELEASE_STORE_PASSWORD=...
export RELEASE_KEY_ALIAS=...
export RELEASE_KEY_PASSWORD=...
cd android && ./gradlew bundleRelease
```

## Trước khi phát hành dự án mới

- Đổi `applicationId` trong `android/app/build.gradle` và bundle id của iOS (đang là `org.reactjs.native.example`).
- Đổi tên app, icon, ảnh chờ và `src/assets/images/logo.png`.
- Tăng `versionCode` và `versionName` mỗi lần lên store.

## Kiểm tra

```bash
yarn verify
```
