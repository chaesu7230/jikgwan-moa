export const providers = {
  google: {
    authorize: "https://accounts.google.com/o/oauth2/v2/auth",
    token: "https://oauth2.googleapis.com/token",
    scope: "openid email",
    id: () => process.env.GOOGLE_CLIENT_ID, secret: () => process.env.GOOGLE_CLIENT_SECRET,
    async profile(accessToken) {
      const r = await fetch("https://openidconnect.googleapis.com/v1/userinfo", { headers: { Authorization: `Bearer ${accessToken}` } });
      const u = await r.json();
      if (!u.email || !u.email_verified) throw new Error("인증된 구글 이메일이 없어요.");
      return { email: u.email.toLowerCase(), display: u.email };
    },
  },
  naver: {
    authorize: "https://nid.naver.com/oauth2.0/authorize",
    token: "https://nid.naver.com/oauth2.0/token",
    scope: "",
    id: () => process.env.NAVER_CLIENT_ID, secret: () => process.env.NAVER_CLIENT_SECRET,
    async profile(accessToken) {
      const r = await fetch("https://openapi.naver.com/v1/nid/me", { headers: { Authorization: `Bearer ${accessToken}` } });
      const u = (await r.json()).response;
      if (!u?.id) throw new Error("네이버 사용자 정보를 받지 못했어요.");
      // 네이버 이메일은 다른 계정과 합치지 않고, 네이버 고유 번호로 별도 계정을 만든다
      return { email: `naver_${u.id}@naver-login.jikgwan.app`, display: u.email ?? "네이버 사용자" };
    },
  },
};
