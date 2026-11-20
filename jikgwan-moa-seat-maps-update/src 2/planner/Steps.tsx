import { Armchair, Eye, MapPin, Megaphone, Sparkles } from "lucide-react";
import { Link } from "react-router";
import { useState, type FormEvent, type ReactNode } from "react";
import { SeatMap } from "../components/SeatingGuide";
import { seatReviewUrl, type Food, type SeatGuide, type Stadium } from "../stadiums";
import {
  avoidance, budgetLabel, budgets, foodKey, priceLabel, rangeLabel, sides, styles, won,
  type Candidate, type Preferences, type Style, type rankSeats,
} from "./recommend";
import { transportLabel, type Draft } from "./storage";

export const panel = "rounded-2xl bg-white p-4 ring-1 ring-stone-200 sm:p-5";
export const primary = "inline-flex min-h-11 items-center justify-center rounded-xl bg-emerald-800 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-900 disabled:cursor-not-allowed disabled:opacity-45";
export const secondary = "inline-flex min-h-11 items-center justify-center rounded-xl border border-stone-300 bg-white px-4 py-2 text-sm font-semibold text-stone-800 hover:border-emerald-700 disabled:cursor-not-allowed disabled:opacity-45";
const link = "font-semibold text-emerald-800 underline underline-offset-2";

function choice(selected: boolean) {
  return selected ? "border-emerald-800 bg-emerald-50 text-emerald-950" : "border-stone-300 bg-white text-stone-800 hover:border-emerald-700";
}

function Choice({ selected, onClick, children }: { selected: boolean; onClick: () => void; children: ReactNode }) {
  return <button type="button" aria-pressed={selected} onClick={onClick}
    className={`min-h-11 rounded-xl border px-3 py-2 text-left text-sm font-semibold ${choice(selected)}`}>{children}</button>;
}

export function Notice({ children }: { children: ReactNode }) {
  return <p className="rounded-xl bg-stone-100 p-3 text-sm leading-6 text-stone-700">{children}</p>;
}

type StepProps = { draft: Draft; update: (fields: Partial<Draft>) => void };
export function VisitStep({ stadiums, stadium, selectStadium, draft, update }: StepProps & {
  stadiums: Stadium[]; stadium?: Stadium; selectStadium: (id: string) => void;
}) {
  return <div className="space-y-5">
    <fieldset className={panel}>
      <legend className="sr-only">방문 구장</legend>
      <h3 className="mb-3 font-bold">방문 구장</h3>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 sm:gap-3">
        {stadiums.map((entry) => {
          const guide = entry.seatGuides?.[0];
          const image = guide?.mapPreviewUrl ?? guide?.mapUrl;
          return <button key={entry.id} type="button" aria-pressed={entry.id === draft.stadiumId}
            aria-label={entry.name} onClick={() => selectStadium(entry.id)}
            className={`min-w-0 overflow-hidden rounded-xl border text-left ${choice(entry.id === draft.stadiumId)}`}>
            <span className="relative grid h-20 place-items-center bg-stone-100 sm:h-24">
              <MapPin size={22} className="text-stone-500" aria-hidden="true" />
              {image && <img src={image} alt="" loading="lazy" decoding="async" onError={(e) => { e.currentTarget.hidden = true; }}
                className="absolute inset-0 size-full object-contain" />}
            </span>
            <span className="block border-t-4 p-2.5" style={{ borderColor: entry.color }}>
              <span className="block text-sm font-bold leading-5">{entry.name}</span>
              <span className="mt-1 block text-xs leading-5 text-stone-600">{entry.team}</span>
            </span>
          </button>;
        })}
      </div>
      {(stadium?.seatGuides?.length ?? 0) > 1 && (
        <fieldset className="mt-4">
          <legend className="mb-2 text-sm font-semibold">홈 구단</legend>
          <div className="flex flex-wrap gap-2">{stadium?.seatGuides?.map((guide) => {
            const selected = (draft.guideKey || stadium.seatGuides?.[0]?.key) === guide.key;
            return <Choice key={guide.key} selected={selected}
              onClick={() => { if (!selected) update({ guideKey: guide.key, seatKey: "" }); }}>{guide.team}</Choice>;
          })}</div>
        </fieldset>
      )}
    </fieldset>
    <section className={panel} aria-label="관람 인원과 예산">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="font-bold">관람 인원</h3>
        <div className="flex items-center gap-3">
          <button type="button" aria-label="관람 인원 줄이기" className={secondary} disabled={draft.partySize <= 1}
            onClick={() => update({ partySize: draft.partySize - 1 })}>−</button>
          <output className="min-w-10 text-center font-semibold" aria-live="polite">{draft.partySize}명</output>
          <button type="button" aria-label="관람 인원 늘리기" className={secondary} disabled={draft.partySize >= Number.MAX_SAFE_INTEGER}
            onClick={() => update({ partySize: draft.partySize + 1 })}>+</button>
        </div>
      </div>
      <fieldset className="mt-5">
        <legend className="mb-2 font-bold">1인당 좌석 예산</legend>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">{budgets.map((budget) =>
          <Choice key={budget} selected={budget === draft.budget} onClick={() => update({ budget })}>{budgetLabel(budget)}</Choice>
        )}</div>
      </fieldset>
      <label className="mt-5 block font-bold" htmlFor="planner-date">방문 날짜 <span className="text-xs font-normal text-stone-600">(선택)</span></label>
      <input id="planner-date" type="date" value={draft.date} onChange={(e) => update({ date: e.target.value })}
        className="mt-2 min-h-11 max-w-full rounded-xl border border-stone-300 bg-white px-3 text-sm" />
      <p className="mt-2 text-xs leading-5 text-stone-600">날짜는 계획에만 기록돼요. 경기 일정과 예매는 구단 안내에서 확인해 주세요.</p>
    </section>
  </div>;
}

