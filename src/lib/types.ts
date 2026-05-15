export const sleepCauseOptions = [
  "external factors",
  "midnight toilet",
  "nightmares",
  "digestive issues",
] as const;

export type SleepCause = (typeof sleepCauseOptions)[number];

export type LogType =
  | "bowelMovement"
  | "nausea"
  | "acneFlare"
  | "badSleep"
  | "food";

export interface LogEntry {
  id: string;
  timestamp: string;
  type: LogType;
  bowelMovement?: "yes" | "no";
  foodText?: string;
  sleepCauses?: SleepCause[];
}

export const isSymptomLog = (entry: LogEntry) => entry.type !== "food";

