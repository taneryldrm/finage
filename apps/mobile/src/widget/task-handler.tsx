import type { WidgetTaskHandlerProps } from 'react-native-android-widget';

import { renderQuickAdd, WIDGET_NAME } from './quick-add-widget';
import { widgetSummary } from './summary';

/** Headless handler: Android asks for the widget on add / periodic update / resize. Clicks are deep links. */
export async function widgetTaskHandler({ widgetInfo, widgetAction, renderWidget }: WidgetTaskHandlerProps) {
  if (widgetInfo.widgetName !== WIDGET_NAME) return;
  if (widgetAction === 'WIDGET_ADDED' || widgetAction === 'WIDGET_UPDATE' || widgetAction === 'WIDGET_RESIZED') {
    renderWidget(renderQuickAdd(await widgetSummary(), widgetInfo.height));
  }
}
