// Thư viện chỉ được gọi ở một nơi, chỗ khác phải đi qua lớp bọc của app
const WRAPPED_LIBRARIES = [
  { name: 'axios', message: 'Gọi API bằng `api` trong @/shared/api/http-client.' },
  { name: 'react-native-toast-message', message: 'Dùng `toast` trong @/shared/ui-feedback/toast.' },
  { name: 'react-native-mmkv', message: 'Lưu dữ liệu bằng store trong @/shared/store.' },
  { name: 'react-native-keychain', message: 'Token nằm trong @/shared/store/token-store.' },
  { name: 'react-native-config', message: 'Đọc biến môi trường từ @/shared/config/env.' },
  { name: '@shopify/flash-list', message: 'Dùng `List` trong @/components/ui.' },
];

// Component gốc của React Native đã có bản của app trong components/ui
const WRAPPED_RN_COMPONENTS = {
  name: 'react-native',
  importNames: [
    'Button',
    'Dimensions',
    'Modal',
    'Pressable',
    'Switch',
    'Text',
    'TextInput',
    'TouchableOpacity',
    'useColorScheme',
    'useWindowDimensions',
  ],
  message: 'Dùng component trong @/components/ui, `useResponsive` và `useTheme`.',
};

const ICON_LIBRARY = {
  group: ['react-native-vector-icons/*'],
  message: 'Dùng `Icon` trong @/components/ui.',
};

const FEATURE_INTERNALS = {
  group: ['@/features/*/*'],
  message: 'Chỉ import từ index.ts của feature, ví dụ `@/features/auth`.',
};

// Cấm import ngược tầng: app → navigation → features → components → shared
const noLayers = (...layers) => ({
  group: layers.flatMap(layer => [`@/${layer}`, `@/${layer}/**`]),
  message: 'Import ngược tầng. Chiều đúng: app → navigation → features → components → shared.',
});

// Ghép các điều cấm import cho một nhóm thư mục
const restrictImports = (files, paths, patterns) => ({
  files,
  rules: { 'no-restricted-imports': ['error', { paths, patterns }] },
});

// Các thuộc tính style phải co giãn theo màn hình
const SIZE_PROPS =
  '/^(width|height|(min|max)(Width|Height)|(margin|padding)\\w*|gap|rowGap|columnGap|top|right|bottom|left|fontSize|lineHeight|letterSpacing|border\\w*Radius)$/';

module.exports = {
  root: true,
  extends: '@react-native',
  ignorePatterns: ['coverage/', 'android/', 'ios/', '.claude/', '.agents/'],
  rules: {
    '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_' }],
    '@typescript-eslint/no-explicit-any': 'error',
    '@typescript-eslint/ban-ts-comment': 'error',
    'react-hooks/rules-of-hooks': 'error',
    'react-hooks/exhaustive-deps': 'error',
    'react/no-unstable-nested-components': ['error', { allowAsProps: true }],
    'react-native/no-inline-styles': 'off',
    'no-console': 'error',
  },
  overrides: [
    {
      files: ['src/**/*.{ts,tsx}'],
      rules: {
        'no-restricted-syntax': [
          'error',
          {
            // 0 và 1 (viền mảnh) thì được, còn lại phải đi qua `rs`
            selector: `Property[key.name=${SIZE_PROPS}] > Literal[raw=/^([2-9]|[1-9]\\d+)(\\.\\d+)?$/]`,
            message: 'Không viết px trực tiếp. Dùng rs.space(), rs.size() hoặc rs.controlHeight().',
          },
          {
            selector: `Property[key.name=${SIZE_PROPS}] > UnaryExpression > Literal`,
            message: 'Không viết px trực tiếp. Dùng rs.space() hoặc rs.size().',
          },
          {
            selector: 'Literal[value=/^(#[0-9a-fA-F]{3,8}|rgba?\\(.*)$/]',
            message: 'Không viết mã màu trực tiếp. Lấy từ theme.colors.',
          },
        ],
      },
    },
    { files: ['src/shared/theme/*.ts'], rules: { 'no-restricted-syntax': 'off' } },

    // `shared` là tầng thấp nhất và là nơi bọc các thư viện, nên chỉ cấm import ngược lên trên
    restrictImports(
      ['src/shared/**'],
      [],
      [noLayers('components', 'features', 'navigation', 'app')],
    ),
    restrictImports(
      ['src/components/**'],
      [...WRAPPED_LIBRARIES, WRAPPED_RN_COMPONENTS],
      [ICON_LIBRARY, noLayers('features', 'navigation', 'app')],
    ),
    // `components/ui` là nơi bọc component gốc và icon
    restrictImports(
      ['src/components/ui/**'],
      WRAPPED_LIBRARIES.filter(({ name }) => name !== '@shopify/flash-list'),
      [noLayers('features', 'navigation', 'app')],
    ),
    restrictImports(
      ['src/features/**'],
      [...WRAPPED_LIBRARIES, WRAPPED_RN_COMPONENTS],
      [ICON_LIBRARY, FEATURE_INTERNALS, noLayers('navigation', 'app')],
    ),
    restrictImports(
      ['src/navigation/**'],
      [...WRAPPED_LIBRARIES, WRAPPED_RN_COMPONENTS],
      [ICON_LIBRARY, FEATURE_INTERNALS, noLayers('app')],
    ),
    restrictImports(
      ['src/app/**'],
      [...WRAPPED_LIBRARIES, WRAPPED_RN_COMPONENTS],
      [ICON_LIBRARY, FEATURE_INTERNALS],
    ),
    { files: ['scripts/**'], rules: { 'no-console': 'off' } },
  ],
};
