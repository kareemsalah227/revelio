import type { ChangeEvent } from "react";
import { Download, Upload } from "lucide-react";
import { formatDateOnly, formatTimeOnly, formatTimestamp, relativeDayLabel } from "../lib/date";
import { getLogTitle } from "../lib/logs";
import type { LogEntry } from "../lib/types";
import { Panel, secondaryButtonClass } from "./ui";

export type InsightCounts = {
  bowelMovements: number;
  diarrheaRate: number;
  nauseaCount: number;
  acneCount: number;
  badSleepCount: number;
};

export type TriggerWindow = {
  symptom: LogEntry;
  foods: LogEntry[];
};

export const InsightsView = ({
  counts,
  foodsYesterday,
  foodsTwoDaysAgo,
  recentTriggerWindows,
  importMessage,
  onExport,
  onImport,
}: {
  counts: InsightCounts;
  foodsYesterday: LogEntry[];
  foodsTwoDaysAgo: LogEntry[];
  recentTriggerWindows: TriggerWindow[];
  importMessage: string | null;
  onExport: () => void;
  onImport: (event: ChangeEvent<HTMLInputElement>) => void;
}) => (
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
        <button className={secondaryButtonClass} type="button" onClick={onExport}>
          <Download className="h-4 w-4" />
          Export CSV
        </button>
        <label className={`${secondaryButtonClass} relative overflow-hidden`}>
          <Upload className="h-4 w-4" />
          Import CSV
          <input
            type="file"
            accept=".csv,text/csv"
            onChange={onImport}
            className="absolute inset-0 cursor-pointer opacity-0"
          />
        </label>
      </div>
    </Panel>
  </section>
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
