import { useEffect, useState, type FormEvent } from "react";
import { fromLocalInputValue } from "../lib/date";
import { sortLogs } from "../lib/logs";
import { deleteLog, listLogs, upsertLog } from "../lib/storage";
import type { LogEntry, SleepCause } from "../lib/types";

export type ToastState = { entry: LogEntry } | null;

export const useLogs = () => {
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState<ToastState>(null);
  const [editingLog, setEditingLog] = useState<LogEntry | null>(null);
  const [sleepFollowupLogId, setSleepFollowupLogId] = useState<string | null>(null);
  const [sleepCauseDraft, setSleepCauseDraft] = useState<SleepCause[]>([]);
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

  const closeSleepFollowup = () => {
    setSleepFollowupLogId(null);
    setSleepCauseDraft([]);
  };

  const saveQuickLog = async (entry: LogEntry, actionId: string) => {
    setPressedActionId(actionId);
    await saveEntry(entry);
    setToast({ entry });

    if (entry.type === "badSleep") {
      setSleepFollowupLogId(entry.id);
      setSleepCauseDraft(entry.sleepCauses ?? []);
    }
  };

  const undoToastLog = async () => {
    if (!toast) {
      return;
    }

    await deleteLog(toast.entry.id);
    setLogs((current) => current.filter((item) => item.id !== toast.entry.id));
    if (sleepFollowupLogId === toast.entry.id) {
      closeSleepFollowup();
    }
    setToast(null);
  };

  const deleteEntry = async (entryId: string) => {
    await deleteLog(entryId);
    setLogs((current) => current.filter((item) => item.id !== entryId));
    if (sleepFollowupLogId === entryId) {
      closeSleepFollowup();
    }
  };

  const openEditor = (entry: LogEntry) => {
    setEditingLog(entry);
    setToast(null);
  };

  const saveEdit = async (event: FormEvent<HTMLFormElement>) => {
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

  const toggleSleepCause = (cause: SleepCause) => {
    setSleepCauseDraft((current) =>
      current.includes(cause)
        ? current.filter((value) => value !== cause)
        : [...current, cause],
    );
  };

  const saveSleepCauses = async () => {
    if (!sleepFollowupLogId) {
      return;
    }

    const existing = logs.find((entry) => entry.id === sleepFollowupLogId);
    if (!existing) {
      return;
    }

    await saveEntry({ ...existing, sleepCauses: sleepCauseDraft });
    closeSleepFollowup();
  };

  return {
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
  };
};
