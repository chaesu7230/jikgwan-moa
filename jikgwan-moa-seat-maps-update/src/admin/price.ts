import { rangeLabel } from "../planner/recommend";
import type { FieldSpec, Values } from "./RecordForm";

// 좌석 요금(zones.price) 입력 칸. 금액은 원 단위 정수.
export type Price = {
  individual?: [number, number]; groups?: Record<string, [number, number]>; published?: [number, number];
  note?: string; limited?: boolean; source: string; basis: string; season: number;
};

export const priceFields: FieldSpec[] = [
  { key: "price_min", label: "1인 요금 최소(원)", type: "number", hint: "예: 22000" },
  { key: "price_max", label: "1인 요금 최대(원)", type: "number", hint: "주중·주말 등 차이가 없으면 최소와 같게" },
  { key: "price_groups", label: "인원권 총액", wide: true, maxLength: 300,
    hint: "인원:최소-최대, 쉼표로 구분. 예: 4:72000-92000, 8:144000-184000 (총액)" },
  { key: "price_published_min", label: "요금표 금액 최소(원)", type: "number", hint: "결제 단위(1인·1실 등)가 확인되지 않은 금액" },
  { key: "price_published_max", label: "요금표 금액 최대(원)", type: "number" },
  { key: "price_basis", label: "요금 기준", maxLength: 100, hint: "예: 일반 주중·주말" },
  { key: "price_season", label: "시즌", type: "number", hint: "예: 2026" },
  { key: "price_source", label: "요금 출처 링크", type: "url", wide: true, hint: "구단 공식 요금표 등 확인한 자료" },
  { key: "price_limited", label: "이용 조건이 있는 좌석", type: "select",
    options: [{ value: "", label: "아니오" }, { value: "yes", label: "예 (휠체어석 등)" }] },
  { key: "price_note", label: "요금 안내", type: "textarea", maxLength: 500 },
];

const pair = (value?: [number, number]) => (value ? [String(value[0]), String(value[1])] : ["", ""]);

export function toPriceValues(price: unknown): Values {
  const p = (price && typeof price === "object" ? price : {}) as Partial<Price>;
  const [min, max] = pair(p.individual);
  const [pmin, pmax] = pair(p.published);
  return {
    price_min: min, price_max: max, price_published_min: pmin, price_published_max: pmax,
    price_groups: Object.entries(p.groups ?? {}).map(([n, [a, b]]) => `${n}:${a}-${b}`).join(", "),
    price_basis: p.basis ?? "", price_season: p.season ? String(p.season) : "", price_source: p.source ?? "",
    price_limited: p.limited ? "yes" : "", price_note: p.note ?? "",
  };
}

const won = (value: string) => (/^\d+$/.test(value) ? Number(value) : NaN);

function range(min: string, max: string, label: string): [number, number] | undefined | string {
  if (!min.trim() && !max.trim()) return undefined;
  const a = won(min.trim() || max.trim()), b = won(max.trim() || min.trim());
  if (!Number.isSafeInteger(a) || !Number.isSafeInteger(b) || a > b) return `${label}은 0 이상 정수로, 최소가 최대보다 크지 않게 적어 주세요.`;
  return [a, b];
}

// 폼 값 → API 의 price. 아무 금액·안내도 없으면 null(가격 확인 필요). 잘못된 값은 { error }.
export function fromPriceValues(v: Values): { price: Price | null } | { error: string } {
  const individual = range(v.price_min ?? "", v.price_max ?? "", "1인 요금");
  if (typeof individual === "string") return { error: individual };
  const published = range(v.price_published_min ?? "", v.price_published_max ?? "", "요금표 금액");
  if (typeof published === "string") return { error: published };
  const groups: Record<string, [number, number]> = {};
  for (const part of (v.price_groups ?? "").split(",").map((s) => s.trim()).filter(Boolean)) {
    const m = part.match(/^([1-9]\d?)\s*:\s*(\d+)\s*(?:-\s*(\d+))?$/);
    if (!m || Number(m[2]) > Number(m[3] ?? m[2])) return { error: `인원권 총액 "${part}"을(를) 읽지 못했어요. 예: 4:72000-92000` };
    groups[m[1]] = [Number(m[2]), Number(m[3] ?? m[2])];
  }
  const note = v.price_note?.trim() ?? "";
  const limited = v.price_limited === "yes";
  const hasGroups = Object.keys(groups).length > 0;
  if (!individual && !published && !hasGroups && !note && !limited) return { price: null };

  const basis = v.price_basis?.trim() ?? "", source = v.price_source?.trim() ?? "";
  const season = Number(v.price_season);
  if (!basis || !source || !Number.isSafeInteger(season) || season < 2000 || season > 2100) {
    return { error: "가격을 넣을 때는 요금 기준, 시즌(예: 2026), 요금 출처 링크를 꼭 적어 주세요." };
  }
  return { price: {
    ...(individual && { individual }), ...(hasGroups && { groups }), ...(published && { published }),
    ...(note && { note }), ...(limited && { limited }), source, basis, season,
  } };
}

// 목록에 보여 줄 한 줄 요약.
export function priceSummary(price: unknown) {
  if (!price || typeof price !== "object") return "가격 확인 필요";
  const p = price as Partial<Price>;
  const parts = [
    p.individual && `1인 ${rangeLabel(...p.individual)}`,
    ...Object.entries(p.groups ?? {}).map(([n, [a, b]]) => `${n}인권 ${rangeLabel(a, b)}`),
    p.published && `요금표 ${rangeLabel(...p.published)}`,
    p.limited && "이용 조건 있음",
  ].filter(Boolean);
  return (parts.length ? parts.join(" · ") : "요금 안내만 있음") + (p.season ? ` (${p.season} ${p.basis ?? ""})` : "");
}
