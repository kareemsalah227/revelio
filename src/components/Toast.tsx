import { Edit3, Undo2 } from "lucide-react";
import { formatTimestamp } from "../lib/date";
import { getLogTitle } from "../lib/logs";
import type { LogEntry } from "../lib/types";
import { secondaryButtonClass } from "./ui";

export const Toast = ({
  entry,
  onUndo,
  onEdit,
}: {
  entry: LogEntry;
  onUndo: () => void;
  onEdit: () => void;
}) => (
  <div className="fixed inset-x-4 bottom-4 z-40 flex items-center justify-between gap-3 rounded-lg border border-slate-200 bg-white/95 p-3 shadow-lg backdrop-blur sm:left-1/2 sm:right-auto sm:w-[min(92vw,34rem)] sm:-translate-x-1/2">
    <div>
      <p className="text-sm font-semibold text-slate-900">{getLogTitle(entry)} saved.</p>
      <p className="mt-1 text-xs text-slate-500">{formatTimestamp(entry.timestamp)}</p>
    </div>
    <div className="flex gap-2">
      <button type="button" className={secondaryButtonClass} onClick={onUndo}>
        <Undo2 className="h-4 w-4" />
        Undo
      </button>
      <button type="button" className={secondaryButtonClass} onClick={onEdit}>
        <Edit3 className="h-4 w-4" />
        Edit
      </button>
    </div>
  </div>
);
