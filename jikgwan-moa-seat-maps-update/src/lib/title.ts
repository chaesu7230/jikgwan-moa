import { useEffect } from "react";

export const SITE_NAME = "직관모아";
const HOME_TITLE = "직관모아 — 야구 직관 정보 통합 가이드";

// 페이지마다 브라우저 탭 제목을 바꾼다. 제목이 없으면 홈 제목(index.html과 같은 값)을 쓴다.
export function usePageTitle(title?: string) {
  useEffect(() => {
    document.title = title ? `${title} | ${SITE_NAME}` : HOME_TITLE;
  }, [title]);
}
