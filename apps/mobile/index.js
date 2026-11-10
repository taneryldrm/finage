import 'expo-router/entry';
import { registerWidgetTaskHandler } from 'react-native-android-widget';

import { widgetTaskHandler } from './src/widget/task-handler';

// Android home-screen widget (Finage hızlı ekle): rendered by a headless task, also when the app is closed.
registerWidgetTaskHandler(widgetTaskHandler);
