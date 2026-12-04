import { useEffect } from "react";
import { useNavigate } from "react-router";
import { takeNext, useAuth } from "../auth";

export default function AuthCallback() {
  const { acceptSession } = useAuth();
  const navigate = useNavigate();
  useEffect(() => {
    const p = new URLSearchParams(window.location.hash.slice(1));
    const token = p.get("token");
    if (token) {
      acceptSession({ token, email: p.get("email") ?? "" });
      navigate(takeNext(), { replace: true });
    } else {
      navigate("/login?error=" + encodeURIComponent("로그인 정보를 받지 못했어요."), { replace: true });
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return <main className="p-8 text-center text-stone-500">로그인 중이에요…</main>;
}