const icons = { cheer: Megaphone, view: Eye, comfort: Armchair, special: Sparkles };
export function PreferencesStep({ value, onChange }: { value: Preferences; onChange: (next: Preferences) => void }) {
  return <div className="space-y-4">
    <fieldset className={panel}>
      <legend className="sr-only">중요한 관람 경험</legend>
      <h3 className="mb-3 font-bold">어떤 경험을 가장 중요하게 생각하나요?</h3>
      <div className="grid gap-2 sm:grid-cols-2">
        {(Object.keys(styles) as Style[]).map((id) => {
          const Icon = icons[id];
          return <Choice key={id} selected={value.style === id} onClick={() => onChange({ ...value, style: id })}>
            <span className="flex items-center gap-2"><Icon size={18} aria-hidden="true" />{styles[id].label}</span>
            <span className="mt-1 block text-xs font-normal leading-5 text-stone-700">{styles[id].description}</span>
          </Choice>;
        })}
      </div>
    </fieldset>
    <fieldset className={panel}>
      <legend className="sr-only">선호 위치</legend>
      <h3 className="mb-3 font-bold">선호하는 좌석 위치가 있나요?</h3>
      <div className="flex flex-wrap gap-2">{sides.map((side) =>
        <Choice selected={side === value.side} key={side} onClick={() => onChange({ ...value, side })}>{side}</Choice>
      )}</div>
    </fieldset>
    <fieldset className={panel}>
      <legend className="sr-only">피하고 싶은 요소</legend>
      <h3 className="mb-1 font-bold">어떤 요소를 피하고 싶나요?</h3>
      <p className="mb-3 text-xs text-stone-600">여러 개를 선택할 수 있어요.</p>
      <div className="flex flex-wrap gap-2">
        <Choice selected={value.avoid.length === 0} onClick={() => onChange({ ...value, avoid: [] })}>특별히 없음</Choice>
        {(Object.entries(avoidance) as [keyof typeof avoidance, string][]).map(([id, label]) => <Choice key={id}
          selected={value.avoid.includes(id)}
          onClick={() => onChange({ ...value, avoid: value.avoid.includes(id) ? value.avoid.filter((item) => item !== id) : [...value.avoid, id] })}>{label}</Choice>)}
      </div>
    </fieldset>
  </div>;
}

