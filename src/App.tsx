import { useMemo, useState, type ChangeEvent } from "react";
import { Analytics } from "@vercel/analytics/react";
import { ShieldCheck } from "lucide-react";
import { EditLogModal } from "./components/EditLogModal";
import { FoodModal } from "./components/FoodModal";
import { HomeView, type QuickAction } from "./components/HomeView";
import { HistoryView } from "./components/HistoryView";
import { InsightsView, type InsightCounts, type TriggerWindow } from "./components/InsightsView";
import { SleepCauseModal } from "./components/SleepCauseModal";
import { Toast } from "./components/Toast";
import { controlClass } from "./components/ui";
import { exportLogsToCsv, importLogsFromCsv } from "./lib/csv";
import { filterFoodByDaysAgo, isWithinPreviousHours } from "./lib/date";
import { createLog, sortLogs } from "./lib/logs";
import { replaceAllLogs } from "./lib/storage";
import { useLogs } from "./hooks/useLogs";
import { beforeSendAnalytics } from "./lib/vercel-analytics";

type View = "home" | "history" | "insights";

const App = () => {
  const [view, setView] = useState<View>("home");
  const [foodDraft, setFoodDraft] = useState("");
  const [foodEditorOpen, setFoodEditorOpen] = useState(false);
  const [importMessage, setImportMessage] = useState<string | null>(null);
  const {
    logs,
    loading,
    toast,
    editingLog,
    sleepFollowupLogId,
    sleepCauseDraft,
    pressedActionId,
    setLogs,
    setEditingLog,
    saveQuickLog,
    undoToastLog,
    deleteEntry,
    openEditor,
    saveEdit,
    closeSleepFollowup,
    toggleSleepCause,
    saveSleepCauses,
  } = useLogs();

  const handleHomeQuickLog = (action: QuickAction) => {
    void saveQuickLog(createLog(action.entry), action.id);
  };

  const handleSaveFood = async () => {
    const trimmed = foodDraft.trim();
    if (!trimmed) {
      return;
    }

    await saveQuickLog(createLog({ type: "food", foodText: trimmed }), "food");
    setFoodDraft("");
    setFoodEditorOpen(false);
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

  const counts = useMemo<InsightCounts>(() => {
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

  const recentTriggerWindows = useMemo<TriggerWindow[]>(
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
            <h1 className="mt-1 text-2xl font-semibold text-slate-900">Revelio</h1>
            <p className="text-sm font-semibold text-slate-500">
              Symptom tracker - <a href="/about.html">How to use?</a>
            </p>
          </div>
          <span className="inline-flex items-center gap-2 rounded-md border border-emerald-200 bg-emerald-50 px-2.5 py-1.5 text-xs font-medium text-emerald-700">
            <ShieldCheck className="h-3.5 w-3.5" />
            Local data only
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
            <HomeView
              pressedActionId={pressedActionId}
              onQuickLog={handleHomeQuickLog}
              onOpenFood={() => setFoodEditorOpen(true)}
            />
          ) : null}

          {view === "history" ? (
            <HistoryView
              loading={loading}
              logs={logs}
              onEdit={openEditor}
              onDelete={(entryId) => void deleteEntry(entryId)}
            />
          ) : null}

          {view === "insights" ? (
            <InsightsView
              counts={counts}
              foodsYesterday={foodsYesterday}
              foodsTwoDaysAgo={foodsTwoDaysAgo}
              recentTriggerWindows={recentTriggerWindows}
              importMessage={importMessage}
              onExport={triggerCsvDownload}
              onImport={handleImport}
            />
          ) : null}
        </main>

        <footer className="mt-6 space-y-2 pb-3 text-center text-sm text-slate-500">
          <p>
            Created by <a href="https://kareemo.dev/">Kareem</a>.
          </p>
          <p>
            <a href="/about.html">About</a> · <a href="/privacy.html">Privacy policy</a>
          </p>
        </footer>

        <Analytics beforeSend={beforeSendAnalytics} />

        {toast ? (
          <Toast
            entry={toast.entry}
            onUndo={() => void undoToastLog()}
            onEdit={() => openEditor(toast.entry)}
          />
        ) : null}

        {foodEditorOpen ? (
          <FoodModal
            foodDraft={foodDraft}
            onChangeFoodDraft={setFoodDraft}
            onClose={() => setFoodEditorOpen(false)}
            onCancel={() => {
              setFoodDraft("");
              setFoodEditorOpen(false);
            }}
            onSave={() => void handleSaveFood()}
          />
        ) : null}

        {editingLog ? (
          <EditLogModal
            entry={editingLog}
            onClose={() => setEditingLog(null)}
            onSubmit={(event) => void saveEdit(event)}
          />
        ) : null}

        {sleepFollowupLogId ? (
          <SleepCauseModal
            selectedCauses={sleepCauseDraft}
            onToggleCause={toggleSleepCause}
            onSkip={closeSleepFollowup}
            onSave={() => void saveSleepCauses()}
          />
        ) : null}
      </div>
    </div>
  );
};

export default App;
