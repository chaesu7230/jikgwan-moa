import { Link } from "react-router";

const REPO_URL = "https://github.com/chaesu7230/jikgwan-moa";

// 모든 페이지 아래에 보이는 공통 푸터: 데이터 출처와 프로젝트 링크
export default function SiteFooter() {
  return (
    <footer className="border-t border-stone-200 bg-white text-sm text-stone-600" style={{ wordBreak: "keep-all" }}>
      <div className="mx-auto max-w-screen-2xl space-y-3 px-5 py-8 lg:px-8">
        <p className="font-semibold text-stone-800">⚾ 직관모아 <span className="font-normal text-stone-500">· 야구 직관의 모든 정보, 한곳에 모아!</span></p>
        <ul className="space-y-1 leading-6">
          <li>좌석 배치도·좌석 가격은 각 구단 공식 안내를 바탕으로 정리했어요. 경기·시즌에 따라 달라질 수 있으니 예매 전에 공식 예매처에서 확인해 주세요.</li>
          <li>주변 지하철역·주차장과 지도는 카카오 지도·로컬 API를 사용해요.</li>
        </ul>
        <nav aria-label="하단 메뉴" className="flex flex-wrap gap-x-4 gap-y-1">
          <Link to="/about" className="text-emerald-800 underline">서비스 소개</Link>
          <Link to="/planner" className="text-emerald-800 underline">직관 플래너</Link>
          <a href={REPO_URL} target="_blank" rel="noreferrer" className="text-emerald-800 underline">GitHub ↗</a>
        </nav>
      </div>
    </footer>
  );
}