const location = (seat: Candidate) => [seat.zone.side, seat.zone.section].filter(Boolean).join(" · ") || "구역 안내 확인 필요";
export function PriceText({ seat }: { seat: Candidate }) {
  const { price, tariff } = seat;
  const groups = Object.entries(tariff?.groups ?? {});
  return <>
    {groups.map(([people, [min, max]]) => <span className="block font-semibold" key={people}>{people}인권 총 {rangeLabel(min, max)}</span>)}
    {price && <span className="font-semibold">{price.groupTotal && "1인 환산 "}{priceLabel(price)}</span>}
    {!price && tariff?.published && <span className="font-semibold">요금표 금액 · {rangeLabel(...tariff.published)}</span>}
    {!price && groups.length === 0 && !tariff?.published && !tariff?.note && <span className="font-semibold">가격 확인 필요</span>}
    {price && !price.source && <span className="ml-2 text-xs text-stone-600">{price.basis}</span>}
    {tariff && <a className={`mt-1 block text-xs ${link}`} href={tariff.source} target="_blank" rel="noreferrer">{tariff.season} {tariff.basis} ↗</a>}
    {(tariff?.note || tariff?.published) && <span className="mt-1 block text-xs text-stone-600">
      {tariff.note || "예매 화면에서 인원과 결제 단위를 확인해 주세요."}
    </span>}
  </>;
}

function CompareTable({ seats }: { seats: Candidate[] }) {
  const rows: [string, (seat: Candidate) => ReactNode][] = [
    ["위치 및 구역", location], ["1인당 참고 가격", (s) => <PriceText seat={s} />],
    ["응원 분위기", (s) => s.evidence.cheer ?? "확인 자료 없음"],
    ["경기 시야", (s) => s.evidence.view ?? "확인 자료 없음"],
    ["관람 편의", (s) => s.evidence.comfort ?? "확인 자료 없음"],
    ["장점", (s) => s.zone.feature || "확인 자료 없음"],
    ["주의사항", (s) => s.zone.tip || "블록과 열별 안내 확인"],
  ];
  return <section className={panel} aria-label="선택한 좌석 비교">
    <h3 className="font-bold">좌석 비교 <span className="text-sm font-normal text-stone-600">{seats.length}/3</span></h3>
    <div className="mt-3 overflow-x-auto" tabIndex={0} aria-label="좌석 비교표, 가로로 스크롤">
      <table className="w-full border-collapse text-left text-sm leading-6">
        <thead className="bg-stone-100">
          <tr><th className="min-w-28 p-3" scope="col">비교 기준</th>{seats.map((s) =>
            <th className="min-w-48 p-3" key={s.key} scope="col">{s.zone.name}</th>)}</tr>
        </thead>
        <tbody>{rows.map(([label, value]) => <tr key={label} className="border-b border-stone-200 align-top">
          <th scope="row" className="p-3">{label}</th>{seats.map((s) => <td className="p-3" key={s.key}>{value(s)}</td>)}
        </tr>)}</tbody>
      </table>
    </div>
  </section>;
}

