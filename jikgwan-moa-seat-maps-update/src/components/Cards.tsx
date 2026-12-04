import type { Stadium } from "../stadiums";

type StadiumProps = { stadium: Stadium };
export function StadiumCard({ stadium: s }: StadiumProps) {
  return (
    <>
      <div className="h-24 px-5 pt-5 text-white" style={{ background: s.color }}>
        <p className="text-sm opacity-90">{s.team}</p>
        <p className="mt-1 text-2xl font-bold">{s.name}</p>
      </div>
      <div className="p-5">
        <p className="text-sm leading-6 text-stone-600">{s.intro}</p>
        <p className="mt-3 text-xs text-stone-500">📍 {s.address} · {s.capacity}</p>
        <p className="mt-4 text-sm font-semibold text-emerald-800">시야 · 교통 · 주차 보기 →</p>
      </div>
    </>
  );
}
