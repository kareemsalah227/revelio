import { useEffect, useMemo, useState, type ChangeEvent, type FormEvent, type ReactNode } from "react";
import { Analytics } from "@vercel/analytics/react";
import {
  Activity,
  Check,
  Download,
  Edit3,
  Moon,
  Salad,
  Save,
  ShieldCheck,
  Sparkles,
  Trash2,
  Undo2,
  Upload,
  X,
  type LucideIcon,
} from "lucide-react";
import { exportLogsToCsv, importLogsFromCsv } from "./lib/csv";
import {
  filterFoodByDaysAgo,
  formatDateOnly,
  formatTimeOnly,
  formatTimestamp,
  fromLocalInputValue,
  isWithinPreviousHours,
  relativeDayLabel,
  toLocalInputValue,
} from "./lib/date";
import { createLog, getLogTitle, sortLogs } from "./lib/logs";
import { deleteLog, listLogs, replaceAllLogs, upsertLog } from "./lib/storage";
import { sleepCauseOptions, type LogEntry, type SleepCause } from "./lib/types";
import { beforeSendAnalytics } from "./lib/vercel-analytics";

type View = "home" | "history" | "insights";
type ToastState = { entry: LogEntry } | null;

type QuickAction = {
  id: string;
  title: string;
  description: string;
  icon: LucideIcon;
  tone: string;
  entry: Partial<LogEntry>;
};

const quickActions: QuickAction[] = [
  {
    id: "diarrhea-yes",
    title: "Diarrhea",
    description: "Bowel movement with diarrhea.",
    icon: Activity,
    tone: "border-rose-200 bg-rose-50 text-rose-900",
    entry: { type: "bowelMovement", bowelMovement: "yes" },
  },
  {
    id: "diarrhea-no",
    title: "No Diarrhea",
    description: "Bowel movement without diarrhea.",
    icon: ShieldCheck,
    tone: "border-emerald-200 bg-emerald-50 text-emerald-900",
    entry: { type: "bowelMovement", bowelMovement: "no" },
  },
  {
    id: "nausea",
    title: "Nausea",
    description: "Nausea happened.",
    icon: Sparkles,
    tone: "border-amber-200 bg-amber-50 text-amber-950",
    entry: { type: "nausea" },
  },
  {
    id: "acne",
    title: "Acne Flare",
    description: "Acne flare happened.",
    icon: Activity,
    tone: "border-orange-200 bg-orange-50 text-orange-950",
    entry: { type: "acneFlare" },
  },
  {
    id: "sleep",
    title: "Bad Sleep",
    description: "Bad sleep night.",
    icon: Moon,
    tone: "border-sky-200 bg-sky-50 text-sky-950",
    entry: { type: "badSleep" },
  },
];

const surfaceClass = "rounded-lg border border-slate-200 bg-white/90 shadow-sm";
const controlClass =
  "inline-flex items-center justify-center gap-2 rounded-md border px-3 py-2 text-sm font-medium shadow-sm transition duration-150 hover:-translate-y-0.5 hover:shadow active:translate-y-0 active:scale-[0.97] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-sky-100";
const secondaryButtonClass = `${controlClass} border-slate-200 bg-white text-slate-700 hover:bg-slate-50`;
const primaryButtonClass = `${controlClass} border-slate-900 bg-slate-900 text-white hover:bg-slate-800`;
const inputClass =
  "w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-sky-300 focus:ring-4 focus:ring-sky-100";

