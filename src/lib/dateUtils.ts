/**
 * Date utilities for formatting and comparing dates in the todo app.
 */

/** Get today as YYYY-MM-DD */
export function todayStr(): string {
  return new Date().toISOString().split("T")[0];
}

/** Parse a YYYY-MM-DD string into midnight local Date */
function parseDate(dateStr: string): Date {
  const [y, m, d] = dateStr.split("-").map(Number);
  return new Date(y, m - 1, d);
}

/** Difference in calendar days between a date string and today (positive = future) */
function daysDiff(dateStr: string): number {
  const target = parseDate(dateStr);
  const today = parseDate(todayStr());
  return Math.round((target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
}

/** Is this date in the current calendar year? */
function isCurrentYear(dateStr: string): boolean {
  return parseDate(dateStr).getFullYear() === new Date().getFullYear();
}

/**
 * Format a date string according to spec:
 * - Yesterday → "Yesterday"
 * - Today → "Today"
 * - Tomorrow → "Tomorrow"
 * - Same year → "Wed, 11 Mar"
 * - Different year → "Wed, 11 Mar, 2027"
 */
export function formatDueDate(dateStr: string): string {
  const diff = daysDiff(dateStr);
  if (diff === -1) return "Yesterday";
  if (diff === 0) return "Today";
  if (diff === 1) return "Tomorrow";

  const d = parseDate(dateStr);
  const weekday = d.toLocaleDateString("en-GB", { weekday: "short" });
  const day = d.getDate();
  const month = d.toLocaleDateString("en-GB", { month: "short" });

  if (isCurrentYear(dateStr)) {
    return `${weekday}, ${day} ${month}`;
  }
  return `${weekday}, ${day} ${month}, ${d.getFullYear()}`;
}

/**
 * Color for the due date display:
 * - Today → blue
 * - Future → gray
 * - Past → red
 */
export function dueDateColor(dateStr: string): string {
  const diff = daysDiff(dateStr);
  if (diff === 0) return "#2563eb"; // blue
  if (diff > 0) return "#6b7280"; // gray
  return "#dc2626"; // red
}

/** Is the date today or before? */
export function isTodayOrBefore(dateStr: string): boolean {
  return daysDiff(dateStr) <= 0;
}

/** Is strictly overdue (before today)? */
export function isOverdue(dateStr: string): boolean {
  return daysDiff(dateStr) < 0;
}

/** Is the date today? */
export function isToday(dateStr: string): boolean {
  return daysDiff(dateStr) === 0;
}

/** Is the date tomorrow? */
export function isTomorrow(dateStr: string): boolean {
  return daysDiff(dateStr) === 1;
}

/** Is the date within this week (today through end of Sunday)? */
export function isThisWeek(dateStr: string): boolean {
  const diff = daysDiff(dateStr);
  if (diff < 0) return false;
  const today = new Date();
  const dayOfWeek = today.getDay(); // 0=Sun
  const daysUntilEndOfWeek = 6 - dayOfWeek;
  return diff <= daysUntilEndOfWeek;
}

/** Is the date later than this week? */
export function isLater(dateStr: string): boolean {
  return daysDiff(dateStr) > 0 && !isThisWeek(dateStr);
}
