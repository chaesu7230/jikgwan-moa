import { Analytics, type BeforeSendEvent } from "@vercel/analytics/react";
import { useLocation } from "react-router";

// 로그인 토큰이 오가는 주소와 관리자 화면은 방문 기록에서 뺀다.
const PRIVATE_PATHS = ["/auth/callback", "/reset-password", "/admin"];

// 보낼 주소에서 쿼리(?)와 해시(#)를 지워, 토큰 같은 값이 분석 서비스로 넘어가지 않게 한다.
function beforeSend(event: BeforeSendEvent): BeforeSendEvent | null {
  const url = new URL(event.url);
  if (PRIVATE_PATHS.some((p) => url.pathname.startsWith(p))) return null;
  return { ...event, url: url.origin + url.pathname };
}

// 같은 종류의 페이지(구장 상세 등)를 하나로 묶어 본다.
const routeOf = (pathname: string) => (pathname.startsWith("/stadium/") ? "/stadium/[id]" : pathname);

// Vercel Web Analytics: 쿠키 없이 페이지 조회·방문자 수를 센다(Vercel 대시보드 Analytics 탭에서 확인).
export default function SiteAnalytics() {
  const { pathname } = useLocation();
  return <Analytics path={pathname} route={routeOf(pathname)} beforeSend={beforeSend} />;
}
