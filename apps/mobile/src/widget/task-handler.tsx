import type { WidgetTaskHandlerProps } from 'react-native-android-widget';

import { REFRESH_ACTION, renderQuickAdd, WIDGET_NAME } from './quick-add-widget';
import { widgetSummary } from './summary';

/** Headless handler: Android asks for the widget on add / periodic update / resize, and on the Yenile button. Other clicks are deep links. */
export async function widgetTaskHandler({ widgetInfo, widgetAction, clickAction, renderWidget }: WidgetTaskHandlerProps) {
  if (widgetInfo.widgetName !== WIDGET_NAME) return;
  const refresh = widgetAction === 'WIDGET_CLICK' && clickAction === REFRESH_ACTION;
  if (refresh || widgetAction === 'WIDGET_ADDED' || widgetAction === 'WIDGET_UPDATE' || widgetAction === 'WIDGET_RESIZED') {
    renderWidget(renderQuickAdd(await widgetSummary(), widgetInfo.height));
  }
}
