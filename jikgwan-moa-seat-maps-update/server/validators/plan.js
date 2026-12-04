// 직관 계획 입력 검증: 허용된 필드만 통과시킨다.
export const planUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const planObject = (value) => value !== null && typeof value === "object" && !Array.isArray(value);
const planText = (value) => typeof value === "string" && value.length <= 512;
const planTextList = (value) => Array.isArray(value) && value.length <= 500 && value.every(planText);

function validPlanDate(value) {
  if (value === "") return true;
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

export function readPlanDraft(body) {
  const d = body?.draft;
  if (!planObject(d) || !planText(d.stadiumId) || !d.stadiumId.trim()
    || !planText(d.guideKey) || !planText(d.seatKey)
    || !Number.isSafeInteger(d.partySize) || d.partySize < 1
    || !["", "20000", "30000", "50000", "any"].includes(d.budget)
    || !validPlanDate(d.date)
    || !["", "public", "car"].includes(d.transport)
    || (d.foodKeys !== undefined && !planTextList(d.foodKeys))
    || (d.ticketPrices !== undefined && !planObject(d.ticketPrices))) return null;

  const p = d.preferences;
  if (!planObject(p) || !["", "cheer", "view", "comfort", "special"].includes(p.style)
    || !["상관없음", "1루", "3루", "중앙", "외야"].includes(p.side)
    || !Array.isArray(p.avoid) || p.avoid.length > 4
    || !p.avoid.every((v) => ["obstruction", "noise", "distance", "price"].includes(v))) return null;

  const prices = Object.entries(d.ticketPrices ?? {});
  if (prices.length > 500 || !prices.every(([k, v]) => planText(k)
    && !["__proto__", "prototype", "constructor"].includes(k)
    && Number.isSafeInteger(v) && v >= 0)) return null;

  // 허용된 필드만 저장하며 user_id 등 클라이언트의 추가 필드는 무시한다.
  // foodKeys(먹거리)·ticketPrices(직접 입력한 요금)는 기능을 없앤 뒤로 저장하지 않는다(이전 화면이 보내도 검사만 하고 버린다).
  return {
    stadiumId: d.stadiumId, guideKey: d.guideKey, partySize: d.partySize,
    budget: d.budget, date: d.date,
    preferences: { style: p.style, side: p.side, avoid: p.avoid },
    seatKey: d.seatKey,
    transport: d.transport,
  };
}
