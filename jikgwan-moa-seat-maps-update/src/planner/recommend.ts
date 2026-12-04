import type { Stadium, Zone } from "../stadiums";
import { priceForParty, readTariff, seatTariff, type SeatPrice, type SeatTariff } from "./prices";

export const styles = {
  cheer: { label: "열정적인 응원", description: "응원단과 함께 응원가를 부르고 싶어요." },
  view: { label: "좋은 경기 시야", description: "투수, 타자와 경기 흐름을 잘 보고 싶어요." },
  comfort: { label: "편안한 관람", description: "일행과 여유롭게 관람하고 싶어요." },
  special: { label: "특별한 경험", description: "탁자, 잔디, 캠핑 등 색다른 좌석을 찾고 있어요." },
} as const;

export const avoidance = {
  obstruction: "시야를 가리는 구조물",
  noise: "지나치게 시끄러운 환경",
  distance: "선수와 너무 먼 거리",
  price: "높은 좌석 가격",
} as const;

export const sides = ["상관없음", "1루", "3루", "중앙", "외야"] as const;
export const budgets = ["20000", "30000", "50000", "any"] as const;
export type Style = keyof typeof styles;
export type Avoid = keyof typeof avoidance;
export type Side = (typeof sides)[number];
export type Budget = (typeof budgets)[number];
export type Preferences = { style: Style | ""; side: Side; avoid: Avoid[] };

const weights: Record<Style, Record<Style, number>> = {
  cheer: { cheer: 50, view: 20, comfort: 10, special: 20 },
  view: { cheer: 15, view: 50, comfort: 25, special: 10 },
  comfort: { cheer: 10, view: 25, comfort: 50, special: 15 },
  special: { cheer: 10, view: 20, comfort: 20, special: 50 },
};

const dimension = {
  cheer: "응원 분위기", view: "경기 시야", comfort: "관람 편의", special: "특화 시설",
} satisfies Record<Style, string>;

type Evidence = Partial<Record<Style, string>>;
const cheerNames = /응원석|응원지정석|응원특별석|응원단석|으쓱이존|블루존|그린응원석/;
const tableNames = /테이블|탁자/;
const specialNames = /테이블|탁자|가족석|패밀리|스카이박스|스윗박스|캠핑|잔디|바비큐|바베큐|스플래쉬|라운지|파티덱|파티플로어|정자/;

function seatEvidence(zone: Zone): Evidence {
  const name = zone.name;
  const feature = zone.feature ?? "";
  const hasTable = tableNames.test(name) || (zone.guideKey === "kt" && ["비씨카드존", "네이버클립존", "KT존"].includes(name));
  const evidence: Evidence = {};
  if (cheerNames.test(name) || /응원석이에요|응원 구역이에요|별도 삼성 응원 구역/.test(feature)) {
    evidence.cheer = "구단 배치도나 좌석 안내에 응원 구역으로 표시돼요.";
  }
  if (/타석을 정면|투수와 타자를 정면|필드 전체|그라운드 전체|내야 전체|내야를 .*내려다|내야를 둘러싸는 상층|홈플레이트 바로 뒤|포수후면석 뒤쪽/.test(feature)) {
    evidence.view = feature;
  } else if (/^중앙.*내야/.test(zone.side ?? "") && feature) {
    evidence.view = "배치도에서 타석 방향의 중앙 내야에 있어요.";
  }
  if (hasTable && !/스탠딩|스텐딩/.test(feature)) {
    evidence.comfort = "먹거리와 음료를 올려둘 탁자 좌석이에요.";
  } else if (/가족석|패밀리/.test(name) && feature) {
    evidence.comfort = "일행과 함께 이용하도록 구분된 가족 관람 구역이에요.";
  }
  if (specialNames.test(name) && feature) evidence.special = feature;
  else if (hasTable) evidence.special = "구단 요금표에 중앙 테이블 구역으로 표시돼요.";
  return evidence;
}

function sideMatches(zone: Zone, side: Side) {
  const location = zone.side ?? "";
  if (side === "중앙") return location.includes("중앙") && !location.includes("외야");
  if (side === "1루" || side === "3루") return location.includes(side) && !location.includes("외야");
  return side !== "상관없음" && location.includes("외야");
}

export type Candidate = {
  zone: Zone; key: string; price?: SeatPrice; tariff?: SeatTariff; evidence: Evidence; reasons: string[];
  limits: string[]; score: number; matches: boolean; partyMismatch: boolean;
};

export const zoneKey = (z: Zone) => JSON.stringify([z.guideKey, z.name]);

