import type { ReactNode } from "react";

export const surfaceClass = "rounded-lg border border-slate-200 bg-white/90 shadow-sm";

export const controlClass =
  "inline-flex cursor-pointer items-center justify-center gap-2 rounded-md border px-3 py-2 text-sm font-medium shadow-sm transition duration-150 hover:-translate-y-0.5 hover:shadow active:translate-y-0 active:scale-[0.97] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-sky-100";

export const secondaryButtonClass =
  `${controlClass} border-slate-200 bg-white text-slate-700 hover:bg-slate-50`;

export const primaryButtonClass =
  `${controlClass} border-slate-900 bg-slate-900 text-white hover:bg-slate-800`;

export const inputClass =
  "w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-sky-300 focus:ring-4 focus:ring-sky-100";

export const Panel = ({ children, className = "" }: { children: ReactNode; className?: string }) => (
  <section className={`${surfaceClass} p-4 ${className}`}>{children}</section>
);

export const Modal = ({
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
