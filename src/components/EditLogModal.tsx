import type { FormEvent } from "react";
import { Save, X } from "lucide-react";
import { toLocalInputValue } from "../lib/date";
import { getLogTitle } from "../lib/logs";
import { sleepCauseOptions, type LogEntry } from "../lib/types";
import { inputClass, Modal, primaryButtonClass, secondaryButtonClass } from "./ui";

export const EditLogModal = ({
  entry,
  onClose,
  onSubmit,
}: {
  entry: LogEntry;
  onClose: () => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
}) => (
  <Modal>
    <form onSubmit={onSubmit}>
      <div className="mb-4 flex items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase text-slate-500">Edit log</p>
          <h2 className="mt-1 text-lg font-semibold text-slate-900">{getLogTitle(entry)}</h2>
        </div>
        <button type="button" className={secondaryButtonClass} onClick={onClose}>
          <X className="h-4 w-4" />
          Close
        </button>
      </div>
      <label className="mb-4 grid gap-2">
        <span className="text-sm font-medium text-slate-700">Date and time</span>
        <input
          name="timestamp"
          type="datetime-local"
          defaultValue={toLocalInputValue(entry.timestamp)}
          required
          className={inputClass}
        />
      </label>
      {entry.type === "bowelMovement" ? (
        <label className="mb-4 grid gap-2">
          <span className="text-sm font-medium text-slate-700">Diarrhea?</span>
          <select
            name="bowelMovement"
            defaultValue={entry.bowelMovement ?? "no"}
            className={inputClass}
          >
            <option value="yes">Yes</option>
            <option value="no">No</option>
          </select>
        </label>
      ) : null}
      {entry.type === "food" ? (
        <label className="mb-4 grid gap-2">
          <span className="text-sm font-medium text-slate-700">Food text</span>
          <textarea
            name="foodText"
            className={`${inputClass} min-h-40 resize-y`}
            defaultValue={entry.foodText ?? ""}
          />
        </label>
      ) : null}
      {entry.type === "badSleep" ? (
        <fieldset className="mb-4 rounded-lg border border-slate-200 bg-slate-50/80 p-3">
          <legend className="px-1 text-sm font-medium text-slate-700">Bad sleep causes</legend>
          <div className="mt-2 grid gap-1">
            {sleepCauseOptions.map((cause) => (
              <label key={cause} className="flex items-center gap-3 rounded-md px-2 py-2 text-sm text-slate-700">
                <input
                  type="checkbox"
                  name="sleepCauses"
                  value={cause}
                  defaultChecked={entry.sleepCauses?.includes(cause) ?? false}
                  className="h-4 w-4 rounded border-slate-300 text-slate-900 focus:ring-sky-200"
                />
                <span>{cause}</span>
              </label>
            ))}
          </div>
        </fieldset>
      ) : null}
      <div className="flex flex-wrap gap-2">
        <button type="button" className={secondaryButtonClass} onClick={onClose}>
          <X className="h-4 w-4" />
          Cancel
        </button>
        <button type="submit" className={primaryButtonClass}>
          <Save className="h-4 w-4" />
          Save changes
        </button>
      </div>
    </form>
  </Modal>
);
