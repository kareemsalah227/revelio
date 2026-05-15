import { Activity, Check, Moon, Salad, ShieldCheck, Sparkles, type LucideIcon } from "lucide-react";
import type { LogEntry } from "../lib/types";

export type QuickAction = {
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

const foodAction: QuickAction = {
  id: "food",
  title: "Log Food",
  description: "Food note.",
  icon: Salad,
  tone: "border-lime-200 bg-lime-50 text-lime-950",
  entry: { type: "food" },
};

export const HomeView = ({
  pressedActionId,
  onQuickLog,
  onOpenFood,
}: {
  pressedActionId: string | null;
  onQuickLog: (action: QuickAction) => void;
  onOpenFood: () => void;
}) => (
  <section className="grid grid-cols-2 gap-3">
    {quickActions.map((action) => (
      <QuickLogButton
        key={action.id}
        action={action}
        pressed={pressedActionId === action.id}
        onClick={() => onQuickLog(action)}
      />
    ))}

    <QuickLogButton
      action={foodAction}
      pressed={pressedActionId === foodAction.id}
      onClick={onOpenFood}
    />
  </section>
);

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
      className={`relative min-h-28 cursor-pointer rounded-lg border p-3 text-left shadow-sm transition duration-150 hover:-translate-y-0.5 hover:shadow active:translate-y-0 active:scale-[0.97] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-sky-100 ${action.tone} ${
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
