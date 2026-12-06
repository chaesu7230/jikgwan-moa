// 모든 API 응답에 붙이는 기본 보안 헤더(Helmet이 넣는 것 중 이 API에 필요한 것만 직접 설정).
export function securityHeaders(_req, res, next) {
  res.set({
    "X-Content-Type-Options": "nosniff", // 응답 형식을 브라우저가 멋대로 추측하지 않게 한다
    "X-Frame-Options": "DENY", // 다른 사이트의 iframe 안에 넣지 못하게 한다(클릭재킹 방지)
    "Referrer-Policy": "strict-origin-when-cross-origin", // 다른 사이트로는 주소 전체 대신 도메인만 보낸다
    "Cross-Origin-Resource-Policy": "same-origin", // 다른 사이트가 API 응답을 리소스로 끌어다 쓰지 못하게 한다
  });
  next();
}
