type Amounts = [number, number];
type Rates = { source: string; basis: string; seats: Record<string, Amounts> };
type Supplement = {
  individual?: Amounts;
  groups?: Record<number, Amounts>;
  published?: Amounts;
  note?: string;
  limited?: boolean;
  source?: string;
};
export type SeatTariff = Supplement & { source: string; basis: string; season: number };
export type SeatPrice = { min: number; max: number; basis: string; season?: number; source?: string; groupTotal?: Amounts };

// Exact seat guide names, with normal adult rates for each published game tier.
const rates: Record<string, Rates> = {
  lg: {
    source: "https://www.lgtwins.com/ticket/general",
    basis: "일반 주중·주말",
    seats: {
      "프리미엄석": [100000, 100000], "테이블석": [56000, 62000], "익사이팅존": [30000, 35000],
      "블루석": [24000, 26000], "오렌지석": [22000, 24000], "레드석": [19000, 21000],
      "네이비석": [16000, 18000], "그린응원석(외야)": [11000, 12000], "그린석(외야)": [10000, 11000],
    },
  },
  doosan: {
    source: "https://nol.yanolja.com/ticket/genre/sports/bears",
    basis: "일반 주중·주말 · 스페셜 요금 별도",
    seats: {
      "중앙석(VIP석)": [90000, 90000], "테이블석": [56000, 62000], "NOL존(익사이팅존)": [30000, 35000],
      "블루지정석": [24000, 26000], "오렌지지정석(응원석)": [22000, 24000], "레드지정석": [19000, 21000],
      "네이비지정석": [16000, 18000], "외야일반석": [10000, 11000], "외야응원석": [11000, 12000],
    },
  },
  kiwoom: {
    source: "https://heroesbaseball.co.kr/ticket/normal/viewCharge.do",
    basis: "일반 주중·주말·하절기",
    seats: {
      "요기요 R.d-club석": [60000, 115000], "LEXUS 1층 테이블석": [55000, 100000],
      "NAVER 2층 테이블석": [45000, 83000], "다크버건디석": [20000, 32000], "버건디석": [18000, 29000],
      "3층 지정석": [14000, 24000], "4층 지정석": [9000, 15000], "외야 지정석": [9000, 15000],
      "내야커플석": [33000, 60000], "외야커플석": [20000, 40000],
    },
  },
  kt: {
    source: "https://www.ktwiz.co.kr/ticket/regular/price",
    basis: "일반 주중·주말",
    seats: {
      "비씨카드존": [60000, 70000], "네이버클립존": [60000, 70000], "KT존": [50000, 60000],
      "응원지정석": [20000, 24000], "티빙테이블석": [30000, 35000], "외야 잔디 자유석": [12000, 14000],
      "스카이존(5F)": [12000, 14000], "하이파이브존(1루)": [27000, 32000], "익사이팅석(3루)": [27000, 32000],
    },
  },
  ssg: {
    source: "https://www.ssglanders.com/game/ticket",
    basis: "일반 주중·주말",
    seats: {
      "4층 SKY뷰석": [13000, 15000], "외야 필드석": [15000, 18000], "내야 필드석": [16000, 19000],
      "몰리스 그린존": [20000, 28000], "으쓱이존": [19000, 22000], "원정응원석": [19000, 22000],
      "덕아웃 상단석": [21000, 25000], "SKY탁자석": [26000, 36000], "이마트 프랜들리존": [34000, 41000],
      "노브랜드 테이블석(2층)": [47000, 55000], "피코크 테이블석(1층)": [53000, 64000], "랜더스 라이브존": [60000, 75000],
    },
  },
  samsung: {
    source: "https://www.samsunglions.com/intro/intro05_4.asp",
    basis: "일반 그레이·화이트·블루 경기",
    seats: {
      "VIP석": [50000, 65000], "으뜸병원 중앙테이블석": [45000, 60000],
      "이수그룹 3루 테이블석": [40000, 55000], "이수페타시스 1루 테이블석": [40000, 55000],
      "3루 익사이팅석": [22000, 30000], "1루 익사이팅석": [22000, 30000], "블루존": [19000, 25000],
      "3루 내야지정석": [15000, 19000], "원정응원석": [19000, 25000], "1루 내야지정석": [10000, 14000],
      "SKY 블루존": [10000, 15000], "SKY 하단 지정석": [10000, 13000],
      "1루 SKY 상단 지정석": [8000, 11000], "3루 SKY 상단 지정석": [8000, 11000], "중앙 SKY 상단 지정석": [9000, 12000],
      "외야지정석": [9000, 11000], "루프탑테이블석": [20000, 25000], "잔디그린존": [10000, 13000],
    },
  },
  kia: {
    source: "https://tigers.co.kr/files/resource/2026/02/24/260224_ticket.png",
    basis: "일반 주중·주말",
    seats: {
      "K9": [16000, 20000], "K8": [14000, 18000], "K5": [12000, 16000], "EV석": [10000, 13000],
      "외야석": [10000, 13000], "챔피언석": [50000, 60000], "서프라이즈석": [25000, 30000], "응원특별석": [15000, 19000],
    },
  },
  hanwha: {
    source: "https://pbs.twimg.com/media/HDrABPjbEAEDifr.jpg?name=orig",
    basis: "구단 요금표 사본 · 1~4구간·스페셜",
    seats: {
      "포수후면석": [52500, 86500], "중앙지정석": [44500, 58000], "중앙탁자석": [52000, 68000],
      "내야지정석A": [18000, 28500], "응원단석": [20000, 32000], "내야지정석B": [15500, 24000],
      "내야탁자석(1층)": [38500, 56000], "내야탁자석(4층)": [27000, 44000],
      "이닝스 VIP 라운지": [152000, 168000], "이닝스 VIP 테라스": [116000, 130000],
      "스플래쉬 자쿠지": [65500, 74000], "스플래쉬 일반": [45500, 54000], "스플래쉬 탁자": [57000, 74000],
      "외야지정석": [12000, 18000], "외야탁자석": [29000, 45000],
    },
  },
  lotte: {
    source: "https://www.giantsclub.com/html/?pcode=339",
    basis: "공개 컬러프라이스 · 스페셜 요금 별도",
    seats: {
      "그라운드[G-라운드]석": [120000, 150000], "중앙상단석": [7000, 14400],
      "내야상단석": [6500, 20400], "외야석": [4000, 12000],
    },
  },
};

