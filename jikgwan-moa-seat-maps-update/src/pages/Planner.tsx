import { useEffect, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router";
import { useAuth } from "../auth";
import { useStadiums, type Food, type Stadium } from "../stadiums";
import { foodKey, rankSeats, type Candidate } from "../planner/recommend";
import { newDraft, readPlans, savePlan, deleteLocalPlan, readRemotePlans, saveRemotePlan,
  deleteRemotePlan, type Draft, type SavedPlan } from "../planner/storage";
import { FoodsStep, Notice, panel, PreferencesStep, primary, SeatsStep, secondary, TravelStep, VisitStep } from "../planner/Steps";
import { PlanSummary } from "../planner/Summary";

const steps = ["구장 및 방문 조건 선택", "관람 취향 선택", "맞춤 좌석 추천 및 비교", "먹거리 선택", "교통 및 주차 확인", "나의 직관 계획"] as const;

export default function Planner() {
  const { data, error } = useStadiums();
  const { session } = useAuth();
  const token = session?.token;
  const [search] = useSearchParams();
  const initialStadium = search.get("stadium") ?? "";
  return <main className="min-h-screen bg-stone-50 text-stone-900 [word-break:keep-all]">
    <header className="bg-emerald-900 px-5 pb-8 pt-6 text-white">
      <div className="mx-auto max-w-4xl">
        <Link to="/" className="inline-block py-2 text-sm font-semibold text-emerald-100 hover:underline">← 경기장 목록</Link>
        <h1 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">나만의 직관 플래너</h1>
      </div>
    </header>
    <div className="mx-auto max-w-4xl px-4 pb-12 pt-5 sm:px-5">
      {error ? <Notice>구장 정보를 불러오지 못했어요. <button className="font-semibold underline" onClick={() => location.reload()}>다시 불러오기</button></Notice>
        : data?.length ? <PlannerForm key={JSON.stringify([initialStadium, token ?? null])} stadiums={data} initialStadium={initialStadium} token={token} />
        : <Notice>{data ? "등록된 구장 정보가 없어요." : "구장 정보를 불러오는 중이에요…"}</Notice>}
    </div>
  </main>;
}

// 계정이나 로그인 상태가 바뀌면 key가 바뀌어 이전 계정의 계획과 편집 상태를 초기화한다.
function PlannerForm({ stadiums, initialStadium, token }: { stadiums: Stadium[]; initialStadium: string; token?: string }) {
  const [draft, setDraft] = useState(() => newDraft(stadiums.some((s) => s.id === initialStadium) ? initialStadium : ""));
  const [step, setStep] = useState(0);
  const [comparison, setComparison] = useState<string[]>([]);
  const [saved, setSaved] = useState<SavedPlan[]>(() => token ? [] : readPlans());
  const [loading, setLoading] = useState(Boolean(token));
  const [loadError, setLoadError] = useState("");
  const [reload, setReload] = useState(0);
  const [busy, setBusy] = useState(false);
  const operation = useRef(false);
  const [editingId, setEditingId] = useState("");
  const [status, setStatus] = useState("");
  const heading = useRef<HTMLHeadingElement>(null);
  const shouldFocus = useRef(false);

  useEffect(() => {
    if (shouldFocus.current) {
      heading.current?.focus();
      shouldFocus.current = false;
    }
  }, [step]);

  useEffect(() => {
    if (!token) {
      const refresh = () => setSaved(readPlans());
      window.addEventListener("storage", refresh);
      return () => window.removeEventListener("storage", refresh);
    }
    let active = true;
    setLoading(true);
    setLoadError("");
    readRemotePlans(token)
      .then((plans) => { if (active) setSaved(plans); })
      .catch((error: unknown) => {
        if (active) setLoadError(error instanceof Error ? error.message : "직관 계획을 불러오지 못했어요.");
      })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [token, reload]);

  const stadium = stadiums.find((s) => s.id === draft.stadiumId);
  const guide = stadium?.seatGuides?.find((g) => g.key === draft.guideKey) ?? stadium?.seatGuides?.[0];
  const results = stadium ? rankSeats(stadium, guide?.key ?? "", draft.budget, draft.preferences, draft.ticketPrices, draft.partySize) : null;
  const seat = results?.allowed.find((entry) => entry.key === draft.seatKey);
  const foods = Array.from(new Map(stadium?.foods.map((f) => [foodKey(f), f])).values())
    .filter((food) => draft.foodKeys.includes(foodKey(food)));
  const visibleComparison = comparison.filter((id) => results?.allowed.some((entry) => entry.key === id));
  const canAdvance = [Boolean(stadium && draft.budget), Boolean(draft.preferences.style), Boolean(seat), true, Boolean(draft.transport)][step];

  const update = (fields: Partial<Draft>) => {
    setDraft((current) => {
      const next = { ...current, ...fields };
      if (next.stadiumId !== current.stadiumId || next.guideKey !== current.guideKey || next.date !== current.date) next.ticketPrices = {};
      return next;
    });
    if ("guideKey" in fields) setComparison([]);
    setStatus("");
  };

  const changeStadium = (stadiumId: string) => {
    if (stadiumId === draft.stadiumId) return;
    update({ stadiumId, guideKey: "", seatKey: "", foodKeys: [], transport: "" });
  };

  const goTo = (next: number) => {
    if (next === step) {
      heading.current?.focus();
      return;
    }
    shouldFocus.current = true;
    setStep(next);
    setStatus("");
  };

  const toggleCompare = (entry: Candidate) => setComparison(visibleComparison.includes(entry.key)
    ? visibleComparison.filter((id) => id !== entry.key)
    : [...visibleComparison, entry.key].slice(0, 3));

  const toggleFood = (food: Food) => {
    const id = foodKey(food);
    update({ foodKeys: draft.foodKeys.includes(id) ? draft.foodKeys.filter((key) => key !== id) : [...draft.foodKeys, id] });
  };

  const changeTicketPrice = (id: string, price?: number) => {
    const ticketPrices = { ...draft.ticketPrices };
    if (price === undefined) delete ticketPrices[id];
    else ticketPrices[id] = price;
    update({ ticketPrices });
  };

  const openPlan = (plan: SavedPlan) => {
    const target = stadiums.find((s) => s.id === plan.draft.stadiumId);
    const key = target?.seatGuides?.find((g) => g.key === plan.draft.guideKey)?.key ?? target?.seatGuides?.[0]?.key ?? "";
    const validSeat = target && rankSeats(target, key, plan.draft.budget, plan.draft.preferences, plan.draft.ticketPrices, plan.draft.partySize)
      .allowed.some((entry) => entry.key === plan.draft.seatKey);
    setDraft({ ...plan.draft, stadiumId: target?.id ?? "", guideKey: key, seatKey: validSeat ? plan.draft.seatKey : "" });
    setEditingId(plan.id);
    setComparison([]);
    goTo(!target || !plan.draft.budget ? 0 : !plan.draft.preferences.style ? 1 : !validSeat ? 2 : !plan.draft.transport ? 4 : 5);
    setStatus(target ? "저장한 계획을 불러왔어요." : "저장한 구장 정보가 바뀌었어요. 방문 구장을 다시 선택해 주세요.");
  };

  const store = async (): Promise<boolean> => {
    if (!stadium || !seat || !draft.transport || loading || operation.current) return false;
    const existing = saved.find((item) => item.id === editingId);
    if (editingId && !existing) {
      setStatus("수정할 계획을 찾을 수 없어요. 저장 목록을 확인해 주세요.");
      return false;
    }
    operation.current = true;
    setBusy(true);
    setStatus("");
    try {
      const nextDraft = { ...draft, guideKey: guide?.key ?? "", foodKeys: foods.map(foodKey) };
      const plan = token
        ? await saveRemotePlan(token, nextDraft, existing)
        : savePlan(nextDraft, existing);
      setEditingId(plan.id);
      if (token) {
        setSaved((current) => [plan, ...current.filter((item) => item.id !== plan.id)]
          .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)));
      } else {
        setSaved(readPlans());
      }
      setStatus(token ? "내 계정에 계획을 저장했어요." : "이 브라우저에 계획을 저장했어요.");
      return true;
    } catch (error: unknown) {
      setStatus(token
        ? (error instanceof Error ? error.message : "직관 계획을 저장하지 못했어요.")
        : "브라우저 저장 공간을 사용할 수 없어요. 공유하기에서 계획을 텍스트로 복사할 수 있어요.");
      return false;
    } finally {
      operation.current = false;
      setBusy(false);
    }
  };

  const remove = async (plan: SavedPlan) => {
    if (loading || operation.current || !window.confirm("이 직관 계획을 삭제할까요?")) return;
    operation.current = true;
    setBusy(true);
    setStatus("");
    try {
      if (token) await deleteRemotePlan(token, plan.id);
      else deleteLocalPlan(plan.id);
      setSaved((current) => current.filter((item) => item.id !== plan.id));
      if (editingId === plan.id) reset();
      setStatus("직관 계획을 삭제했어요.");
    } catch (error: unknown) {
      setStatus(error instanceof Error ? error.message : "직관 계획을 삭제하지 못했어요.");
    } finally {
      operation.current = false;
      setBusy(false);
    }
  };

  const reset = () => {
    setDraft(newDraft());
    setEditingId("");
    setComparison([]);
    goTo(0);
  };
  const props = { draft, update };

  return <fieldset disabled={busy} aria-busy={busy} className="m-0 min-w-0 w-full space-y-5 border-0 p-0">
    <details className={panel}>
      <summary className="cursor-pointer font-bold">저장한 계획 <span className="ml-1 text-sm font-normal text-stone-600">{saved.length}개</span></summary>
      <p className="mt-2 text-sm text-stone-600">{token
        ? "로그인한 계정에 저장돼요. 다른 기기에서도 같은 계정으로 확인할 수 있어요."
        : "이 브라우저에만 저장돼요. 계정에 저장하려면 로그인해 주세요."}</p>
      {!token && <Link to="/login" className="mt-1 inline-block text-sm font-semibold text-emerald-800 underline">로그인하기</Link>}
      {loading ? <p role="status" className="mt-2 text-sm text-stone-600">저장한 계획을 불러오는 중이에요…</p>
        : loadError ? <p role="alert" className="mt-2 text-sm text-red-700">{loadError} <button type="button" className="font-semibold underline" onClick={() => { setLoading(true); setReload((n) => n + 1); }}>다시 불러오기</button></p>
        : saved.length ? <ul className="mt-3 grid gap-2 sm:grid-cols-2">{saved.map((plan) => (
          <li key={plan.id} className="flex items-stretch gap-2">
            <button type="button" onClick={() => openPlan(plan)} className={`${secondary} min-w-0 flex-1 flex-wrap justify-between gap-1 text-left`}>
              <span>{stadiums.find((entry) => entry.id === plan.draft.stadiumId)?.name ?? "구장 다시 선택"}</span>
              <span className="text-xs font-normal text-stone-600">{plan.draft.date || "날짜 미정"} · {plan.draft.partySize}명</span>
            </button>
            <button type="button" className={`${secondary} shrink-0 text-red-700`} onClick={() => void remove(plan)} aria-label={`${stadiums.find((entry) => entry.id === plan.draft.stadiumId)?.name ?? "직관"} 계획 삭제`}>삭제</button>
          </li>
        ))}</ul> : <p className="mt-2 text-sm text-stone-600">아직 저장한 계획이 없어요.</p>}
    </details>
    <section aria-label="플래너 진행 상태">
      <p className="mb-2 text-xs font-bold text-emerald-800">STEP {step + 1} / {steps.length}</p>
      <h2 ref={heading} tabIndex={-1} className="text-2xl font-bold tracking-tight outline-none">{steps[step]}</h2>
      <div role="progressbar" aria-label="플래너 진행률" aria-valuemin={0} aria-valuemax={steps.length} aria-valuenow={step + 1}
        className="mt-3 h-2 overflow-hidden rounded-full bg-stone-200">
        <div className="h-full bg-emerald-700" style={{ width: `${100 * (step + 1) / steps.length}%` }} />
      </div>
      {stadium && step > 0 && <p className="mt-2 text-sm text-stone-600">{stadium.name} · {draft.partySize}명</p>}
    </section>
    {step === 0 && <VisitStep {...props} stadiums={stadiums} stadium={stadium} selectStadium={changeStadium} />}
    {step === 1 && <PreferencesStep value={draft.preferences} onChange={(preferences) => update({ preferences })} />}
    {step === 2 && stadium && results && <SeatsStep stadium={stadium} guide={guide} result={results}
      selected={seat?.key ?? ""} comparison={visibleComparison} onCompare={toggleCompare}
      onSelect={(entry) => update({ seatKey: entry.key })} preferences={draft.preferences}
      ticketPrices={draft.ticketPrices} onTicketPrice={changeTicketPrice} />}
    {step === 3 && stadium && <FoodsStep key={stadium.id} stadium={stadium} selected={foods} onToggle={toggleFood} seat={seat} />}
    {step === 4 && stadium && <TravelStep {...props} stadium={stadium} guide={guide} />}
    {step === 5 && stadium && seat && <PlanSummary draft={draft} stadium={stadium} guide={guide} seat={seat} foods={foods} saving={status}
      onSave={store} onEdit={() => goTo(0)} onReset={reset} accountSaved={Boolean(token)} busy={busy || loading} />}
    {step !== 5 && status && <p role="status" className="text-sm text-stone-700">{status}</p>}
    <nav aria-label="플래너 단계 이동" className="flex items-center justify-between gap-2 border-t border-stone-200 pt-4">
      {step > 0 ? <button type="button" className={secondary} onClick={() => goTo(step - 1)}>← 이전</button> : <span />}
      {step < steps.length - 1 && <button type="button" className={primary} disabled={!canAdvance} onClick={() => goTo(step + 1)}>
        {step === 4 ? "계획 보기 →" : "다음 →"}
      </button>}
      {step === steps.length - 1 && <Link to="/" className={secondary}>경기장 목록으로 →</Link>}
    </nav>
  </fieldset>;
}
