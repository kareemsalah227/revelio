import { Save, X } from "lucide-react";
import { inputClass, Modal, primaryButtonClass, secondaryButtonClass } from "./ui";

export const FoodModal = ({
  foodDraft,
  onChangeFoodDraft,
  onClose,
  onCancel,
  onSave,
}: {
  foodDraft: string;
  onChangeFoodDraft: (value: string) => void;
  onClose: () => void;
  onCancel: () => void;
  onSave: () => void;
}) => (
  <Modal>
    <div className="mb-4 flex items-start justify-between gap-4">
      <div>
        <p className="text-xs font-semibold uppercase text-slate-500">Food log</p>
        <h2 className="mt-1 text-lg font-semibold text-slate-900">Dictate, correct, save.</h2>
      </div>
      <button type="button" className={secondaryButtonClass} onClick={onClose}>
        <X className="h-4 w-4" />
        Close
      </button>
    </div>
    <textarea
      className={`${inputClass} min-h-40 resize-y`}
      placeholder="Use the iPhone keyboard microphone, then edit if needed."
      value={foodDraft}
      onChange={(event) => onChangeFoodDraft(event.target.value)}
    />
    <div className="mt-4 flex flex-wrap gap-2">
      <button type="button" className={secondaryButtonClass} onClick={onCancel}>
        <X className="h-4 w-4" />
        Cancel
      </button>
      <button type="button" className={primaryButtonClass} onClick={onSave}>
        <Save className="h-4 w-4" />
        Save Food
      </button>
    </div>
  </Modal>
);
