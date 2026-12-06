import { useEffect, useState } from "react";
import { Link, useParams } from "react-router";
import SeatingGuide from "../components/SeatingGuide";
import BookmarkButton from "../components/BookmarkButton";
import NearbyMap from "../components/NearbyMap";
import { useStadiums } from "../stadiums";
import { usePageTitle } from "../lib/title";

const tabs = ["좌석 정보", "교통·주차"] as const;
type Tab = (typeof tabs)[number];
const tasks = ["좌석 구역 정하기", "교통편·출발 시간 확인하기"];

export default function Stadium() {
  const { id } = useParams();
  const { data, error } = useStadiums();
  const s = data?.find((x) => x.id === id);
  usePageTitle(s ? s.name : data || error ? "경기장을 찾을 수 없어요" : "경기장");
  const [tab, setTab] = useState<Tab>("좌석 정보");
  const key = `plan-${id}`;
  const [done, setDone] = useState<string[]>([]);
  useEffect(() => { try { setDone(JSON.parse(localStorage.getItem(key) || "[]")); } catch { setDone([]); } }, [key]);
  const toggle = (t: string) => {
    const n = done.includes(t) ? done.filter((x) => x !== t) : [...done, t];
    setDone(n); localStorage.setItem(key, JSON.stringify(n));
  };

  if (!data && !error) return <main className="p-8 text-center text-stone-500">불러오는 중이에요…</main>;
  if (!s) return (
    <main className="p-8 text-center"><p>경기장을 찾을 수 없어요.</p><Link to="/" className="text-emerald-800 underline">처음으로</Link></main>
  );

  return (
    <main className="min-h-screen bg-stone-50 text-stone-900" style={{ wordBreak: "keep-all" }}>
      <header className="px-5 pb-8 pt-6 text-white" style={{ background: s.color }}>
        <div className="mx-auto max-w-4xl">
          <Link to="/" className="inline-block py-2 text-sm underline-offset-2 hover:underline">← 경기장 목록</Link>
          <div className="mt-4 flex items-start justify-between gap-3">
            <h1 className="text-3xl font-bold tracking-tight">{s.name}</h1>
            <BookmarkButton id={s.id} />
          </div>
          <p className="mt-1 text-sm opacity-90">{s.team}</p>
          <p className="mt-3 text-sm leading-6">📍 {s.address} · {s.capacity}</p>
          <a href={s.mapUrl} target="_blank" rel="noreferrer" className="mt-4 inline-block rounded-full bg-white px-4 py-2 text-sm font-semibold text-stone-900">지도에서 위치 보기</a>
        </div>
      </header>
      <div className="mx-auto max-w-4xl px-5 py-6">
        <div role="tablist" className="flex gap-2 border-b border-stone-300">
          {tabs.map((t) => (
            <button key={t} role="tab" aria-selected={tab === t} onClick={() => setTab(t)}
              className={`px-4 py-3 text-sm font-semibold ${tab === t ? "border-b-4 border-emerald-800 text-emerald-900" : "text-stone-500"}`}>{t}</button>
          ))}
        </div>
        <div role="tabpanel" className="mt-5 grid gap-6 lg:grid-cols-[minmax(0,1fr)_16rem]">
          <div className="space-y-3">
            {tab === "좌석 정보" && <SeatingGuide key={s.id} stadium={s} />}
            {tab === "교통·주차" && (<>
              <NearbyMap stadiumId={s.id} />
              {s.transit.map((t) => (
                <article key={t.title} className="rounded-xl bg-white p-4 ring-1 ring-stone-200">
                  <h2 className="font-bold">🚇 {t.title}</h2><p className="mt-1 text-sm leading-6 text-stone-700">{t.body}</p>
                </article>))}
              <article className="rounded-xl bg-white p-4 ring-1 ring-stone-200">
                <h2 className="font-bold">🅿️ 주차</h2>
                <ul className="mt-1 list-disc pl-5 text-sm leading-6 text-stone-700">{s.parking.map((p) => <li key={p}>{p}</li>)}</ul>
              </article>
              <a href={s.mapUrl} target="_blank" rel="noreferrer" className="block rounded-xl bg-emerald-800 p-4 text-center font-semibold text-white">길찾기·지도 열기 ↗</a>
            </>)}
          </div>
          <aside className="h-fit rounded-xl bg-emerald-50 p-4 ring-1 ring-emerald-200">
            <h2 className="font-bold text-emerald-900">나의 직관 계획</h2>
            <ul className="mt-3 space-y-2">
              {tasks.map((t) => (
                <li key={t}><label className="flex min-h-8 items-center gap-2 text-sm">
                  <input type="checkbox" checked={done.includes(t)} onChange={() => toggle(t)} className="h-5 w-5 accent-emerald-800" />
                  <span className={done.includes(t) ? "line-through text-stone-500" : ""}>{t}</span></label></li>
              ))}
            </ul>
            <p className="mt-3 text-xs text-stone-500">{done.length}/{tasks.length} 완료 · 이 기기에 저장돼요</p>
            <Link to={`/planner?stadium=${s.id}`} className="mt-4 block rounded-lg bg-emerald-800 px-3 py-2.5 text-center text-sm font-semibold text-white hover:bg-emerald-900">이 구장으로 플래너 시작 →</Link>
          </aside>
        </div>
        <p className="mt-8 text-xs text-stone-500">“예시”로 표시된 내용은 임시 정보예요. 방문 전 공식 안내를 확인해 주세요.</p>
      </div>
    </main>
  );
}
