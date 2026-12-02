-- 2026-12-02 운영 DB 적용 예정: 앱은 서버(service_role)로만 DB를 쓰므로
-- 브라우저 키(anon, authenticated)의 직접 테이블 권한을 회수한다.
-- 이미 적용된 운영 DB에는 재실행하지 않는다(재실행해도 결과는 같다).
REVOKE ALL ON TABLE public.stadiums, public.zones, public.foods,
  public.transit, public.bookmarks FROM anon, authenticated;