function TicketPriceForm({ guide, seats, ticketPrices, onTicketPrice }: {
  guide: SeatGuide; seats: Candidate[]; ticketPrices: Draft["ticketPrices"];
  onTicketPrice: (key: string, price?: number) => void;
}) {
  const [seatKey, setSeatKey] = useState("");
  const [amount, setAmount] = useState("");
  const [message, setMessage] = useState("");

  function apply(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const digits = amount.trim().replaceAll(",", "");
    const price = Number(digits);
    if (!seatKey || !/^\d+$/.test(digits) || !Number.isSafeInteger(price)) {
      setMessage("좌석을 고르고 1인 요금을 원 단위 숫자로 입력해 주세요.");
      return;
    }
    onTicketPrice(seatKey, price);
    setMessage("입력한 요금을 예산 비교에 반영했어요.");
  }

  return <details className={panel} open={guide.key === "nc" || undefined}>
    <summary className="cursor-pointer font-semibold">예매처에서 확인한 가격 입력하기</summary>
    <p className="mt-2 text-sm leading-6 text-stone-700">{guide.key === "nc"
      ? "창원 NC파크는 경기와 좌석에 따라 요금이 달라져요. 예매처에 표시된 1인 요금을 입력하면 예산으로 비교할 수 있어요."
      : "요금표에 정보가 없는 좌석은 해당 경기의 1인 요금을 확인해 입력할 수 있어요."}</p>
    <a className={`mt-1 inline-block text-sm ${link}`} href={guide.ticketUrl ?? guide.sourceUrl} target="_blank" rel="noreferrer">공식 예매처 ↗</a>
    <form onSubmit={apply} className="mt-3 space-y-2">
      <label className="block text-sm font-semibold" htmlFor="ticket-quote-seat">가격을 입력할 좌석</label>
      <select id="ticket-quote-seat" value={seatKey} onChange={(event) => {
        const key = event.target.value;
        setSeatKey(key);
        setAmount(String(ticketPrices[key] ?? ""));
        setMessage("");
      }} className="min-h-11 w-full rounded-xl border border-stone-300 bg-white px-3 text-sm">
        <option value="">좌석 선택</option>
        {seats.map((seat) => <option key={seat.key} value={seat.key}>{seat.zone.name}{seat.price ? ` · ${priceLabel(seat.price)}` : ""}</option>)}
      </select>
      <label className="block text-sm font-semibold" htmlFor="ticket-quote-amount">확인한 1인 요금 (원)</label>
      <input id="ticket-quote-amount" inputMode="numeric" value={amount} onChange={(event) => setAmount(event.target.value)}
        className="min-h-11 w-full rounded-xl border border-stone-300 bg-white px-3 text-sm" />
      <div className="flex flex-wrap gap-2">
        <button className={primary} type="submit">가격 적용</button>
        {ticketPrices[seatKey] !== undefined && <button className={secondary} type="button" onClick={() => {
          onTicketPrice(seatKey);
          setAmount("");
          setMessage("입력한 가격을 지웠어요.");
        }}>입력 가격 지우기</button>}
      </div>
      {message && <p role="status" className="text-sm text-stone-700">{message}</p>}
    </form>
  </details>;
}

