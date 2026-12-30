/** Everything that works without React, for plugins that stay small. */
export { type CalendarOptions, renderCalendar } from "./calendarDom";
export { formatDay, formatDayShort, isoDay, isPast, localeWeekStart, parseDay, sameDay } from "./dates";
export { ConfirmDialog, NameDialog } from "./dialogs";
export { dockAsDrawer, wantsDrawer } from "./drawer";
export { bump, thud, tick } from "./haptics";
export { attachPopover, openPopover } from "./popoverDom";
export { createStatusPill, type Tone } from "./tone";
export { swallowGesture } from "./swallowGesture";
