
-- ==================================================
-- 직관모아 통합 데이터베이스 스키마
-- 기준일: 2026-12-04 (foods 테이블 삭제: drop-foods.sql, zones.price 추가: seat-prices.sql)
-- PostgreSQL / Supabase
--
-- 현재 운영 DB의 구조를 기록하기 위한 파일이다.
-- 기존 운영 DB에 재실행하지 않는다.
-- 데이터 삽입, 수정, 삭제 명령은 포함하지 않는다.
-- ==================================================

BEGIN;

-- 1. 경기장 기본 정보
CREATE TABLE public.stadiums (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    team TEXT NOT NULL,
    address TEXT NOT NULL,
    capacity TEXT,
    color TEXT,
    intro TEXT,
    map_url TEXT,
    seat_guides JSONB
);

-- 2. 경기장별 좌석 정보
CREATE TABLE public.zones (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    stadium_id TEXT NOT NULL
        REFERENCES public.stadiums(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    side TEXT,
    feature TEXT,
    tip TEXT,
    link TEXT,
    guide_key TEXT,
    section TEXT,
    recommendation TEXT,
    seat_order INTEGER,
    -- 좌석 요금(JSON): individual [최소,최대], groups {인원: [최소,최대]}, published [최소,최대],
    -- note, limited, source(출처 URL), basis(요금 기준), season. NULL 이면 "가격 확인 필요".
    price JSONB,
    CONSTRAINT zones_price_object CHECK (price IS NULL OR jsonb_typeof(price) = 'object')
);

-- 4. 교통 및 주차 정보
CREATE TABLE public.transit (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    stadium_id TEXT NOT NULL
        REFERENCES public.stadiums(id) ON DELETE CASCADE,
    kind TEXT NOT NULL
        CHECK (kind IN ('transit', 'parking')),
    title TEXT,
    body TEXT NOT NULL
);

-- 5. 사용자별 경기장 북마크
CREATE TABLE public.bookmarks (
    user_id UUID NOT NULL
        REFERENCES auth.users(id) ON DELETE CASCADE,
    stadium_id TEXT NOT NULL
        REFERENCES public.stadiums(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    PRIMARY KEY (user_id, stadium_id)
);

-- 6. 좌석 데이터 중복 방지 인덱스
CREATE UNIQUE INDEX zones_stadium_guide_name_key
    ON public.zones (stadium_id, guide_key, name);

-- 7. Row Level Security 활성화
ALTER TABLE public.stadiums ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.zones ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.transit ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bookmarks ENABLE ROW LEVEL SECURITY;

-- 8. 데이터베이스 접근 정책
-- 현재 public 스키마에는 별도의 RLS 정책이 없다.
-- Express 서버에서 service_role 키를 사용하여 접근한다.
-- 사용자별 데이터는 서버에서 인증 및 권한을 검증해야 한다.
-- service_role 키는 클라이언트에 노출하지 않는다.

-- 9. 향후 개선 사항
-- 직관 계획 CRUD 구현
-- 사용자별 데이터 접근 권한 검증
-- 데이터 조회 성능 및 인덱스 개선




-- 10. 사용자별 직관 계획 저장 테이블
CREATE TABLE public.plans (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    user_id UUID NOT NULL
        REFERENCES auth.users(id) ON DELETE CASCADE,

    stadium_id TEXT NOT NULL
        REFERENCES public.stadiums(id) ON DELETE RESTRICT,

    draft JSONB NOT NULL,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT plans_draft_check CHECK (
        jsonb_typeof(draft) = 'object'
        AND draft @> jsonb_build_object('stadiumId', stadium_id)
    )
);

-- 직관 계획 조회 인덱스
CREATE INDEX plans_user_updated_idx
    ON public.plans (user_id, updated_at DESC);

CREATE INDEX plans_stadium_idx
    ON public.plans (stadium_id);

-- 직관 계획 접근 권한 설정
ALTER TABLE public.plans ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE public.plans
    FROM PUBLIC, anon, authenticated;

GRANT SELECT, INSERT, UPDATE, DELETE
    ON TABLE public.plans TO service_role;

COMMIT;
