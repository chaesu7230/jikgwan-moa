import { useRef, useState } from "react";
import { Link } from "react-router";
import { CircleCheck } from "lucide-react";
import type { Food, SeatGuide, Stadium } from "../stadiums";
import { budgetLabel, priceLabel, rangeLabel, styles, won, type Candidate } from "./recommend";
import { transportLabel, type Draft } from "./storage";
import { foodPrice, panel, PriceText, primary, secondary, travelNotes } from "./Steps";

export function PlanSummary({ draft, stadium, guide, seat, foods, saving, onSave, onEdit, onReset, accountSaved = false, busy = false }: {
  draft: Draft; stadium: Stadium; guide?: SeatGuide; seat: Candidate; foods: Food[]; saving: string;
  onSave: () => boolean | Promise<boolean>; onEdit: () => void; onReset: () => void;
  accountSaved?: boolean; busy?: boolean;
}) {
  const savedDialog = useRef<HTMLDialogElement>(null);
  const [shared, setShared] = useState("");
  const [copyStatus, setCopyStatus] = useState("");
  const knownFoods = foods.map(foodPrice).filter((price): price is number => price !== undefined);
  const foodTotal = knownFoods.reduce((sum, value) => sum + value, 0);
  const seatMin = seat.price?.groupTotal?.[0] ?? (seat.price?.min ?? 0) * draft.partySize;
  const seatMax = seat.price?.groupTotal?.[1] ?? (seat.price?.max ?? 0) * draft.partySize;
  const seatTotal = seat.price ? rangeLabel(seatMin, seatMax) : "가격 확인 필요";
  const budgetTotal = seat.price || knownFoods.length ? rangeLabel(seatMin + foodTotal, seatMax + foodTotal) : "확인된 금액 없음";
  const unknown = [...(seat.price ? [] : [seat.zone.name]), ...foods.filter((food) => foodPrice(food) === undefined).map((food) => food.name)];
  const transport = draft.transport ? transportLabel[draft.transport] : "미선택";
  const notes = travelNotes(stadium, draft.transport);
  const location = [seat.zone.side, seat.zone.section].filter(Boolean).join(" · ");
  const why = seat.reasons.slice(0, 2).join(" ") || seat.zone.feature;
  const foodText = (food: Food) => {
    const price = foodPrice(food);
    return [food.name, food.menu, food.where, price === undefined ? "가격 확인 필요" : won(price)].filter(Boolean).join(" · ");
  };

  async function share() {
    const text = [
      "⚾ 나의 직관 계획",
      [stadium.name, guide?.team, draft.date, `${draft.partySize}명`].filter(Boolean).join(" · "),
      `좌석 · ${seat.zone.name} ${location} (${seat.price?.groupTotal ? `${draft.partySize}인권 총 ${seatTotal}` : seat.price ? `1인당 ${priceLabel(seat.price)}` : "가격 확인 필요"})`,
      `먹거리 · ${foods.map(foodText).join(" / ") || "선택 없음"}`,
      `교통 · ${transport}`, ...notes,
      `확인된 금액 · ${budgetTotal}`,
      ...(unknown.length ? [`가격 확인 필요 · ${unknown.join(", ")}`] : []),
      "경기별 예매가와 운영 여부는 구단 안내에서 확인해 주세요.",
    ].join("\n");
    try {
      await navigator.clipboard.writeText(text);
      setShared("");
      setCopyStatus("요약을 복사했어요.");
    } catch {
      setShared(text);
      setCopyStatus("아래 요약을 선택해 복사해 주세요.");
    }
  }

  return <div className="space-y-4">
    <div className="grid gap-4 sm:grid-cols-2">
      <section className={panel}>
        <h3 className="font-bold text-emerald-900">방문 정보</h3>
        <p className="mt-2 font-semibold">{stadium.name}{guide && stadium.seatGuides && stadium.seatGuides.length > 1 ? ` · ${guide.team}` : ""}</p>
        <p className="mt-1 text-sm text-stone-700">{draft.partySize}명{draft.date ? " · " + draft.date : ""}</p>
        <p className="mt-1 text-sm text-stone-700">1인 좌석 예산 · {budgetLabel(draft.budget)}</p>
      </section>
      <section className={panel}>
        <h3 className="font-bold text-emerald-900">선택 좌석</h3>
        <p className="mt-2 font-semibold">{seat.zone.name}</p>
        {location && <p className="mt-1 text-sm text-stone-700">{location}</p>}
        <p className="mt-2 text-sm">{seat.price && !seat.price.groupTotal && "1인당 "}<PriceText seat={seat} /></p>
        {draft.preferences.style && why && <p className="mt-2 text-sm leading-6 text-stone-700">{styles[draft.preferences.style].label} · {why}</p>}
      </section>
      <section className={panel}>
        <h3 className="font-bold text-emerald-900">먹거리</h3>
        {foods.length ? <ul className="mt-2 list-disc space-y-2 pl-4 text-sm leading-6">{foods.map((f) => <li key={foodText(f)}>{foodText(f)}</li>)}</ul>
          : <p className="mt-2 text-sm text-stone-600">선택한 먹거리가 없어요.</p>}
      </section>
      <section className={panel}>
        <h3 className="font-bold text-emerald-900">교통</h3>
        <p className="mt-2 font-semibold">{transport}</p>
        {notes.length ? <ul className="mt-2 list-disc space-y-2 pl-4 text-sm leading-6">{notes.map((note, i) => <li key={i}>{note}</li>)}</ul>
          : <p className="mt-2 text-sm text-stone-600">구장 방문 안내를 확인해 주세요.</p>}
      </section>
    </div>
    <section className="rounded-2xl bg-emerald-50 p-4 ring-1 ring-emerald-200 sm:p-5">
      <h3 className="font-bold text-emerald-950">예산 요약</h3>
      <dl className="mt-3 space-y-2 text-sm">
        <div className="flex flex-wrap justify-between gap-1"><dt>좌석 ({draft.partySize}명)</dt><dd className="font-semibold">{seatTotal}</dd></div>
        <div className="flex flex-wrap justify-between gap-1"><dt>먹거리 (메뉴당 1개)</dt><dd className="font-semibold">{knownFoods.length ? won(foodTotal) : foods.length ? "가격 확인 필요" : "선택 없음"}</dd></div>
        <div className="flex flex-wrap justify-between gap-1 border-t border-emerald-200 pt-3"><dt className="font-bold">확인 가능한 항목 합계</dt><dd className="font-bold">{budgetTotal}</dd></div>
      </dl>
      {unknown.length > 0 && <p className="mt-3 text-sm leading-6">금액 미확인 · {unknown.join(", ")}</p>}
      <p className="mt-3 text-xs leading-5 text-stone-700">참고 금액이에요. 경기별 요금과 수수료, 교통비는 예매 및 방문 전에 확인해 주세요.</p>
    </section>
    <div className="flex flex-wrap gap-2">
      <button type="button" className={primary} disabled={busy} onClick={async () => { if (await onSave()) savedDialog.current?.showModal(); }}>{busy ? "처리 중…" : "계획 저장하기"}</button>
      <button type="button" className={secondary} onClick={onEdit}>계획 수정하기</button>
      <button type="button" className={secondary} onClick={share}>계획 공유하기</button>
      <button type="button" className={secondary} onClick={onReset}>처음부터 다시 만들기</button>
    </div>
    <dialog ref={savedDialog} aria-labelledby="plan-saved-title" aria-describedby="plan-saved-description"
      className="fixed inset-0 m-auto w-[calc(100%_-_2rem)] max-w-sm rounded-2xl bg-white p-6 text-stone-900 shadow-xl backdrop:bg-stone-900/60">
      <CircleCheck aria-hidden="true" className="mb-3 text-emerald-800" size={28} />
      <h3 id="plan-saved-title" className="text-xl font-bold">계획 저장 완료</h3>
      <p id="plan-saved-description" className="mt-2 text-sm leading-6 text-stone-700">{accountSaved ? "내 계정에 저장했어요. 다른 기기에서도 같은 계정으로 다시 열 수 있어요." : "이 브라우저에 저장했어요. 위의 저장한 계획에서 다시 열 수 있어요."}</p>
      <form method="dialog" className="mt-5 flex flex-wrap justify-end gap-2">
        <Link to="/" className={secondary}>경기장 목록으로</Link>
        <button className={primary} type="submit" autoFocus>확인</button>
      </form>
    </dialog>
    <p role="status" className="text-sm leading-6 text-stone-700">{[saving, copyStatus].filter(Boolean).join(" ")}</p>
    {shared && <textarea aria-label="공유할 직관 계획" value={shared} readOnly onFocus={(e) => e.currentTarget.select()}
      className="min-h-32 w-full rounded-xl border border-stone-300 bg-white p-3 text-sm" />}
  </div>;
}
