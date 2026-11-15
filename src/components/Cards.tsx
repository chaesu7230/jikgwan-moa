import type { Food, Stadium, Zone } from "../stadiums";

type ZoneProps = { zone: Zone };
export function ZoneCard({ zone }: ZoneProps) {
  return (
    <article className="rounded-xl bg-white p-4 ring-1 ring-stone-200">
      <div className="flex gap-4">
        <div className="flex h-20 w-24 shrink-0 items-center justify-center rounded-lg bg-stone-200 px-1 text-center text-xs text-stone-500">대표 시야 사진 준비 중</div>
        <div>
          <h2 className="font-bold">{zone.name} <span className="ml-1 text-xs font-normal text-stone-500">{zone.side}</span></h2>
          <p className="mt-1 text-sm leading-6 text-stone-700">{zone.feature}</p>
          <p className="text-xs text-stone-500">{zone.tip}</p>
          <a href={zone.link} target="_blank" rel="noreferrer" className="mt-1 inline-block text-sm font-semibold text-emerald-800 underline">후기 보러 가기 ↗</a>
        </div>
      </div>
    </article>
  );
}

type FoodProps = { food: Food };
export function FoodCard({ food }: FoodProps) {
  return (
    <article className="rounded-xl bg-white p-4 ring-1 ring-stone-200">
      <h2 className="font-bold">🍗 {food.name}</h2>
      <p className="mt-1 text-sm text-stone-700">위치: {food.where}</p>
      <p className="text-sm text-stone-500">{food.note}</p>
    </article>
  );
}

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
        <p className="mt-4 text-sm font-semibold text-emerald-800">시야 · 먹거리 · 교통 보기 →</p>
      </div>
    </>
  );
}
