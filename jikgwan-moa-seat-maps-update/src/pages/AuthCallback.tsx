import { usePageTitle } from "../lib/title";
import { useEffect, useRef } from "react";
import { useNavigate } from "react-router";
import { takeNext, useAuth } from "../auth";

// 화면 표시용 이메일만 꺼낸다(검증은 서버가 API 요청마다 한다).
function emailFromToken(token: string) {
  try {
    const part = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
    const json = new TextDecoder().decode(Uint8Array.from(atob(part), (c) => c.charCodeAt(0)));
    return String(JSON.parse(json).email ?? "");
  } catch {
    return "";
  }
}

export default function AuthCallback() {
  usePageTitle("로그인 처리 중");
  const { acceptSession } = useAuth();
  const navigate = useNavigate();
  const handled = useRef(false);
  useEffect(() => {
    // 개발 모드(StrictMode)에서 effect 가 두 번 돌아도 주소의 토큰은 한 번만 처리한다.
    if (handled.current) return;
    handled.current = true;
    const p = new URLSearchParams(window.location.hash.slice(1));
    // 소셜 로그인은 token·email, 가입 확인 메일 링크(Supabase)는 access_token 을 준다.
    const token = p.get("token") ?? p.get("access_token");
    if (token && p.get("type") === "recovery") {
      // 비밀번호 재설정 메일: 아직 로그인시키지 않고 새 비밀번호 화면으로 토큰만 넘긴다.
      navigate("/reset-password", { replace: true, state: { token } });
    } else if (token) {
      acceptSession({ token, email: p.get("email") ?? emailFromToken(token) });
      navigate(takeNext(), { replace: true });
    } else {
      const message = p.get("error_code") === "otp_expired"
        ? "인증 링크가 만료됐어요. 다시 가입하거나 로그인해 주세요."
        : "로그인 정보를 받지 못했어요.";
      navigate("/login?error=" + encodeURIComponent(message), { replace: true });
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return <main className="p-8 text-center text-stone-500">로그인 중이에요…</main>;
}
