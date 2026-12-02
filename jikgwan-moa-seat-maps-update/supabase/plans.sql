
-- 직관모아 사용자별 직관 계획 테이블
-- 2026-11-30 운영 DB 적용 완료
-- 이미 적용된 운영 DB에는 재실행하지 않는다.

BEGIN;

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

-- 사용자별 계획 조회 인덱스
CREATE INDEX plans_user_updated_idx
    ON public.plans (user_id, updated_at DESC);

-- 경기장별 계획 조회 인덱스
CREATE INDEX plans_stadium_idx
    ON public.plans (stadium_id);

-- 행 단위 보안 활성화
ALTER TABLE public.plans ENABLE ROW LEVEL SECURITY;

-- 클라이언트의 직접 접근 차단
REVOKE ALL ON TABLE public.plans
    FROM PUBLIC, anon, authenticated;

-- 서버에서만 CRUD 허용
GRANT SELECT, INSERT, UPDATE, DELETE
    ON TABLE public.plans TO service_role;

COMMIT;
