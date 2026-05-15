import type { LogEntry, SleepCause } from "./types";

const columns = ["id", "timestamp", "type", "bowelMovement", "foodText", "sleepCauses"] as const;

const quoteField = (value: string): string => {
  if (/[",\n\r;\t]/.test(value)) {
    return `"${value.replaceAll('"', '""')}"`;
  }

  return value;
};

export const exportLogsToCsv = (entries: LogEntry[], delimiter = ","): string => {
  const header = columns.join(delimiter);
  const rows = entries.map((entry) =>
    [
      entry.id,
      entry.timestamp,
      entry.type,
      entry.bowelMovement ?? "",
      entry.foodText ?? "",
      entry.sleepCauses?.join("|") ?? "",
    ]
      .map((field) => quoteField(field))
      .join(delimiter),
  );

  return [header, ...rows].join("\r\n");
};

const detectDelimiter = (input: string): string => {
  const firstLine = input.split(/\r?\n/, 1)[0] ?? "";
  const candidates = [",", ";", "\t"];

  return candidates
    .map((candidate) => ({
      candidate,
      count: firstLine.split(candidate).length,
    }))
    .sort((left, right) => right.count - left.count)[0]?.candidate ?? ",";
};

const parseCsv = (input: string): string[][] => {
  const delimiter = detectDelimiter(input);
  const rows: string[][] = [];
  let row: string[] = [];
  let field = "";
  let inQuotes = false;

  for (let index = 0; index < input.length; index += 1) {
    const character = input[index];
    const nextCharacter = input[index + 1];

    if (character === '"') {
      if (inQuotes && nextCharacter === '"') {
        field += '"';
        index += 1;
      } else {
        inQuotes = !inQuotes;
      }
      continue;
    }

    if (!inQuotes && character === delimiter) {
      row.push(field);
      field = "";
      continue;
    }

    if (!inQuotes && (character === "\n" || character === "\r")) {
      if (character === "\r" && nextCharacter === "\n") {
        index += 1;
      }
      row.push(field);
      rows.push(row);
      row = [];
      field = "";
      continue;
    }

    field += character;
  }

  if (field.length > 0 || row.length > 0) {
    row.push(field);
    rows.push(row);
  }

  return rows.filter((currentRow) => currentRow.some((value) => value.trim() !== ""));
};

const isSleepCauseArray = (value: string): value is string =>
  value.trim().length > 0;

const normalizeSleepCauses = (value: string): SleepCause[] | undefined => {
  const causes = value
    .split("|")
    .map((part) => part.trim())
    .filter(isSleepCauseArray) as SleepCause[];

  return causes.length > 0 ? causes : undefined;
};

export const importLogsFromCsv = (input: string): LogEntry[] => {
  const [header, ...rows] = parseCsv(input);

  if (!header) {
    return [];
  }

  const positions = Object.fromEntries(
    header.map((name, index) => [name, index]),
  ) as Record<(typeof columns)[number], number>;

  return rows
    .map((row) => {
      const id = row[positions.id];
      const timestamp = row[positions.timestamp];
      const type = row[positions.type] as LogEntry["type"];

      if (!id || !timestamp || !type) {
        return null;
      }

      const parsedEntry: LogEntry = {
        id,
        timestamp,
        type,
        bowelMovement: (row[positions.bowelMovement] || undefined) as LogEntry["bowelMovement"],
        foodText: row[positions.foodText] || undefined,
        sleepCauses: normalizeSleepCauses(row[positions.sleepCauses] || ""),
      };

      return parsedEntry;
    })
    .filter((entry): entry is LogEntry => entry !== null);
};
