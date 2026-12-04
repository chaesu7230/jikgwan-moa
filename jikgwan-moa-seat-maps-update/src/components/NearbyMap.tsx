import { useEffect, useRef, useState } from "react";

// 경기장 주변 지하철역·주차장(카카오 로컬)과 카카오 지도.
// 지도는 VITE_KAKAO_JS_KEY 가 있을 때만 그린다. 목록은 서버(/api/stadiums/:id/nearby)가 키를 가지고 있을 때 보인다.
type Place = { name: string; address: string; x: number; y: number; url: string; distance?: number };
type Nearby = { stadium: Place; stations: Place[]; parking: Place[]; source: string };
export type NearbyShow = "both" | "stations" | "parking";

const jsKey = import.meta.env.VITE_KAKAO_JS_KEY as string | undefined;

// 직선거리를 분당 약 67m(시속 4km)로 나눈 대략의 도보 시간
const walk = (meters?: number) => (meters === undefined ? "" : `${meters < 1000 ? `${meters}m` : `${(meters / 1000).toFixed(1)}km`} · 도보 약 ${Math.max(1, Math.round(meters / 67))}분`);

declare global { interface Window { kakao?: any } } // eslint-disable-line @typescript-eslint/no-explicit-any

let sdk: Promise<void> | null = null;
function loadKakao() {
  sdk ??= new Promise<void>((resolve, reject) => {
    const script = document.createElement("script");
    script.src = `https://dapi.kakao.com/v2/maps/sdk.js?appkey=${encodeURIComponent(jsKey ?? "")}&autoload=false`;
    script.onload = () => window.kakao ? window.kakao.maps.load(() => resolve()) : reject(new Error("kakao"));
    script.onerror = () => { sdk = null; reject(new Error("kakao")); };
    document.head.appendChild(script);
  });
  return sdk;
}

function KakaoMap({ data, show }: { data: Nearby; show: NearbyShow }) {
  const box = useRef<HTMLDivElement>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let alive = true;
    loadKakao().then(() => {
      if (!alive || !box.current) return;
      const { maps } = window.kakao;
      const at = (p: Place) => new maps.LatLng(p.y, p.x);
      const map = new maps.Map(box.current, { center: at(data.stadium), level: 4 });
      map.addControl(new maps.ZoomControl(), maps.ControlPosition.RIGHT);
      const bounds = new maps.LatLngBounds();
      new maps.Marker({ map, position: at(data.stadium), title: data.stadium.name });
      bounds.extend(at(data.stadium));
      const label = (p: Place, icon: string, color: string) => {
        const el = document.createElement("span");
        el.textContent = `${icon} ${p.name}`;
        el.style.cssText = `display:inline-block;padding:2px 8px;border-radius:9999px;font-size:12px;font-weight:600;color:#fff;background:${color};box-shadow:0 1px 3px rgba(0,0,0,.3);white-space:nowrap`;
        new maps.CustomOverlay({ map, position: at(p), content: el, yAnchor: 1.2 });
        bounds.extend(at(p));
      };
      if (show !== "parking") data.stations.forEach((p) => label(p, "🚇", "#1d4ed8"));
      if (show !== "stations") data.parking.forEach((p) => label(p, "P", "#047857"));
      map.setBounds(bounds, 40, 40, 40, 40);
    }).catch(() => alive && setFailed(true));
    return () => { alive = false; };
  }, [data, show]);
  if (failed) return <p className="text-xs text-stone-500">지도를 불러오지 못했어요. 아래 목록과 카카오맵 링크를 이용해 주세요.</p>;
  return <div ref={box} className="h-64 w-full overflow-hidden rounded-xl bg-stone-100 sm:h-80" role="img" aria-label={`${data.stadium.name} 주변 지도`} />;
}

function PlaceList({ title, icon, places, empty, note }: { title: string; icon: string; places: Place[]; empty: string; note?: string }) {
  return <section>
    <h3 className="font-bold">{icon} {title}</h3>
    {places.length === 0 ? <p className="mt-1 text-sm text-stone-600">{empty}</p> : (
      <ul className="mt-2 divide-y divide-stone-100">
        {places.map((p) => (
          <li key={p.url} className="flex items-center justify-between gap-3 py-2 text-sm">
            <span><span className="font-semibold">{p.name}</span><span className="block text-xs text-stone-500">{walk(p.distance)}</span></span>
            <a href={p.url} target="_blank" rel="noreferrer" className="shrink-0 text-emerald-800 underline">카카오맵 ↗</a>
          </li>
        ))}
      </ul>
    )}
    {note && <p className="mt-1 text-xs leading-5 text-stone-500">{note}</p>}
  </section>;
}

export default function NearbyMap({ stadiumId, show = "both" }: { stadiumId: string; show?: NearbyShow }) {
  const [data, setData] = useState<Nearby | null>(null);
  const [state, setState] = useState<"loading" | "ok" | "off" | "error">("loading");
  useEffect(() => {
    let alive = true;
    setState("loading");
    fetch(`/api/stadiums/${stadiumId}/nearby`)
      .then(async (r) => {
        if (!alive) return;
        if (r.status === 503) return setState("off");
        if (!r.ok) return setState("error");
        setData(await r.json());
        setState("ok");
      })
      .catch(() => alive && setState("error"));
    return () => { alive = false; };
  }, [stadiumId]);

  if (state === "off") return null; // 지도 설정 전에는 기존 안내만 보여 준다
  return <article className="space-y-4 rounded-xl bg-white p-4 ring-1 ring-stone-200">
    <h2 className="font-bold">🗺️ 주변 지도</h2>
    {state === "loading" && <p role="status" className="text-sm text-stone-500">주변 역과 주차장을 찾는 중이에요…</p>}
    {state === "error" && <p role="alert" className="text-sm text-stone-600">주변 장소를 불러오지 못했어요. 잠시 후 다시 열어 주세요.</p>}
    {state === "ok" && data && <>
      {jsKey && <KakaoMap data={data} show={show} />}
      {show !== "parking" && <PlaceList title="가까운 지하철역" icon="🚇" places={data.stations}
        empty="1.5km 안에 지하철역이 없어요. 버스 노선은 카카오맵 길찾기로 확인해 주세요." />}
      {show !== "stations" && <PlaceList title="가까운 주차장" icon="🅿️" places={data.parking}
        empty="1km 안에 등록된 주차장이 없어요."
        note="요금·운영 시간·경기일 혼잡은 주차장마다 달라요. 카카오맵 장소 정보에서 확인해 주세요." />}
      <p className="text-xs text-stone-500">거리는 경기장 기준 직선거리예요. 출처: {data.source}</p>
    </>}
  </article>;
}
