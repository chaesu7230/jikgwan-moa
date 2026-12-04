import type { ReactNode } from "react";

export const input = "mt-1 min-h-11 w-full rounded-xl border border-stone-300 bg-white px-3 text-sm focus:border-emerald-700 focus:outline-none";
export const danger = "inline-flex min-h-11 items-center justify-center rounded-xl border border-red-200 bg-white px-4 py-2 text-sm font-semibold text-red-700 hover:border-red-500 disabled:cursor-not-allowed disabled:opacity-45";

// 입력 칸: 라벨은 위, 도움말은 아래.
export function Field({ label, hint, wide, children }: { label: string; hint?: string; wide?: boolean; children: ReactNode }) {
  return <label className={`block text-sm font-semibold ${wide ? "sm:col-span-2" : ""}`}>
    {label}
    {children}
    {hint && <span className="mt-1 block text-xs font-normal text-stone-500">{hint}</span>}
  </label>;
}

export function Status({ error, message }: { error?: string; message?: string }) {
  if (error) return <p role="alert" className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-800 ring-1 ring-red-200">{error}</p>;
  if (message) return <p role="status" className="rounded-xl bg-emerald-50 px-3 py-2 text-sm text-emerald-900 ring-1 ring-emerald-200">{message}</p>;
  return null;
}

// 폼 값(문자열)을 API 값으로: 빈 칸은 null.
export const blankToNull = (value: string) => (value.trim() ? value.trim() : null);