export function SeatsStep({ stadium, guide, result, selected, comparison, onCompare, onSelect, preferences, ticketPrices, onTicketPrice }: {
  stadium: Stadium; guide?: SeatGuide; result: ReturnType<typeof rankSeats>; selected: string; comparison: string[];
  onCompare: (seat: Candidate) => void; onSelect: (seat: Candidate) => void; preferences: Preferences;
  ticketPrices: Draft["ticketPrices"]; onTicketPrice: (key: string, price?: number) => void;
}) {
  const compared = comparison.map((key) => result.allowed.find((seat) => seat.key === key)).filter((s): s is Candidate => Boolean(s));
  const quoteSeats = result.candidates.filter((seat) => !seat.tariff?.groups && !seat.price?.source);
  function seatCard(seat: Candidate, rank?: number) {
    const zone = seat.zone;
    const comparing = comparison.includes(seat.key);
    const chosen = selected === seat.key;
    const available = result.allowed.includes(seat);
    return <article key={seat.key} className={`${panel} ${chosen ? "ring-2 ring-emerald-700" : ""}`}>
      {rank && <p className="mb-1 text-xs font-bold text-emerald-800">추천 {rank}위</p>}
      <h3 className="text-lg font-bold">{zone.name}</h3>
      <p className="mt-1 text-sm text-stone-700">{location(seat)}</p>
      <p className="mt-2 text-sm"><PriceText seat={seat} /></p>
      <ul className="mt-3 space-y-1 text-sm leading-6 text-stone-700">
        {[zone.feature, zone.recommendation && `추천 대상 · ${zone.recommendation}`, zone.tip && `주의 · ${zone.tip}`]
          .filter(Boolean).map((item, index) => <li key={index}>{item}</li>)}
      </ul>
      {seat.reasons.length > 0 && <p className="mt-3 rounded-lg bg-emerald-50 p-2.5 text-sm leading-6 text-emerald-950">
        {seat.reasons.slice(0, 2).join(" ")}
      </p>}
      {seat.limits.length > 0 && <p className="mt-2 text-sm leading-6 text-stone-700">{seat.limits.join(" ")}</p>}
      {seat.partyMismatch && <p className="mt-2 text-sm text-stone-700">관람 인원과 일치하는 권종을 선택해 주세요.</p>}
      <a href={seatReviewUrl(stadium.name, zone)} target="_blank" rel="noreferrer" className={`mt-3 inline-block text-sm ${link}`}>실제 시야 후기 ↗</a>
      <div className="mt-3 flex flex-wrap gap-2">
        <button type="button" className={secondary} aria-pressed={comparing} aria-label={`${zone.name} 비교`}
          disabled={!available || (!comparing && comparison.length >= 3)} onClick={() => onCompare(seat)}>{comparing ? "비교에서 빼기" : "비교에 담기"}</button>
        <button type="button" className={primary} aria-pressed={chosen} aria-label={`${zone.name} 선택`}
          disabled={!available} onClick={() => onSelect(seat)}>{chosen ? "선택한 좌석" : "이 좌석 선택"}</button>
      </div>
    </article>;
  }
  return <div className="space-y-4">
    <Notice>좌석 종류를 비교해 계획에 담아요. 예매 가능 여부와 경기별 요금은 공식 예매 화면에서 확인해 주세요.</Notice>
    {guide && <details className={panel}>
      <summary className="cursor-pointer font-semibold">{guide.team} 좌석 배치도 보기</summary>
      <div className="mt-3"><SeatMap key={guide.key} stadium={stadium.name} guide={guide} /></div>
    </details>}
    {guide && quoteSeats.length > 0 && <TicketPriceForm key={guide.key} guide={guide} seats={quoteSeats}
      ticketPrices={ticketPrices} onTicketPrice={onTicketPrice} />}
    {!result.top.length && <Notice>{result.allowed.length > 0
      ? "가격과 좌석 특징을 함께 확인한 맞춤 추천이 부족해요. 아래에서 확인 가능한 좌석을 비교해 보세요."
      : "선택한 조건으로 담을 수 있는 좌석이 없어요. 예산을 변경하거나 구장 좌석 안내에서 확인해 주세요."}</Notice>}
    {preferences.avoid.includes("obstruction") && <p className="text-xs leading-5 text-stone-600">열·번호별 시야는 후기로 확인해 주세요. 안내에 표시된 구조물 정보를 추천에 반영했어요.</p>}
    {result.top.map((seat, i) => seatCard(seat, i + 1))}
    {result.more.length > 0 && <details className={panel} open={result.top.length === 0 || undefined}>
      <summary className="cursor-pointer font-semibold">다른 좌석 보기 ({result.more.length}개)</summary>
      <div className="mt-3 space-y-2">{result.more.map((s) => seatCard(s))}</div>
    </details>}
    {result.unpriced.length > 0 && <details className={panel} open={result.top.length === 0 || undefined}>
      <summary className="cursor-pointer font-semibold">가격 확인이 필요한 좌석 ({result.unpriced.length}개)</summary>
      <p className="mt-2 text-sm text-stone-600">예산과 비교하려면 해당 경기의 요금을 확인해 주세요.</p>
      <div className="mt-3 space-y-2">{result.unpriced.map((s) => seatCard(s))}</div>
    </details>}
    {result.references.length > 0 && <details className={panel}>
      <summary className="cursor-pointer font-semibold">요금표 또는 결제 단위 확인 ({result.references.length}개)</summary>
      <div className="mt-3 space-y-2">{result.references.map((s) => seatCard(s))}</div>
    </details>}
    {result.limited.length > 0 && <details className={panel}>
      <summary className="cursor-pointer font-semibold">이용 조건이 있는 좌석 ({result.limited.length}개)</summary>
      <div className="mt-3 space-y-2">{result.limited.map((s) => seatCard(s))}</div>
    </details>}
    {result.overBudget.length > 0 && <p className="text-xs leading-6 text-stone-600">비교에 사용한 요금이 예산을 넘는 좌석 {result.overBudget.length}개를 제외했어요.</p>}
    {compared.length > 0 && <CompareTable seats={compared} />}
    <Link to={`/stadium/${stadium.id}`} target="_blank" className={`inline-block text-sm ${link}`}>구장 상세 열기 ↗</Link>
  </div>;
}

