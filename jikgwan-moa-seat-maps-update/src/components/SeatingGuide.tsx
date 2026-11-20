import { useRef, useState } from "react";
import type { SeatGuide, Stadium, Zone } from "../stadiums";

const reviewUrl = (stadium: string, zone: Zone) => {
  const query = [stadium, zone.name, zone.section, "시야 후기"].filter(Boolean).join(" ");
  return "https://search.naver.com/search.naver?query=" + encodeURIComponent(query);
};

export default function SeatingGuide({ stadium }: { stadium: Stadium }) {
  const [guideKey, setGuideKey] = useState(stadium.seatGuides?.[0]?.key);
  const guide = stadium.seatGuides?.find((entry) => entry.key === guideKey);
  const zones = guide ? stadium.zones.filter((zone) => zone.guideKey === guide.key) : [];

  return (
    <section className="min-w-0 space-y-4" aria-label="좌석 정보">
      {stadium.seatGuides && stadium.seatGuides.length > 1 && (
        <div role="group" aria-label="홈 구단 선택" className="flex flex-wrap gap-2">
          {stadium.seatGuides.map((entry) => (
            <button type="button" key={entry.key} aria-pressed={entry.key === guideKey}
              onClick={() => setGuideKey(entry.key)} className={choiceStyle(entry.key === guideKey)}>
              {entry.team}
            </button>
          ))}
        </div>
      )}
      {guide && <SeatMap key={`map-${guide.key}`} stadium={stadium.name} guide={guide} />}
      <SeatOptions key={`seats-${guideKey}`} stadium={stadium.name} zones={zones} />
      <p className="text-xs leading-5 text-stone-600">
        같은 블록도 열·번호에 따라 보호망, 난간, 응원단상, 햇빛과 그늘의 영향을 받을 수 있어요.
        예매 전 해당 경기의 공식 배치도와 원하는 열의 시야 후기를 함께 확인해 주세요.
      </p>
    </section>
  );
}

function choiceStyle(selected: boolean) {
  return "min-h-11 rounded-lg border px-3 py-2 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-800 " +
    (selected ? "border-emerald-800 bg-emerald-800 text-white" : "border-stone-300 bg-white text-stone-800 hover:border-emerald-800");
}

