import { Edit3, Trash2 } from "lucide-react";
import { formatTimestamp } from "../lib/date";
import { getLogTitle } from "../lib/logs";
import type { LogEntry } from "../lib/types";
import { controlClass, Panel, secondaryButtonClass, surfaceClass } from "./ui";

export const HistoryView = ({
  loading,
  logs,
  onEdit,
  onDelete,
}: {
  loading: boolean;
  logs: LogEntry[];
  onEdit: (entry: LogEntry) => void;
  onDelete: (entryId: string) => void;
}) => (
  <section className="space-y-3">
    <Panel>
      <h2 className="text-lg font-semibold text-slate-900">Recent logs</h2>
    </Panel>
    {loading ? <p className="px-1 text-sm text-slate-500">Loading logs...</p> : null}
    {!loading && logs.length === 0 ? (
      <Panel className="text-center">
        <h3 className="text-base font-semibold text-slate-900">No logs yet.</h3>
      </Panel>
    ) : null}
    {logs.map((entry) => (
      <LogRow
        key={entry.id}
        entry={entry}
        onEdit={() => onEdit(entry)}
        onDelete={() => onDelete(entry.id)}
      />
    ))}
  </section>
);

const LogRow = ({
  entry,
  onEdit,
  onDelete,
}: {
  entry: LogEntry;
  onEdit: () => void;
  onDelete: () => void;
}) => (
  <article className={`${surfaceClass} flex flex-col gap-3 p-4 sm:flex-row sm:items-start sm:justify-between`}>
    <div>
      <p className="text-sm font-semibold text-slate-900">{getLogTitle(entry)}</p>
      <p className="mt-1 text-sm text-slate-500">{formatTimestamp(entry.timestamp)}</p>
      {entry.foodText ? <p className="mt-2 text-sm leading-6 text-slate-700">{entry.foodText}</p> : null}
      {entry.sleepCauses?.length ? (
        <p className="mt-2 text-sm leading-6 text-slate-600">Causes: {entry.sleepCauses.join(", ")}</p>
      ) : null}
    </div>
    <div className="flex gap-2">
      <button type="button" className={secondaryButtonClass} onClick={onEdit}>
        <Edit3 className="h-4 w-4" />
        Edit
      </button>
      <button
        type="button"
        className={`${controlClass} border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100`}
        onClick={onDelete}
      >
        <Trash2 className="h-4 w-4" />
        Delete
      </button>
    </div>
  </article>
);
