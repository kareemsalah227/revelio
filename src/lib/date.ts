import type { LogEntry } from "./types";

export const formatTimestamp = (timestamp: string) =>
  new Intl.DateTimeFormat(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(timestamp));

export const formatDateOnly = (timestamp: string) =>
  new Intl.DateTimeFormat(undefined, {
    dateStyle: "medium",
  }).format(new Date(timestamp));

export const formatTimeOnly = (timestamp: string) =>
  new Intl.DateTimeFormat(undefined, {
    timeStyle: "short",
  }).format(new Date(timestamp));

export const toLocalInputValue = (timestamp: string) => {
  const date = new Date(timestamp);
  const offset = date.getTimezoneOffset();
  const localDate = new Date(date.getTime() - offset * 60_000);
  return localDate.toISOString().slice(0, 16);
};

export const fromLocalInputValue = (value: string) => new Date(value).toISOString();

export const isWithinPreviousHours = (
  sourceTimestamp: string,
  targetTimestamp: string,
  hours: number,
) => {
  const sourceTime = new Date(sourceTimestamp).getTime();
  const targetTime = new Date(targetTimestamp).getTime();

  return targetTime < sourceTime && targetTime >= sourceTime - hours * 60 * 60 * 1000;
};

export const relativeDayLabel = (daysAgo: number) => {
  if (daysAgo === 1) {
    return "Yesterday";
  }

  if (daysAgo === 2) {
    return "2 days ago";
  }

  return `${daysAgo} days ago`;
};

export const filterFoodByDaysAgo = (entries: LogEntry[], daysAgo: number) => {
  const now = new Date();
  const start = new Date(now);
  start.setHours(0, 0, 0, 0);
  start.setDate(start.getDate() - daysAgo);

  const end = new Date(start);
  end.setDate(end.getDate() + 1);

  return entries.filter((entry) => {
    if (entry.type !== "food") {
      return false;
    }

    const eventDate = new Date(entry.timestamp);
    return eventDate >= start && eventDate < end;
  });
};