function SeatMap({ stadium, guide }: { stadium: string; guide: SeatGuide }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [zoom, setZoom] = useState(100);
  const [imageUrl, setImageUrl] = useState(guide.mapPreviewUrl ?? guide.mapUrl);
  const mapSeason = guide.mapSeason ?? guide.season;
  const seatSeason = guide.season && guide.season !== mapSeason ? guide.season : null;
  const handleImageError = () => setImageUrl(imageUrl === guide.mapUrl ? null : guide.mapUrl);
  const mapTitle = guide.mapCredit ? "좌석 배치도" : "공식 좌석 배치도";
  const imageAlt = `${stadium} ${guide.team} ${mapTitle}`;

  return (
    <section className="rounded-xl bg-white p-4 ring-1 ring-stone-200">
      <h2 className="font-bold">{stadium} {mapTitle}</h2>
      {imageUrl ? (
        <>
          <button type="button" aria-label={`${mapTitle} 확대`}
            className="mt-3 block w-full overflow-hidden rounded-lg border border-stone-200 bg-stone-50 focus-visible:outline-2 focus-visible:outline-emerald-800"
            onClick={() => { setZoom(100); dialog.current?.showModal(); }}>
            <img src={imageUrl} alt={imageAlt} onError={handleImageError}
              className="mx-auto max-h-[42rem] w-full object-contain" />
            <span className="block border-t border-stone-200 px-3 py-2 text-sm font-semibold text-emerald-800">배치도 확대</span>
          </button>
          <dialog ref={dialog} aria-label={imageAlt}
            className="fixed inset-0 m-auto max-h-[90dvh] w-[min(94vw,72rem)] max-w-none overflow-hidden rounded-xl bg-white p-0 text-stone-900 backdrop:bg-black/70">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-200 px-3 py-2">
              <div className="flex items-center gap-2" role="group" aria-label="배치도 배율">
                <button type="button" className={choiceStyle(false)} aria-label="축소" disabled={zoom <= 100}
                  onClick={() => setZoom(zoom - 50)}>−</button>
                <output aria-live="polite" className="min-w-12 text-center text-sm">{zoom}%</output>
                <button type="button" className={choiceStyle(false)} aria-label="확대" disabled={zoom >= 400}
                  onClick={() => setZoom(zoom + 50)}>+</button>
              </div>
              <form method="dialog"><button type="submit" className={choiceStyle(false)}>닫기</button></form>
            </div>
            <div className="max-h-[72dvh] overflow-auto bg-stone-50" tabIndex={0} aria-label="확대된 배치도, 스크롤로 이동">
              <img src={imageUrl} alt={imageAlt} style={{ width: zoom + "%" }} className="block max-w-none" />
            </div>
          </dialog>
        </>
      ) : <p className="mt-3 text-sm leading-6 text-stone-700">공식 안내에서 배치도와 블록 번호를 확인할 수 있어요.</p>}
      <p className="mt-3 text-xs leading-5 text-stone-600">
        {guide.mapCredit ? `${guide.mapCredit} · ` : "출처 "}<a href={guide.sourceUrl} target="_blank" rel="noreferrer" className="font-semibold text-emerald-800 underline">{guide.sourceName} ↗</a>
        {" · "}{mapSeason ? "배치도 " + mapSeason + " 시즌 기준" : "배치도 시즌 표기 미확인"}
        {seatSeason && " · 좌석 " + seatSeason + " 시즌 기준"}
        {guide.ticketUrl && (
          <>{" · "}<a href={guide.ticketUrl} target="_blank" rel="noreferrer" className="font-semibold text-emerald-800 underline">공식 예매 안내 ↗</a></>
        )}
        {guide.mapPreviewUrl && guide.mapUrl && (
          <>{" · "}<a href={guide.mapUrl} target="_blank" rel="noreferrer" className="font-semibold text-emerald-800 underline">원본 이미지 ↗</a></>
        )}
      </p>
      {guide.note && <p className="mt-2 text-sm leading-6 text-stone-700">{guide.note}</p>}
    </section>
  );
}

function SeatOptions({ stadium, zones }: { stadium: string; zones: Zone[] }) {
  const [selected, setSelected] = useState(0);
  const zone = zones[selected];
  if (!zone) {
    return <p className="rounded-xl bg-white p-4 text-sm text-stone-700 ring-1 ring-stone-200">좌석 이름과 구역은 위의 공식 안내에서 확인해 주세요.</p>;
  }

  return (
    <>
      <section className="rounded-xl bg-white p-4 ring-1 ring-stone-200">
        <h2 className="font-bold">좌석 종류 선택</h2>
        <div role="group" aria-label="좌석 종류" className="mt-3 grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
          {zones.map((entry, index) => (
            <button type="button" key={entry.name} aria-pressed={index === selected}
              onClick={() => setSelected(index)} className={choiceStyle(index === selected)}>
              {entry.name}
            </button>
          ))}
        </div>
      </section>
      <article aria-label="선택한 좌석 상세" aria-live="polite" className="rounded-xl bg-white p-4 ring-1 ring-stone-200">
        <h2 className="text-lg font-bold">{zone.name}</h2>
        <dl className="mt-3 space-y-3 text-sm leading-6 text-stone-700">
          <SeatDetail label="위치 및 구역" value={[zone.side, zone.section].filter(Boolean).join(" · ") || "공식 배치도에서 확인"} />
          <SeatDetail label="좌석 특징" value={zone.feature} />
          <SeatDetail label="추천 대상" value={zone.recommendation} />
          <SeatDetail label="주의사항" value={zone.tip} />
        </dl>
        <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-sm font-semibold text-emerald-800">
          {zone.link && <a href={zone.link} target="_blank" rel="noreferrer" className="underline">공식 좌석 사진·시야 안내 ↗</a>}
          <a href={reviewUrl(stadium, zone)} target="_blank" rel="noreferrer" className="underline">실제 시야 후기 검색 ↗</a>
        </div>
      </article>
    </>
  );
}

function SeatDetail({ label, value }: { label: string; value?: string | null }) {
  if (!value) return null;
  return <div><dt className="font-semibold text-stone-900">{label}</dt><dd>{value}</dd></div>;
}