// 창원NC파크는 경기·좌석마다 가격이 바뀌는 다이내믹 프라이싱이라 구단 고정 요금표가 없다.
// 아래는 2026 시즌 예매 화면 가격을 모은 참고 범위(운영자 제공)다. 출처 링크는 가격 변동 방식을 설명한 구단 공지.
const ncSource = "https://www.ncdinos.com/dinos/notice/view.do?seq=541800";
rates.nc = {
  source: ncSource,
  basis: "참고 범위 · 경기·좌석별 변동(다이내믹 프라이싱)",
  seats: {
    "외야석": [17000, 22500], "내야석": [19200, 28900], "불펜석": [25900, 25900],
    "카운터석": [33200, 33300], "외야 카운터석": [29600, 31100], "하이뷰 테이블석": [16000, 33400],
    "스카이 테이블석": [31900, 33400], "미니 테이블석": [35700, 37000], "테이블석": [65300, 69300],
    "프리미엄 테이블석": [78000, 81000], "프리미엄석": [106000, 109300],
  },
};

function perPersonGroups(people: number[], min: number, max: number) {
  return Object.fromEntries(people.map((count): [number, Amounts] => [count, [count * min, count * max]]));
}

// Package totals, eligibility conditions, and published figures without a verified billing unit.
const supplements: Record<string, Record<string, Supplement>> = {
  lg: {
    "휠체어석": { limited: true, note: "휠체어 이용자와 동반 1인은 해당 구역 일반 요금의 50%예요. 구역별 가격을 확인해 주세요." },
  },
  doosan: {
    "휠체어 장애인석(블루)": { limited: true, note: "복지증으로 예매 자격을 확인해요. 블루 구역의 해당 경기 요금은 예매처에서 확인해 주세요." },
    "휠체어 장애인석(레드)": { limited: true, note: "복지증으로 예매 자격을 확인해요. 레드 구역의 해당 경기 요금은 예매처에서 확인해 주세요." },
  },
  kiwoom: {
    "휠체어석": { groups: { 2: [10000, 16500] }, limited: true, note: "요금표의 휠체어 이용자 본인과 동반 1인 기준이에요." },
    "외야 패밀리석": { groups: { 4: [88000, 140000], 5: [112000, 180000] } },
    "외야 유아동반석": { groups: { 2: [44000, 70000] }, limited: true, note: "유아 동반 관람객용 권종이에요. 예매 조건을 확인해 주세요." },
    "스카이박스": { groups: { 9: [1080000, 1080000], 20: [2400000, 2400000] }, note: "일일 구매는 9인실·20인실을 안내해요. 경기별 판매 여부는 구단에 확인해 주세요." },
    "외야 비지정석 (상단)": { published: [7000, 10000], note: "요금표 상세에는 외야 지정석(상단)으로 표시돼요. 경기별 개방 및 예매 명칭을 확인해 주세요." },
  },
  ssg: {
    "미니스카이박스": { published: [67000, 86000] },
    "스카이박스": { published: [83000, 91000] },
    "요기요 내야패밀리존": { published: [40000, 53000] },
    "초가정자": { published: [23000, 31000] },
    "로케트배터리 외야파티덱": { published: [25000, 31000] },
    "홈런커플존": { published: [32000, 41000] },
    "도드람한돈 바비큐존": { published: [37000, 48000] },
    "이마트 바비큐존": { published: [37000, 48000] },
    "외야패밀리존": { published: [27000, 37000] },
    "최정 400홈런 기념존": { individual: [400, 400], limited: true, note: "구장 안내에 별도로 올라온 기념 좌석이에요. 경기별 판매 여부를 확인해 주세요." },
    "휠체어 장애인석": { individual: [5000, 5000], limited: true, note: "휠체어 이용 대상과 동반인 예매 조건을 확인해 주세요." },
  },
  kt: {
    "휠체어석(장애인)": { individual: [10000, 12000], limited: true, note: "휠체어석 이용 조건을 확인해 주세요." },
    "위즈 캠핑존": { published: [200000, 240000] },
  },
  hanwha: {
    "내야박스석": { groups: perPersonGroups([6], 34000, 49000) },
    "잔디석": { groups: perPersonGroups([3, 4], 23000, 34000) },
    "외야커플석": { groups: perPersonGroups([2, 6], 34000, 49000) },
    "중앙휠체어석": { individual: [22500, 29000], limited: true, note: "휠체어석 예매 조건과 증빙을 확인해 주세요." },
    "내야휠체어석": { individual: [9000, 14500], limited: true, note: "휠체어석 예매 조건과 증빙을 확인해 주세요." },
    "외야휠체어석": { individual: [6000, 9000], limited: true, note: "휠체어석 예매 조건과 증빙을 확인해 주세요." },
  },
  samsung: {
    "SKY 요기보 패밀리존": { groups: { 4: [140000, 200000] } },
    "파티플로어 라이브석": { published: [65000, 75000] },
    "한국해비타트 외야패밀리석": { published: [18000, 23000] },
    "외야테이블석": { groups: { 4: [72000, 92000], 8: [144000, 184000] } },
    "외야커플테이블석": { groups: { 2: [30000, 40000] } },
    "iM뱅크 캠핑존": { groups: { 6: [180000, 270000] } },
    "휠체어 장애인석": { individual: [5000, 5000], limited: true, note: "휠체어석 이용 조건을 확인해 주세요." },
  },
  kia: {
    "중앙 테이블석": { groups: perPersonGroups([2, 3], 45000, 55000) },
    "스카이박스": { groups: perPersonGroups([10, 14, 18], 75000, 85000) },
    "메디힐 테이블석": { groups: perPersonGroups([2, 3], 30000, 35000) },
    "파티석": { groups: perPersonGroups([4], 25000, 30000) },
    "타이거즈 가족석": { groups: perPersonGroups([4, 6], 22000, 27000) },
    "외야 가족석": { groups: perPersonGroups([6], 20000, 25000) },
    "휠체어석": { individual: [4000, 5000], limited: true, note: "휠체어 이용자와 동반 1인 동일 요금이에요." },
    "K9 중증 장애인석": { individual: [4000, 5000], limited: true, note: "현장 판매 권종이며 동반 1인도 동일 요금이에요." },
  },
  nc: {
    "내야석": { note: "1·2층 24,700~28,900원, 3·4층 19,200~22,600원이에요." },
    "휠체어석": { individual: [20000, 20000], limited: true, note: "휠체어석 예매 조건과 동반인 권종을 확인해 주세요." },
    "외야 잔디석": { groups: { 5: [92000, 95500] } },
    "바베큐석": { groups: { 6: [244800, 256800] } },
    "피크닉 테이블석": { groups: { 6: [166800, 199200] } },
    "가족석": { groups: { 2: [90000, 93600], 4: [173200, 179600], 6: [249000, 255600] } },
    "라운드 테이블석": { groups: { 2: [67000, 68000], 4: [125200, 127200], 6: [183600, 183600] } },
    "불펜 가족석": { groups: { 4: [107600, 107600] } },
    "오픈박스": { groups: { 2: [113600, 114200], 4: [223200, 224800] } },
    "외야 가족석": { groups: { 4: [159600, 167200] } },
    "스카이박스": { published: [692000, 1730400], note: "객실마다 가격이 달라요. 이용 인원과 경기별 판매 여부를 구단에 확인해 주세요." },
  },
  lotte: {
    "휠체어석": { limited: true, source: "https://www.giantsclub.com/html/?pcode=341", note: "휠체어를 이용하는 중증 장애인과 동반 1인까지 50% 할인돼요. 경기별 적용 요금은 예매처에서 확인해 주세요." },
  },
};