export function rankSeats(stadium: Stadium, guideKey: string, budget: Budget | "", preferences: Preferences, ticketPrices: Record<string, number> = {}, partySize = 1) {
  const cap = budget === "" || budget === "any" ? null : Number(budget);
  const weight = weights[preferences.style || "view"];
  const candidates = stadium.zones.filter((zone) => zone.guideKey === guideKey && zone.name).map((zone): Candidate => {
    const key = zoneKey(zone);
    const evidence = seatEvidence(zone);
    // DB 에 가격 칸이 있으면(price 가 null 이어도) DB 를 따르고, 없으면 앱에 포함된 요금표를 쓴다.
    const tariff = zone.price !== undefined ? readTariff(zone.price) : seatTariff(guideKey, zone.name);
    const regularPrice = priceForParty(tariff, partySize);
    const partyMismatch = Boolean(tariff?.groups && !regularPrice);
    const entered = tariff?.groups ? undefined : ticketPrices[key];
    const price = entered === undefined ? regularPrice : { min: entered, max: entered, basis: "직접 입력한 1인 요금" };
    const side = sideMatches(zone, preferences.side);
    const dims = (Object.keys(evidence) as Style[]).sort((a, b) => weight[b] - weight[a]);
    const reasons = dims.map((key) => dimension[key] + " · " + evidence[key]);
    if (side) reasons.unshift(preferences.side + " 선호와 맞는 구역이에요.");
    if (cap !== null && price && price.max <= cap) reasons.push(entered === undefined
      ? "확인된 요금 범위가 1인 예산 안에 들어요."
      : "입력한 요금이 1인 예산 안에 들어요.");

    const knownObstruction = /난간|기둥|시야 (방해|가림)|보호망|안전망|그물/.test(zone.tip ?? "");
    const cheer = Boolean(evidence.cheer);
    const far = /타석.*멀|홈플레이트.*멀/.test(zone.feature ?? "");
    const costly = preferences.avoid.includes("price") && price ? Math.min(24, price.max / 2000) : 0;
    const avoidObstruction = preferences.avoid.includes("obstruction") && knownObstruction;
    const avoidNoise = preferences.avoid.includes("noise") && cheer;
    const avoidDistance = preferences.avoid.includes("distance") && far;
    const limits = [];
    if (avoidObstruction) limits.push("안내에 시야에 영향을 줄 수 있는 요소가 있어요.");
    if (avoidNoise) limits.push("응원 구역이라 소리에 민감하면 다른 좌석과 비교해 보세요.");
    if (avoidDistance) limits.push("안내에 타석과 거리가 있는 구역으로 표시돼요.");
    const score = dims.reduce((sum, key) => sum + weight[key], 0) + (side ? 15 : 0)
      - (avoidObstruction ? 26 : 0) - (avoidNoise ? 28 : 0) - (avoidDistance ? 24 : 0) - costly;
    const matches = ((dims.length > 0 || side) && score > 0) || (entered !== undefined && score >= 0);
    return { zone, key, evidence, price, tariff, reasons, limits, score, matches, partyMismatch };
  });

  candidates.sort((a, b) => b.score - a.score);
  const overBudget = candidates.filter((seat) => cap !== null && seat.price && seat.price.max > cap);
  const allowed = candidates.filter((seat) => !seat.partyMismatch && !overBudget.includes(seat));
  const limited = candidates.filter((seat) => seat.partyMismatch || (seat.tariff?.limited && allowed.includes(seat)));
  const references = allowed.filter((seat) => !seat.price && seat.tariff && !seat.tariff.limited);
  const available = allowed.filter((seat) => !seat.tariff?.limited && !references.includes(seat));
  const unpriced = cap === null ? [] : available.filter((seat) => !seat.price);
  const ranked = available.filter((seat) => !unpriced.includes(seat));
  const top = ranked.filter((seat) => seat.matches).slice(0, 3);
  return { top, more: ranked.filter((seat) => !top.includes(seat)), unpriced, allowed, overBudget, limited, references, candidates };
}

export const won = (value: number) => value.toLocaleString("ko-KR") + "원";
export function rangeLabel(min: number, max: number) {
  return min === max ? won(min) : won(min) + " ~ " + won(max);
}
export function priceLabel(price?: SeatPrice) {
  return price ? rangeLabel(price.min, price.max) : "가격 확인 필요";
}
export function budgetLabel(budget: Budget | "") {
  return budget === "any" ? "예산 상관없음" : budget ? won(Number(budget)) + " 이하" : "미선택";
}