const categories = {
  "치킨·버거": /치킨|버거|핫도그|닭강정|통닭|피자/,
  분식: /분식|라면|쫄면|만두|떡볶이|어묵|튀김|면류/,
  "식사·안주": /족발|고기|새우|한식|도시락|맥주|식당|국수/,
  "음료·간식": /음료|커피|스타벅스|빵|디저트|간식|아이스크림|스낵/,
};
const foodCategories = (food: Food) => {
  const matched = Object.entries(categories).filter(([, re]) => re.test([food.name, food.menu].join(" "))).map(([label]) => label);
  return matched.length ? matched : ["기타"];
};
export const foodPrice = (food: Food) => typeof food.price === "number" && Number.isSafeInteger(food.price) && food.price >= 0 ? food.price : undefined;
const explicitBlock = (value: string) => value.trim().match(/^(\d{2,3}[A-Z]?)\s*(블록|구역)$/)?.[1];

export function FoodsStep({ stadium, selected, onToggle, seat }: {
  stadium: Stadium; selected: Food[]; onToggle: (food: Food) => void; seat?: Candidate;
}) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("전체");
  const options = Array.from(new Map(stadium.foods.map((food) => [foodKey(food), food])).values());
  const seenCategories = ["전체", ...new Set(options.flatMap(foodCategories))];
  const nameQuery = query.trim().toLowerCase();
  const filtered = options.filter((food) =>
    (filter === "전체" || foodCategories(food).includes(filter))
    && [food.name, food.menu, food.where, food.note].join(" ").toLowerCase().includes(nameQuery));
  const seatBlock = explicitBlock(seat?.zone.section ?? "");

  return <div className="space-y-4">
    <section className={panel}>
      <label htmlFor="food-search" className="font-bold">먹거리 검색</label>
      <input id="food-search" type="search" value={query} onChange={(e) => setQuery(e.target.value)}
        placeholder="메뉴 또는 위치" className="mt-2 min-h-11 w-full rounded-xl border border-stone-300 px-3 text-sm" />
      <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="음식 종류">
        {seenCategories.map((c) => <Choice key={c} selected={c === filter} onClick={() => setFilter(c)}>{c}</Choice>)}
      </div>
    </section>
    <section className={panel} aria-label="선택한 먹거리">
      <h3 className="font-bold">선택한 먹거리 ({selected.length}개)</h3>
      {selected.length ? <ul className="mt-2 flex flex-wrap gap-2">{selected.map((food) => <li key={foodKey(food)}>
        <button type="button" className={secondary} onClick={() => onToggle(food)} aria-label={`${food.name} 빼기`}>{food.name} ×</button>
      </li>)}</ul> : <p className="mt-2 text-sm text-stone-600">원하는 메뉴를 담거나 바로 다음 단계로 넘어갈 수 있어요.</p>}
    </section>
    {!filtered.length && <Notice>{options.length ? "검색 조건에 맞는 먹거리가 없어요." : "이 구장에 등록된 먹거리 정보가 없어요."}</Notice>}
    <div className="grid gap-3 sm:grid-cols-2">
      {filtered.map((food) => {
        const sample = /예시/.test([food.name, food.where, food.note].join(" "));
        const added = selected.some((entry) => foodKey(entry) === foodKey(food));
        const price = foodPrice(food);
        const near = seatBlock && explicitBlock(food.where ?? "") === seatBlock;
        return <article className={panel} key={foodKey(food)}>
          {food.photoUrl && <img src={food.photoUrl} alt={food.menu || food.name} loading="lazy" className="mb-3 max-h-40 w-full rounded-lg object-cover" />}
          <h3 className="font-bold">{food.name}</h3>
          {food.menu && <p className="mt-1 text-sm">{food.menu}</p>}
          <p className="mt-1 text-sm leading-6 text-stone-700">{food.where || "위치 확인 필요"}</p>
          {near && <p className="text-sm font-semibold text-emerald-800">선택 좌석과 같은 블록에 있어요.</p>}
          <p className="text-sm leading-6 text-stone-700">{food.note}</p>
          <p className="mt-2 text-sm font-semibold">{price === undefined ? "가격 확인 필요" : won(price)}</p>
          {sample ? <p className="mt-2 text-xs text-stone-600">예시 정보 · 공식 매장 안내를 확인해 주세요.</p>
            : <button type="button" className={added ? secondary : primary} aria-pressed={added} onClick={() => onToggle(food)}
                aria-label={`${food.name} ${added ? "선택 취소" : "담기"}`}>{added ? "선택 취소" : "계획에 담기"}</button>}
        </article>;
      })}
    </div>
  </div>;
}

