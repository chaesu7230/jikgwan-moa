import { useCallback, useEffect, useState, type ReactNode } from "react";
import { panel, secondary } from "../planner/Steps";
import { adminFetch, type AdminDetail, type AdminTransit, type AdminZone } from "./api";
import { fromPriceValues, priceFields, priceSummary, toPriceValues } from "./price";
import { fromValues, RecordForm, toValues, type FieldSpec, type Values } from "./RecordForm";
import { Status } from "./ui";

export type Section = "stadium" | "zones" | "transit";

const stadiumFields: FieldSpec[] = [
  { key: "name", label: "경기장 이름", required: true, maxLength: 60 },
  { key: "team", label: "홈 구단", required: true, maxLength: 60 },
  { key: "address", label: "주소", required: true, maxLength: 200, wide: true },
  { key: "capacity", label: "수용 인원", maxLength: 60, hint: "예: 약 2만 3천 석" },
  { key: "color", label: "대표 색", type: "color", hint: "#RRGGBB 형식. 목록 카드와 상세 상단 배경에 쓰여요." },
  { key: "intro", label: "소개", type: "textarea", maxLength: 1000 },
  { key: "map_url", label: "지도 링크", type: "url", wide: true, hint: "http(s):// 로 시작하는 주소" },
];

const zoneFields = (guides: AdminDetail["guides"]): FieldSpec[] => [
  { key: "guide_key", label: "좌석 안내", type: "select", required: true, options: guides.map((g) => ({ value: g.key, label: g.team })) },
  { key: "name", label: "구역 이름", required: true, maxLength: 80 },
  { key: "section", label: "블록·위치", maxLength: 200, hint: "예: 101~105블록" },
  { key: "side", label: "방향", maxLength: 60, hint: "예: 1루, 3루, 중앙, 외야" },
  { key: "seat_order", label: "표시 순서", type: "number", hint: "작은 숫자가 먼저 나와요." },
  { key: "link", label: "참고 링크", type: "url" },
  { key: "feature", label: "시야·특징", type: "textarea", maxLength: 500 },
  { key: "recommendation", label: "추천 대상", type: "textarea", maxLength: 500 },
  { key: "tip", label: "팁", type: "textarea", maxLength: 500 },
];

const transitFields: FieldSpec[] = [
  { key: "kind", label: "종류", type: "select", required: true, options: [{ value: "transit", label: "대중교통" }, { value: "parking", label: "주차" }] },
  { key: "title", label: "제목", maxLength: 100, hint: "대중교통은 꼭 적어 주세요. 예: 지하철" },
  { key: "body", label: "내용", type: "textarea", required: true, maxLength: 1000 },
];

