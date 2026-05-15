import { Check, Save, X } from "lucide-react";
import { sleepCauseOptions, type SleepCause } from "../lib/types";
import { controlClass, Modal, primaryButtonClass, secondaryButtonClass } from "./ui";

export const SleepCauseModal = ({
  selectedCauses,
  onToggleCause,
  onSkip,
  onSave,
}: {
  selectedCauses: SleepCause[];
  onToggleCause: (cause: SleepCause) => void;
  onSkip: () => void;
  onSave: () => void;
}) => (
  <Modal maxWidth="max-w-xl">
    <div className="mb-4">
      <p className="text-xs font-semibold uppercase text-slate-500">Bad sleep follow-up</p>
      <h2 className="mt-1 text-lg font-semibold text-slate-900">What affected your sleep?</h2>
    </div>
    <div className="flex flex-wrap gap-2">
      {sleepCauseOptions.map((cause) => (
        <button
          key={cause}
          type="button"
          className={
            selectedCauses.includes(cause)
              ? `${controlClass} border-sky-300 bg-sky-100 text-sky-900`
              : `${controlClass} border-slate-200 bg-white text-slate-700 hover:bg-slate-50`
          }
          onClick={() => onToggleCause(cause)}
        >
          {selectedCauses.includes(cause) ? <Check className="h-4 w-4" /> : null}
          {cause}
        </button>
      ))}
    </div>
    <div className="mt-4 flex flex-wrap gap-2">
      <button type="button" className={secondaryButtonClass} onClick={onSkip}>
        <X className="h-4 w-4" />
        Skip
      </button>
      <button type="button" className={primaryButtonClass} onClick={onSave}>
        <Save className="h-4 w-4" />
        Save causes
      </button>
    </div>
  </Modal>
);