const officialParking: Record<string, { url: string; note?: string }> = {
  jamsil: { url: "https://stadium.seoul.go.kr/about/park-info", note: "잠실종합운동장 경기일 선불 주차 요금은 소형 6,000원, 대형 12,000원이에요." },
  gocheok: { url: "https://heroesbaseball.co.kr/heroes/stadium/parking.do", note: "프로야구 홈경기일 일반 차량은 돔 내부 주차가 제한돼요. 인근 주차장을 확인해 주세요." },
  incheon: { url: "https://www.ssglanders.com/stadium/parking", note: "문학경기장 전일 주차권의 일반 승용차 요금은 2,000원이에요." },
  suwon: { url: "https://www.ktwiz.co.kr/wizpark/parking" },
  gwangju: { url: "https://tigers.co.kr/contents/notice?page=1&searchFilter=100&searchKeyword=%EC%A3%BC%EC%B0%A8" },
  sajik: { url: "https://www.busan.go.kr/stadium/sfcomplexlocation" },
};

export function travelNotes(stadium: Stadium, transport: Draft["transport"]): string[] {
  if (transport !== "car") return stadium.transit.map((entry) => `${entry.title} · ${entry.body}`);
  const verified = officialParking[stadium.id]?.note;
  return verified ? [verified, ...stadium.parking] : stadium.parking;
}

export function TravelStep({ stadium, guide, draft, update }: StepProps & { stadium: Stadium; guide?: SeatGuide }) {
  const notes = travelNotes(stadium, draft.transport);
  const parkingUrl = draft.transport === "car" ? officialParking[stadium.id]?.url : undefined;
  return <div className="space-y-4">
    <section className={panel} aria-label="이동 수단">
      <h3 className="mb-3 font-bold">어떻게 이동할까요?</h3>
      <div className="grid grid-cols-2 gap-2">
        <Choice selected={draft.transport === "public"} onClick={() => update({ transport: "public" })}>{transportLabel.public}</Choice>
        <Choice selected={draft.transport === "car"} onClick={() => update({ transport: "car" })}>{transportLabel.car}</Choice>
      </div>
    </section>
    {draft.transport && <section className={panel} aria-label="교통 및 주차 안내">
      <h3 className="font-bold">{draft.transport === "car" ? "주차 및 차량 접근" : "구장까지 대중교통"}</h3>
      {notes.length ? <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-6">{notes.map((n, i) => <li key={i}>{n}</li>)}</ul>
        : <p className="mt-2 text-sm text-stone-600">등록된 정보가 없어요. 방문 전 운영 안내를 확인해 주세요.</p>}
      <div className="mt-4 flex flex-wrap gap-4 text-sm">
        {stadium.mapUrl && <a className={link} target="_blank" rel="noreferrer" href={stadium.mapUrl}>지도에서 길찾기 ↗</a>}
        {parkingUrl ? <a className={link} target="_blank" rel="noreferrer" href={parkingUrl}>공식 주차 안내 ↗</a>
          : guide?.sourceUrl && <a className={link} target="_blank" rel="noreferrer" href={guide.sourceUrl}>구단 공식 안내 ↗</a>}
      </div>
    </section>}
  </div>;
}

