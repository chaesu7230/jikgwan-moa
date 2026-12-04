import { Fragment, useState, type FormEvent } from "react";
import { primary, secondary } from "../planner/Steps";
import { danger, Field, input } from "./ui";

export type FieldSpec = {
  key: string; label: string; hint?: string; required?: boolean; wide?: boolean; maxLength?: number;
  /** 이 칸 앞에 묶음 제목을 넣는다. */
  heading?: string;
  type?: "text" | "textarea" | "url" | "number" | "color" | "select";
  options?: { value: string; label: string }[];
};
export type Values = Record<string, string>;

// 값 객체(숫자·null 포함)를 폼 문자열로, 폼 문자열을 API 값으로 바꾼다.
export const toValues = (row: Record<string, unknown>, fields: FieldSpec[]): Values =>
  Object.fromEntries(fields.map((f) => [f.key, row[f.key] === null || row[f.key] === undefined ? "" : String(row[f.key])]));
export const fromValues = (values: Values, fields: FieldSpec[]) => Object.fromEntries(fields.map((f) => {
  const value = values[f.key]?.trim() ?? "";
  if (f.type === "number") return [f.key, value === "" ? null : Number(value)];
  return [f.key, value === "" ? null : value];
}));

// 설정(fields)대로 입력 칸을 그리는 폼. 저장·삭제 중에는 버튼을 막는다.
export function RecordForm({ fields, initial, submitLabel, onSubmit, onCancel, onDelete, busy }: {
  fields: FieldSpec[]; initial: Values; submitLabel: string; busy: boolean;
  onSubmit: (values: Values) => Promise<boolean>; onCancel?: () => void; onDelete?: () => void;
}) {
  const [values, setValues] = useState(initial);
  const set = (key: string, value: string) => setValues((v) => ({ ...v, [key]: value }));
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (await onSubmit(values) && !onCancel) setValues(initial);
  };
  return <form onSubmit={submit} className="grid gap-3 sm:grid-cols-2">
    {fields.map((f) => {
      const common = { id: undefined, value: values[f.key] ?? "", required: f.required, maxLength: f.maxLength,
        onChange: (e: { target: { value: string } }) => set(f.key, e.target.value) };
      return <Fragment key={f.key}>
      {f.heading && <h4 className="mt-2 border-t border-stone-200 pt-4 font-bold sm:col-span-2">{f.heading}</h4>}
      <Field label={f.required ? `${f.label} *` : f.label} hint={f.hint} wide={f.wide || f.type === "textarea"}>
        {f.type === "textarea" ? <textarea {...common} rows={3} className={`${input} py-2`} />
          : f.type === "select" ? <select {...common} className={input}>{f.options?.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}</select>
          : f.type === "color" ? <span className="mt-1 flex gap-2">
              <input type="color" aria-label={`${f.label} 고르기`} value={/^#[0-9a-f]{6}$/i.test(values[f.key] ?? "") ? values[f.key] : "#000000"}
                onChange={(e) => set(f.key, e.target.value)} className="h-11 w-14 shrink-0 cursor-pointer rounded-xl border border-stone-300 bg-white p-1" />
              <input {...common} pattern="#[0-9a-fA-F]{6}" placeholder="#0b5d3b" className={`${input} mt-0`} />
            </span>
          : <input {...common} type={f.type === "number" ? "number" : f.type === "url" ? "url" : "text"} min={f.type === "number" ? 0 : undefined} className={input} />}
      </Field>
      </Fragment>;
    })}
    <div className="flex flex-wrap gap-2 sm:col-span-2">
      <button type="submit" className={primary} disabled={busy}>{busy ? "처리 중…" : submitLabel}</button>
      {onCancel && <button type="button" className={secondary} disabled={busy} onClick={onCancel}>취소</button>}
      {onDelete && <button type="button" className={`${danger} ml-auto`} disabled={busy} onClick={onDelete}>삭제</button>}
    </div>
  </form>;
}
