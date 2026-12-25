import { AppRegistry } from 'react-native';
import { name as appName } from './app.json';
import { App } from './src/app/App';

// Đăng ký app với phần native, tên phải trùng với tên trong app.json
AppRegistry.registerComponent(appName, () => App);