// 앱에 포함된 요금표(예비 데이터). DB 의 zones.price 가 있으면 그쪽을 쓴다.
// scripts/price-migration.mjs 가 이 목록으로 supabase/seat-prices.sql 을 만든다.
export function bundledTariffs() {
  const keys = new Set([...Object.keys(rates), ...Object.keys(supplements)]);
  return [...keys].flatMap((guideKey) => {
    const names = new Set([...Object.keys(rates[guideKey]?.seats ?? {}), ...Object.keys(supplements[guideKey] ?? {})]);
    return [...names].map((name) => ({ guideKey, name, tariff: seatTariff(guideKey, name)! }));
  });
}

const amounts = (value: unknown): Amounts | undefined => Array.isArray(value) && value.length === 2
  && value.every((n) => Number.isSafeInteger(n) && n >= 0) && value[0] <= value[1] ? [value[0], value[1]] : undefined;

// API 로 받은 zones.price(JSON)를 화면에서 쓸 요금으로 바꾼다. 형식이 틀린 값은 버린다.
export function readTariff(value: unknown): SeatTariff | undefined {
  if (!value || typeof value !== "object" || Array.isArray(value)) return;
  const v = value as Record<string, unknown>;
  if (typeof v.source !== "string" || typeof v.basis !== "string" || !Number.isSafeInteger(v.season)) return;
  const groups = v.groups && typeof v.groups === "object" && !Array.isArray(v.groups)
    ? Object.fromEntries(Object.entries(v.groups).flatMap(([people, pair]) => {
        const total = amounts(pair);
        return /^[1-9]\d?$/.test(people) && total ? [[Number(people), total]] : [];
      }))
    : undefined;
  return {
    source: v.source, basis: v.basis, season: v.season as number,
    ...(amounts(v.individual) && { individual: amounts(v.individual) }),
    ...(groups && Object.keys(groups).length && { groups }),
    ...(amounts(v.published) && { published: amounts(v.published) }),
    ...(typeof v.note === "string" && v.note && { note: v.note }),
    ...(v.limited === true && { limited: true }),
  };
}

export function seatTariff(guideKey: string, name: string): SeatTariff | undefined {
  const table = rates[guideKey];
  const extra = supplements[guideKey]?.[name];
  const individual = table?.seats[name];
  if (!table || (!individual && !extra)) return;
  return { individual, ...extra, source: extra?.source ?? table.source, basis: table.basis, season: 2026 };
}

export function priceForParty(tariff: SeatTariff | undefined, people: number): SeatPrice | undefined {
  if (!tariff) return;
  const { groups, individual, source, basis, season } = tariff;
  const groupTotal = Object.hasOwn(groups ?? {}, people) ? groups?.[people] : undefined;
  if (groupTotal) return { min: groupTotal[0] / people, max: groupTotal[1] / people, source, basis, season, groupTotal };
  if (individual) return { min: individual[0], max: individual[1], source, basis, season };
}
