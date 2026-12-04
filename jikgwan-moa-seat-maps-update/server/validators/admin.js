// 관리자 입력 검증: 허용된 필드만 통과시키고, 문자열 길이와 형식을 확인한다.
const isObject = (value) => value !== null && typeof value === "object" && !Array.isArray(value);
export const stadiumId = /^[a-z0-9-]{1,40}$/;
export const rowId = /^[1-9]\d{0,15}$/;

// 문자열 필드: 앞뒤 공백을 지우고, 빈 값은 required 가 아니면 null 로 저장한다.
function text(value, { max = 500, required = false } = {}) {
  if (value === null || value === undefined) return required ? undefined : null;
  if (typeof value !== "string") return undefined;
  const trimmed = value.trim();
  if (trimmed.length > max) return undefined;
  if (!trimmed) return required ? undefined : null;
  return trimmed;
}

function url(value) {
  const out = text(value, { max: 1000 });
  if (out === null || out === undefined) return out;
  try {
    const parsed = new URL(out);
    return parsed.protocol === "https:" || parsed.protocol === "http:" ? out : undefined;
  } catch {
    return undefined;
  }
}

function color(value) {
  const out = text(value, { max: 7 });
  if (out === null || out === undefined) return out;
  return /^#[0-9a-f]{6}$/i.test(out) ? out : undefined;
}

// rules: { 필드: 검사 함수 }. partial 이면 보낸 필드만 검사한다(수정), 아니면 모든 필드를 검사한다(등록).
function pick(body, rules, partial) {
  if (!isObject(body)) return null;
  const out = {};
  for (const [key, check] of Object.entries(rules)) {
    if (partial && !Object.hasOwn(body, key)) continue;
    const value = check(body[key]);
    if (value === undefined) return null;
    out[key] = value;
  }
  return partial && !Object.keys(out).length ? null : out;
}

const stadiumRules = {
  name: (v) => text(v, { max: 60, required: true }),
  team: (v) => text(v, { max: 60, required: true }),
  address: (v) => text(v, { max: 200, required: true }),
  capacity: (v) => text(v, { max: 60 }),
  color,
  intro: (v) => text(v, { max: 1000 }),
  map_url: url,
};

// 금액 [최소, 최대]: 0원 이상 정수, 최소 ≤ 최대.
function amounts(value) {
  if (!Array.isArray(value) || value.length !== 2) return undefined;
  const [min, max] = value;
  return Number.isSafeInteger(min) && Number.isSafeInteger(max) && min >= 0 && max <= 100_000_000 && min <= max
    ? [min, max] : undefined;
}

// 좌석 요금(zones.price). null 이면 "가격 확인 필요". 값이 있으면 출처·기준·시즌이 꼭 있어야 한다.
export function readPrice(value) {
  if (value === null || value === undefined) return null;
  if (!isObject(value)) return undefined;
  const out = {};
  if (value.individual !== undefined && value.individual !== null) {
    out.individual = amounts(value.individual);
    if (!out.individual) return undefined;
  }
  if (value.groups !== undefined && value.groups !== null) {
    if (!isObject(value.groups)) return undefined;
    const entries = Object.entries(value.groups);
    if (entries.length > 10) return undefined;
    const groups = {};
    for (const [people, pair] of entries) {
      const total = amounts(pair);
      if (!/^[1-9]\d?$/.test(people) || !total) return undefined;
      groups[people] = total;
    }
    if (entries.length) out.groups = groups;
  }
  if (value.published !== undefined && value.published !== null) {
    out.published = amounts(value.published);
    if (!out.published) return undefined;
  }
  const note = text(value.note, { max: 500 });
  if (note === undefined) return undefined;
  if (note) out.note = note;
  if (value.limited !== undefined && typeof value.limited !== "boolean") return undefined;
  if (value.limited) out.limited = true;
  if (!out.individual && !out.groups && !out.published && !out.note && !out.limited) return undefined;

  const source = url(value.source);
  const basis = text(value.basis, { max: 100, required: true });
  const season = value.season;
  if (!source || !basis || !Number.isSafeInteger(season) || season < 2000 || season > 2100) return undefined;
  return { ...out, source, basis, season };
}

const zoneRules = {
  guide_key: (v) => text(v, { max: 60, required: true }),
  name: (v) => text(v, { max: 80, required: true }),
  section: (v) => text(v, { max: 200 }),
  side: (v) => text(v, { max: 60 }),
  feature: (v) => text(v, { max: 500 }),
  recommendation: (v) => text(v, { max: 500 }),
  tip: (v) => text(v, { max: 500 }),
  link: url,
  seat_order: (v) => (v === null || v === undefined || v === ""
    ? null : Number.isSafeInteger(v) && v >= 0 && v <= 10000 ? v : undefined),
  price: readPrice,
};

const transitRules = {
  kind: (v) => (v === "transit" || v === "parking" ? v : undefined),
  title: (v) => text(v, { max: 100 }),
  body: (v) => text(v, { max: 1000, required: true }),
};

export const readStadiumPatch = (body) => pick(body, stadiumRules, true);
// price 는 DB 에 칸이 생긴 뒤(seat-prices.sql)에만 보낸다. 등록 때 빠져 있으면 저장하지 않는다.
export function readZone(body, partial = false) {
  const withPrice = isObject(body) && Object.hasOwn(body, "price");
  const rules = withPrice ? zoneRules : Object.fromEntries(Object.entries(zoneRules).filter(([key]) => key !== "price"));
  return pick(body, rules, partial);
}
export function readTransit(body, partial = false) {
  const out = pick(body, transitRules, partial);
  // 대중교통 안내는 화면에서 제목으로 묶어 보여 주므로 제목이 필요하다.
  if (out && !partial && out.kind === "transit" && !out.title) return null;
  return out;
}
