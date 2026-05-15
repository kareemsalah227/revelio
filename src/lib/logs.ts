import type { LogEntry } from "./types";

export const createLog = (overrides: Partial<LogEntry>): LogEntry => ({
  id: crypto.randomUUID(),
  timestamp: new Date().toISOString(),
  type: overrides.type ?? "food",
  bowelMovement: overrides.bowelMovement,
  foodText: overrides.foodText?.trim() || undefined,
  sleepCauses: overrides.sleepCauses,
});

export const sortLogs = (entries: LogEntry[]) =>
  [...entries].sort(
    (left, right) =>
      new Date(right.timestamp).getTime() - new Date(left.timestamp).getTime(),
  );

export const getLogTitle = (entry: LogEntry) => {
  if (entry.type === "bowelMovement") {
    return entry.bowelMovement === "yes" ? "Diarrhea Yes" : "Diarrhea No";
  }

  if (entry.type === "nausea") {
    return "Nausea Yes";
  }

  if (entry.type === "acneFlare") {
    return "Acne Flare Yes";
  }

  if (entry.type === "badSleep") {
    return "Bad Sleep Yes";
  }

  return "Food log";
};
