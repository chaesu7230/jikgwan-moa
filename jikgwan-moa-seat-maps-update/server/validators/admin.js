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
};

const transitRules = {
  kind: (v) => (v === "transit" || v === "parking" ? v : undefined),
  title: (v) => text(v, { max: 100 }),
  body: (v) => text(v, { max: 1000, required: true }),
};

export const readStadiumPatch = (body) => pick(body, stadiumRules, true);
export const readZone = (body, partial = false) => pick(body, zoneRules, partial);
export function readTransit(body, partial = false) {
  const out = pick(body, transitRules, partial);
  // 대중교통 안내는 화면에서 제목으로 묶어 보여 주므로 제목이 필요하다.
  if (out && !partial && out.kind === "transit" && !out.title) return null;
  return out;
}