const App = () => {
  const [view, setView] = useState<View>("home");
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState<ToastState>(null);
  const [foodDraft, setFoodDraft] = useState("");
  const [foodEditorOpen, setFoodEditorOpen] = useState(false);
  const [editingLog, setEditingLog] = useState<LogEntry | null>(null);
  const [sleepFollowupLogId, setSleepFollowupLogId] = useState<string | null>(null);
  const [sleepCauseDraft, setSleepCauseDraft] = useState<SleepCause[]>([]);
  const [importMessage, setImportMessage] = useState<string | null>(null);
  const [pressedActionId, setPressedActionId] = useState<string | null>(null);

  useEffect(() => {
    listLogs()
      .then(setLogs)
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (!toast) {
      return undefined;
    }

    const timer = window.setTimeout(() => setToast(null), 5000);
    return () => window.clearTimeout(timer);
  }, [toast]);

  useEffect(() => {
    if (!pressedActionId) {
      return undefined;
    }

    const timer = window.setTimeout(() => setPressedActionId(null), 550);
    return () => window.clearTimeout(timer);
  }, [pressedActionId]);

  const saveEntry = async (entry: LogEntry) => {
    await upsertLog(entry);
    setLogs((current) => sortLogs([entry, ...current.filter((item) => item.id !== entry.id)]));
  };

  const handleQuickLog = async (entry: LogEntry, actionId: string) => {
    setPressedActionId(actionId);
    await saveEntry(entry);
    setToast({ entry });

    if (entry.type === "badSleep") {
      setSleepFollowupLogId(entry.id);
      setSleepCauseDraft(entry.sleepCauses ?? []);
    }
  };

  const handleUndo = async () => {
    if (!toast) {
      return;
    }

    await deleteLog(toast.entry.id);
    setLogs((current) => current.filter((item) => item.id !== toast.entry.id));
    if (sleepFollowupLogId === toast.entry.id) {
      setSleepFollowupLogId(null);
      setSleepCauseDraft([]);
    }
    setToast(null);
  };

  const handleDelete = async (entryId: string) => {
    await deleteLog(entryId);
    setLogs((current) => current.filter((item) => item.id !== entryId));
    if (sleepFollowupLogId === entryId) {
      setSleepFollowupLogId(null);
      setSleepCauseDraft([]);
    }
  };

  const handleSaveFood = async () => {
    const trimmed = foodDraft.trim();
    if (!trimmed) {
      return;
    }

    await handleQuickLog(createLog({ type: "food", foodText: trimmed }), "food");
    setFoodDraft("");
    setFoodEditorOpen(false);
  };

  const handleOpenEditor = (entry: LogEntry) => {
    setEditingLog(entry);
    setToast(null);
  };

  const handleSaveEdit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!editingLog) {
      return;
    }

    const form = new FormData(event.currentTarget);
    const timestamp = form.get("timestamp");
    const foodText = form.get("foodText");
    const bowelMovement = form.get("bowelMovement");
    const sleepCauses = form.getAll("sleepCauses") as SleepCause[];

    const updated: LogEntry = {
      ...editingLog,
      timestamp:
        typeof timestamp === "string" && timestamp
          ? fromLocalInputValue(timestamp)
          : editingLog.timestamp,
      foodText:
        typeof foodText === "string" && foodText.trim()
          ? foodText.trim()
          : editingLog.type === "food"
            ? undefined
            : editingLog.foodText,
      bowelMovement:
        typeof bowelMovement === "string" && (bowelMovement === "yes" || bowelMovement === "no")
          ? bowelMovement
          : editingLog.bowelMovement,
      sleepCauses: editingLog.type === "badSleep" ? sleepCauses : editingLog.sleepCauses,
    };

    await saveEntry(updated);
    setEditingLog(null);
  };

  const handleSleepCauseToggle = (cause: SleepCause) => {
    setSleepCauseDraft((current) =>
      current.includes(cause)
        ? current.filter((value) => value !== cause)
        : [...current, cause],
    );
  };

  const handleSaveSleepCauses = async () => {
    if (!sleepFollowupLogId) {
      return;
    }

    const existing = logs.find((entry) => entry.id === sleepFollowupLogId);
    if (!existing) {
      return;
    }

    await saveEntry({ ...existing, sleepCauses: sleepCauseDraft });
    setSleepFollowupLogId(null);
    setSleepCauseDraft([]);
  };

  const triggerCsvDownload = () => {
    const csv = exportLogsToCsv(sortLogs(logs));
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `revelio-export-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleImport = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) {
      return;
    }

    const content = await file.text();
    const imported = sortLogs(importLogsFromCsv(content));
    await replaceAllLogs(imported);
    setLogs(imported);
    setImportMessage(`Imported ${imported.length} log${imported.length === 1 ? "" : "s"}.`);
    event.target.value = "";
  };

  const counts = useMemo(() => {
    const bowelLogs = logs.filter((entry) => entry.type === "bowelMovement");
    const diarrheaCount = bowelLogs.filter((entry) => entry.bowelMovement === "yes").length;

    return {
      bowelMovements: bowelLogs.length,
      diarrheaRate:
        bowelLogs.length > 0 ? Math.round((diarrheaCount / bowelLogs.length) * 100) : 0,
      nauseaCount: logs.filter((entry) => entry.type === "nausea").length,
      acneCount: logs.filter((entry) => entry.type === "acneFlare").length,
      badSleepCount: logs.filter((entry) => entry.type === "badSleep").length,
    };
  }, [logs]);

  const foodsYesterday = useMemo(() => filterFoodByDaysAgo(logs, 1), [logs]);
  const foodsTwoDaysAgo = useMemo(() => filterFoodByDaysAgo(logs, 2), [logs]);

  const recentTriggerWindows = useMemo(
    () =>
      logs
        .filter((entry) =>
          entry.type === "nausea" ||
          entry.type === "acneFlare" ||
          entry.type === "badSleep" ||
          (entry.type === "bowelMovement" && entry.bowelMovement === "yes"),
        )
        .slice(0, 6)
        .map((entry) => ({
          symptom: entry,
          foods: logs.filter(
            (food) =>
              food.type === "food" &&
              isWithinPreviousHours(entry.timestamp, food.timestamp, 72),
          ),
        })),
    [logs],
  );

  return (
    <div className="min-h-screen bg-transparent">
      <div className="mx-auto flex min-h-screen w-full max-w-5xl flex-col px-4 pb-8 pt-4 sm:px-6">
        <header className="mb-4 flex items-start justify-between gap-4">
          <div>
            <p className="text-sm font-semibold text-slate-500">Revelio</p>
            <h1 className="mt-1 text-2xl font-semibold text-slate-900">Symptom tracker</h1>
          </div>
          <span className="inline-flex items-center gap-2 rounded-md border border-emerald-200 bg-emerald-50 px-2.5 py-1.5 text-xs font-medium text-emerald-700">
            <ShieldCheck className="h-3.5 w-3.5" />
            Local-first
          </span>
        </header>

        <nav className="mb-4 grid grid-cols-3 gap-2 rounded-lg border border-slate-200 bg-white/80 p-1.5 shadow-sm">
          {(["home", "history", "insights"] as const).map((item) => (
            <button
              key={item}
              className={
                view === item
                  ? `${controlClass} border-slate-900 bg-slate-900 px-2 py-2 capitalize text-white`
                  : `${controlClass} border-transparent bg-transparent px-2 py-2 capitalize text-slate-600 shadow-none hover:bg-slate-50`
              }
              type="button"
              onClick={() => setView(item)}
            >
              {item}
            </button>
          ))}
        </nav>

        <main className="flex-1">
          {view === "home" ? (
            <section className="grid grid-cols-2 gap-3">
              {quickActions.map((action) => (
                <QuickLogButton
                  key={action.id}
                  action={action}
                  pressed={pressedActionId === action.id}
                  onClick={() => void handleQuickLog(createLog(action.entry), action.id)}
                />
              ))}

              <QuickLogButton
                action={{
                  id: "food",
                  title: "Log Food",
                  description: "Food note.",
                  icon: Salad,
                  tone: "border-lime-200 bg-lime-50 text-lime-950",
                  entry: { type: "food" },
                }}
                pressed={pressedActionId === "food"}
                onClick={() => setFoodEditorOpen(true)}
              />
            </section>
          ) : null}

          {view === "history" ? (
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
                  onEdit={() => handleOpenEditor(entry)}
                  onDelete={() => void handleDelete(entry.id)}
                />
              ))}
            </section>
          ) : null}

          {view === "insights" ? (
            <section className="space-y-3">
              <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
                <StatCard label="Bowel movements" value={counts.bowelMovements} detail={`${counts.diarrheaRate}% diarrhea`} />
                <StatCard label="Nausea" value={counts.nauseaCount} detail="Logged occurrences" />
                <StatCard label="Acne flare" value={counts.acneCount} detail="Logged occurrences" />
                <StatCard label="Bad sleep" value={counts.badSleepCount} detail="Logged nights" />
              </div>

              <div className="grid gap-3 lg:grid-cols-2">
                <FoodList title={relativeDayLabel(1)} entries={foodsYesterday} />
                <FoodList title={relativeDayLabel(2)} entries={foodsTwoDaysAgo} />
              </div>

              <Panel>
                <p className="text-xs font-semibold uppercase text-slate-500">72-hour lookback</p>
                <h3 className="mt-1 text-base font-semibold text-slate-900">Recent symptom windows</h3>
                {recentTriggerWindows.length === 0 ? (
                  <p className="mt-3 text-sm text-slate-500">No symptom windows yet.</p>
                ) : null}
                {recentTriggerWindows.map(({ symptom, foods }) => (
                  <div
                    key={symptom.id}
                    className="mt-4 border-t border-slate-100 pt-4 first:mt-3 first:border-t-0 first:pt-0"
                  >
                    <p className="text-sm font-semibold text-slate-900">{getLogTitle(symptom)}</p>
                    <p className="mt-1 text-sm text-slate-500">
                      {formatDateOnly(symptom.timestamp)} at {formatTimeOnly(symptom.timestamp)}
                    </p>
                    {foods.length === 0 ? (
                      <p className="mt-2 text-sm text-slate-500">No food logs found.</p>
                    ) : (
                      foods.map((food) => <FoodLine key={food.id} entry={food} />)
                    )}
                  </div>
                ))}
              </Panel>

              <Panel>
                <p className="text-xs font-semibold uppercase text-slate-500">Backup</p>
                <h3 className="mt-1 text-base font-semibold text-slate-900">Import or export logs</h3>
                {importMessage ? (
                  <p className="mt-3 rounded-md bg-emerald-50 px-3 py-2 text-sm text-emerald-700">
                    {importMessage}
                  </p>
                ) : null}
                <div className="mt-4 flex flex-wrap gap-2">
                  <button className={secondaryButtonClass} type="button" onClick={triggerCsvDownload}>
                    <Download className="h-4 w-4" />
                    Export CSV
                  </button>
                  <label className={`${secondaryButtonClass} relative overflow-hidden`}>
                    <Upload className="h-4 w-4" />
                    Import CSV
                    <input
                      type="file"
                      accept=".csv,text/csv"
                      onChange={handleImport}
                      className="absolute inset-0 cursor-pointer opacity-0"
                    />
                  </label>
                </div>
              </Panel>
            </section>
          ) : null}
        </main>

        <footer className="mt-6 space-y-2 pb-3 text-center text-sm text-slate-500">
          <p>
            Created by <a href="https://kareemo.dev/">Kareem</a>.
          </p>
          <p>
            Privacy policy: <a href="/privacy.html">view details</a>.
          </p>
        </footer>

        <Analytics beforeSend={beforeSendAnalytics} />

        {toast ? (
          <div className="fixed inset-x-4 bottom-4 z-40 flex items-center justify-between gap-3 rounded-lg border border-slate-200 bg-white/95 p-3 shadow-lg backdrop-blur sm:left-1/2 sm:right-auto sm:w-[min(92vw,34rem)] sm:-translate-x-1/2">
            <div>
              <p className="text-sm font-semibold text-slate-900">{getLogTitle(toast.entry)} saved.</p>
              <p className="mt-1 text-xs text-slate-500">{formatTimestamp(toast.entry.timestamp)}</p>
            </div>
            <div className="flex gap-2">
              <button type="button" className={secondaryButtonClass} onClick={() => void handleUndo()}>
                <Undo2 className="h-4 w-4" />
                Undo
              </button>
              <button type="button" className={secondaryButtonClass} onClick={() => handleOpenEditor(toast.entry)}>
                <Edit3 className="h-4 w-4" />
                Edit
              </button>
            </div>
          </div>
        ) : null}

        {foodEditorOpen ? (
          <Modal>
            <div className="mb-4 flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase text-slate-500">Food log</p>
                <h2 className="mt-1 text-lg font-semibold text-slate-900">Dictate, correct, save.</h2>
              </div>
              <button type="button" className={secondaryButtonClass} onClick={() => setFoodEditorOpen(false)}>
                <X className="h-4 w-4" />
                Close
              </button>
            </div>
            <textarea
              className={`${inputClass} min-h-40 resize-y`}
              placeholder="Use the iPhone keyboard microphone, then edit if needed."
              value={foodDraft}
              onChange={(event) => setFoodDraft(event.target.value)}
            />
            <div className="mt-4 flex flex-wrap gap-2">
              <button
                type="button"
                className={secondaryButtonClass}
                onClick={() => {
                  setFoodDraft("");
                  setFoodEditorOpen(false);
                }}
              >
                <X className="h-4 w-4" />
                Cancel
              </button>
              <button type="button" className={primaryButtonClass} onClick={() => void handleSaveFood()}>
                <Save className="h-4 w-4" />
                Save Food
              </button>
            </div>
          </Modal>
        ) : null}

        {editingLog ? (
          <Modal>
            <form onSubmit={(event) => void handleSaveEdit(event)}>
              <div className="mb-4 flex items-start justify-between gap-4">
                <div>
                  <p className="text-xs font-semibold uppercase text-slate-500">Edit log</p>
                  <h2 className="mt-1 text-lg font-semibold text-slate-900">{getLogTitle(editingLog)}</h2>
                </div>
                <button type="button" className={secondaryButtonClass} onClick={() => setEditingLog(null)}>
                  <X className="h-4 w-4" />
                  Close
                </button>
              </div>
              <label className="mb-4 grid gap-2">
                <span className="text-sm font-medium text-slate-700">Date and time</span>
                <input
                  name="timestamp"
                  type="datetime-local"
                  defaultValue={toLocalInputValue(editingLog.timestamp)}
                  required
                  className={inputClass}
                />
              </label>
              {editingLog.type === "bowelMovement" ? (
                <label className="mb-4 grid gap-2">
                  <span className="text-sm font-medium text-slate-700">Diarrhea?</span>
                  <select
                    name="bowelMovement"
                    defaultValue={editingLog.bowelMovement ?? "no"}
                    className={inputClass}
                  >
                    <option value="yes">Yes</option>
                    <option value="no">No</option>
                  </select>
                </label>
              ) : null}
              {editingLog.type === "food" ? (
                <label className="mb-4 grid gap-2">
                  <span className="text-sm font-medium text-slate-700">Food text</span>
                  <textarea
                    name="foodText"
                    className={`${inputClass} min-h-40 resize-y`}
                    defaultValue={editingLog.foodText ?? ""}
                  />
                </label>
              ) : null}
              {editingLog.type === "badSleep" ? (
                <fieldset className="mb-4 rounded-lg border border-slate-200 bg-slate-50/80 p-3">
                  <legend className="px-1 text-sm font-medium text-slate-700">Bad sleep causes</legend>
                  <div className="mt-2 grid gap-1">
                    {sleepCauseOptions.map((cause) => (
                      <label key={cause} className="flex items-center gap-3 rounded-md px-2 py-2 text-sm text-slate-700">
                        <input
                          type="checkbox"
                          name="sleepCauses"
                          value={cause}
                          defaultChecked={editingLog.sleepCauses?.includes(cause) ?? false}
                          className="h-4 w-4 rounded border-slate-300 text-slate-900 focus:ring-sky-200"
                        />
                        <span>{cause}</span>
                      </label>
                    ))}
                  </div>
                </fieldset>
              ) : null}
              <div className="flex flex-wrap gap-2">
                <button type="button" className={secondaryButtonClass} onClick={() => setEditingLog(null)}>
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
        ) : null}

        {sleepFollowupLogId ? (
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
                    sleepCauseDraft.includes(cause)
                      ? `${controlClass} border-sky-300 bg-sky-100 text-sky-900`
                      : `${controlClass} border-slate-200 bg-white text-slate-700 hover:bg-slate-50`
                  }
                  onClick={() => handleSleepCauseToggle(cause)}
                >
                  {sleepCauseDraft.includes(cause) ? <Check className="h-4 w-4" /> : null}
                  {cause}
                </button>
              ))}
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              <button
                type="button"
                className={secondaryButtonClass}
                onClick={() => {
                  setSleepFollowupLogId(null);
                  setSleepCauseDraft([]);
                }}
              >
                <X className="h-4 w-4" />
                Skip
              </button>
              <button type="button" className={primaryButtonClass} onClick={() => void handleSaveSleepCauses()}>
                <Save className="h-4 w-4" />
                Save causes
              </button>
            </div>
          </Modal>
        ) : null}
      </div>
    </div>
  );
};

const QuickLogButton = ({
  action,
  pressed,
  onClick,
}: {
  action: QuickAction;
  pressed: boolean;
  onClick: () => void;
}) => {
  const Icon = action.icon;

  return (
    <button
      type="button"
      className={`relative min-h-28 rounded-lg border p-3 text-left shadow-sm transition duration-150 hover:-translate-y-0.5 hover:shadow active:translate-y-0 active:scale-[0.97] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-sky-100 ${action.tone} ${
        pressed ? "scale-[0.98] ring-4 ring-emerald-100" : ""
      }`}
      onClick={onClick}
    >
      <span className="mb-3 flex items-center justify-between gap-2">
        <Icon className="h-5 w-5" />
        <span
          className={`grid h-6 w-6 place-items-center rounded-full bg-white/80 transition ${
            pressed ? "scale-100 opacity-100" : "scale-75 opacity-0"
          }`}
        >
          <Check className="h-4 w-4 text-emerald-700" />
        </span>
      </span>
      <span className="block text-base font-semibold leading-tight">{action.title}</span>
      <span className="mt-1 block text-xs leading-5 opacity-75">{action.description}</span>
    </button>
  );
};

const Panel = ({ children, className = "" }: { children: ReactNode; className?: string }) => (
  <section className={`${surfaceClass} p-4 ${className}`}>{children}</section>
);

const Modal = ({
  children,
  maxWidth = "max-w-2xl",
}: {
  children: ReactNode;
  maxWidth?: string;
}) => (
  <div className="fixed inset-0 z-50 grid place-items-end bg-slate-900/15 p-3 backdrop-blur-sm sm:place-items-center">
    <section className={`${surfaceClass} w-full ${maxWidth} p-4 sm:p-5`}>{children}</section>
  </div>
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

const StatCard = ({ label, value, detail }: { label: string; value: number; detail: string }) => (
  <Panel>
    <p className="text-xs font-semibold uppercase text-slate-500">{label}</p>
    <h2 className="mt-2 text-3xl font-semibold text-slate-900">{value}</h2>
    <p className="mt-1 text-sm text-slate-500">{detail}</p>
  </Panel>
);

const FoodList = ({ title, entries }: { title: string; entries: LogEntry[] }) => (
  <Panel>
    <p className="text-xs font-semibold uppercase text-slate-500">{title}</p>
    <h3 className="mt-1 text-base font-semibold text-slate-900">Food logs</h3>
    {entries.length === 0 ? <p className="mt-3 text-sm text-slate-500">No food logs.</p> : null}
    {entries.map((entry) => (
      <FoodLine key={entry.id} entry={entry} />
    ))}
  </Panel>
);

const FoodLine = ({ entry }: { entry: LogEntry }) => (
  <p className="mt-3 text-sm leading-6 text-slate-700">
    <strong className="font-semibold text-slate-900">{formatTimestamp(entry.timestamp)}</strong>{" "}
    {entry.foodText}
  </p>
);

export default App;
