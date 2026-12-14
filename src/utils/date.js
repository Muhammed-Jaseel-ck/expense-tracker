/**
 * Formats a Date object as a local YYYY-MM-DD string without UTC timezone shifts.
 */
export function toLocalDateString(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getTodayDateString(now = new Date()) {
  return toLocalDateString(now);
}

export function getOffsetDateString(daysOffset, baseDate = new Date()) {
  const copy = new Date(
    baseDate.getFullYear(),
    baseDate.getMonth(),
    baseDate.getDate() + daysOffset,
  );
  return toLocalDateString(copy);
}

/**
 * Parses a YYYY-MM-DD string into a local Date at midnight.
 */
export function parseLocalDate(dateStr) {
  if (typeof dateStr !== 'string') return null;
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateStr.trim());
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const parsed = new Date(year, month - 1, day);
  if (
    parsed.getFullYear() !== year ||
    parsed.getMonth() !== month - 1 ||
    parsed.getDate() !== day
  ) {
    return null;
  }
  return parsed;
}

export function isValidDateString(dateStr) {
  return parseLocalDate(dateStr) !== null;
}

/**
 * Formats a YYYY-MM-DD string into a readable label, prefixing Today / Yesterday when relevant.
 */
export function formatDateHeading(dateStr, todayStr = getTodayDateString()) {
  const parsed = parseLocalDate(dateStr);
  if (!parsed) return dateStr;

  const formatted = new Intl.DateTimeFormat('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(parsed);

  if (dateStr === todayStr) {
    return `Today · ${formatted}`;
  }

  const todayParsed = parseLocalDate(todayStr);
  if (todayParsed) {
    const yesterdayStr = getOffsetDateString(-1, todayParsed);
    if (dateStr === yesterdayStr) {
      return `Yesterday · ${formatted}`;
    }
  }

  return formatted;
}

export function formatShortDate(dateStr) {
  const parsed = parseLocalDate(dateStr);
  if (!parsed) return dateStr;
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(parsed);
}

export function formatCompactDate(dateStr) {
  const parsed = parseLocalDate(dateStr);
  if (!parsed) return dateStr;
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
  }).format(parsed);
}