// 선택한 경기장 하나의 기본 정보·좌석 구역·교통/주차를 고친다.
export function StadiumEditor({ token, stadiumId, section, onError, onSaved }: {
  token: string; stadiumId: string; section: Section; onError: (status: number) => void; onSaved: () => void;
}) {
  const [detail, setDetail] = useState<AdminDetail | null>(null);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [editing, setEditing] = useState<number | null>(null);
  const [guide, setGuide] = useState("");

  const load = useCallback(async () => {
    setError("");
    try {
      const data = await adminFetch<AdminDetail>(token, "GET", `/stadiums/${stadiumId}`);
      setDetail(data);
      setGuide((g) => (data.guides.some((x) => x.key === g) ? g : data.guides[0]?.key ?? ""));
    } catch (e) {
      const err = e as { message: string; status: number };
      setError(err.message); onError(err.status);
    }
  }, [token, stadiumId, onError]);
  useEffect(() => { setDetail(null); setEditing(null); setMessage(""); void load(); }, [load]);

  // 저장·삭제 공통: 성공하면 다시 불러오고 안내를 띄운다.
  const run = async (method: string, path: string, body: unknown, done: string) => {
    setBusy(true); setError(""); setMessage("");
    try {
      await adminFetch(token, method, path, body);
      setMessage(done); setEditing(null);
      await load(); onSaved();
      return true;
    } catch (e) {
      const err = e as { message: string; status: number };
      setError(err.message); onError(err.status);
      return false;
    } finally { setBusy(false); }
  };
  // 좌석 구역 저장: 기본 칸 + (DB 에 가격 칸이 있으면) 가격.
  const saveZone = (method: string, path: string, fields: FieldSpec[], values: Values, done: string) => {
    const body: Record<string, unknown> = fromValues(values, fields);
    if (detail?.pricesEnabled) {
      const parsed = fromPriceValues(values);
      if ("error" in parsed) { setMessage(""); setError(parsed.error); return Promise.resolve(false); }
      body.price = parsed.price;
    }
    return run(method, path, body, done);
  };
  const remove = (path: string, label: string) => {
    if (window.confirm(`${label}을(를) 삭제할까요? 되돌릴 수 없어요.`)) void run("DELETE", path, undefined, `${label}을(를) 삭제했어요.`);
  };

  if (!detail) return error ? <Status error={error} /> : <p role="status" className="text-sm text-stone-600">경기장 정보를 불러오는 중이에요…</p>;
  const status = <Status error={error} message={message} />;

  if (section === "stadium") return <section className={`${panel} space-y-4`}>
    {status}
    <RecordForm key={JSON.stringify(detail.stadium)} fields={stadiumFields} initial={toValues(detail.stadium, stadiumFields)} busy={busy}
      submitLabel="경기장 정보 저장" onSubmit={(v) => run("PATCH", `/stadiums/${stadiumId}`, fromValues(v, stadiumFields), "경기장 정보를 저장했어요.")} />
  </section>;

  if (section === "zones") {
    const fields = zoneFields(detail.guides);
    const formFields = detail.pricesEnabled ? [...fields, { ...priceFields[0], heading: "좌석 가격" }, ...priceFields.slice(1)] : fields;
    const initialOf = (z: Record<string, unknown>) => ({ ...toValues(z, fields), ...(detail.pricesEnabled ? toPriceValues(z.price) : {}) });
    const zones = detail.zones.filter((z) => z.guide_key === guide);
    const other = detail.zones.filter((z) => !detail.guides.some((g) => g.key === z.guide_key));
    const nextOrder = Math.max(0, ...zones.map((z) => z.seat_order ?? 0)) + 1;
    if (!detail.guides.length) return <Status error="이 경기장에는 좌석 안내가 없어 구역을 추가할 수 없어요." />;
    return <div className="space-y-4">
      {status}
      {detail.pricesEnabled === false && <p className="rounded-xl bg-amber-50 px-3 py-2 text-sm text-amber-900 ring-1 ring-amber-200">
        DB에 좌석 가격 칸이 아직 없어서 가격은 앱에 포함된 요금표로 보여요. supabase/seat-prices.sql 을 실행하면 여기서 가격을 고칠 수 있어요.</p>}
      {detail.guides.length > 1 && <label className="block text-sm font-semibold">좌석 안내(구단)
        <select value={guide} onChange={(e) => { setGuide(e.target.value); setEditing(null); }} className="mt-1 min-h-11 w-full rounded-xl border border-stone-300 bg-white px-3 text-sm sm:w-72">
          {detail.guides.map((g) => <option key={g.key} value={g.key}>{g.team}</option>)}
        </select>
      </label>}
      <ZoneList zones={zones} prices={Boolean(detail.pricesEnabled)} editing={editing} setEditing={setEditing} render={(z) =>
        <RecordForm fields={formFields} initial={initialOf(z)} busy={busy} submitLabel="저장" onCancel={() => setEditing(null)}
          onSubmit={(v) => saveZone("PATCH", `/zones/${z.id}`, fields, v, `${z.name} 구역을 저장했어요.`)}
          onDelete={() => remove(`/zones/${z.id}`, `${z.name} 구역`)} />} />
      {other.length > 0 && <p className="text-xs text-stone-600">좌석 안내와 연결되지 않아 화면에 나오지 않는 구역 {other.length}개가 있어요.</p>}
      <details className={panel}>
        <summary className="cursor-pointer font-bold">+ 좌석 구역 추가</summary>
        <div className="mt-4"><RecordForm key={`${guide}-${detail.zones.length}`} fields={formFields} busy={busy} submitLabel="구역 추가"
          initial={{ ...initialOf({}), guide_key: guide, seat_order: String(nextOrder) }}
          onSubmit={(v) => saveZone("POST", `/stadiums/${stadiumId}/zones`, fields, v, "좌석 구역을 추가했어요.")} /></div>
      </details>
    </div>;
  }

  const groups: [AdminTransit["kind"], string][] = [["transit", "🚇 대중교통"], ["parking", "🅿️ 주차"]];
  return <div className="space-y-4">
    {status}
    {groups.map(([kind, label]) => {
      const rows = detail.transit.filter((t) => t.kind === kind);
      return <section key={kind} className={panel}>
        <h3 className="font-bold">{label} <span className="text-sm font-normal text-stone-600">{rows.length}개</span></h3>
        {rows.length ? <ul className="mt-3 space-y-3">{rows.map((t) => <li key={t.id} className="rounded-xl border border-stone-200 p-3">
          {editing === t.id
            ? <RecordForm fields={transitFields} initial={toValues(t, transitFields)} busy={busy} submitLabel="저장" onCancel={() => setEditing(null)}
                onSubmit={(v) => run("PATCH", `/transit/${t.id}`, fromValues(v, transitFields), "교통·주차 정보를 저장했어요.")}
                onDelete={() => remove(`/transit/${t.id}`, "이 안내")} />
            : <div className="flex items-start justify-between gap-3">
                <div className="min-w-0 text-sm leading-6">{t.title && <p className="font-semibold">{t.title}</p>}<p className="text-stone-700">{t.body}</p></div>
                <button type="button" className={`${secondary} shrink-0`} onClick={() => setEditing(t.id)}>수정</button>
              </div>}
        </li>)}</ul> : <p className="mt-2 text-sm text-stone-600">등록된 안내가 없어요.</p>}
      </section>;
    })}
    <details className={panel}>
      <summary className="cursor-pointer font-bold">+ 교통·주차 안내 추가</summary>
      <div className="mt-4"><RecordForm key={detail.transit.length} fields={transitFields} busy={busy} submitLabel="안내 추가"
        initial={{ ...toValues({}, transitFields), kind: "transit" }}
        onSubmit={(v) => run("POST", `/stadiums/${stadiumId}/transit`, fromValues(v, transitFields), "교통·주차 안내를 추가했어요.")} /></div>
    </details>
  </div>;
}

function ZoneList({ zones, prices, editing, setEditing, render }: {
  zones: AdminZone[]; prices: boolean; editing: number | null; setEditing: (id: number) => void; render: (zone: AdminZone) => ReactNode;
}) {
  if (!zones.length) return <p className={`${panel} text-sm text-stone-600`}>등록된 좌석 구역이 없어요.</p>;
  return <ul className="space-y-3">{zones.map((z) => <li key={z.id} className={panel}>
    {editing === z.id ? render(z) : <div className="flex items-start justify-between gap-3">
      <div className="min-w-0 text-sm leading-6">
        <p className="font-bold">{z.seat_order ?? "—"}. {z.name}</p>
        <p className="text-stone-600">{[z.side, z.section].filter(Boolean).join(" · ") || "위치 정보 없음"}</p>
        {prices && <p className="font-semibold text-emerald-900">{priceSummary(z.price)}</p>}
        {z.feature && <p className="mt-1 text-stone-700">{z.feature}</p>}
      </div>
      <button type="button" className={`${secondary} shrink-0`} onClick={() => setEditing(z.id)}>수정</button>
    </div>}
  </li>)}</ul>;
}
