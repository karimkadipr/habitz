import type { WidgetBridge } from './types';

/** Web (and Jest): no home-screen widget. */
export const widgetBridge: WidgetBridge = {
  canCheckOff: false,
  push() {},
  readChecks: async () => [],
  onCheck: () => () => {},
};
