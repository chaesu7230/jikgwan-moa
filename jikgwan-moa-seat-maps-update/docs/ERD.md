# 직관모아 ERD

기준: `supabase/schema-current.sql` (2026-12-04 운영 DB 구조: foods 삭제, zones.price 추가). 설계 변경 시 SQL과 이 문서를 함께 수정합니다.

## 개념 설계
경기장(stadium)은 여러 좌석 구역(좌석 요금 포함)과 교통·주차 정보를 가진다. 사용자(Supabase Auth)는 경기장을 북마크하고 여러 직관 계획을 만든다.

## 논리 설계 (관계)
```mermaid
erDiagram
    stadiums ||--o{ zones : "1:N"
    stadiums ||--o{ transit : "1:N"
    stadiums ||--o{ bookmarks : "1:N"
    stadiums ||--o{ plans : "1:N"
    auth_users ||--o{ bookmarks : "1:N"
    auth_users ||--o{ plans : "1:N"

    stadiums { text id PK }
    zones { bigint id PK }
    transit { bigint id PK }
    bookmarks { uuid user_id PK }
    plans { uuid id PK }
```

## 물리 설계 (테이블)
| 테이블 | 키 | 주요 컬럼 | 비고 |
|---|---|---|---|
| stadiums | PK `id` | name, team, address, capacity, color, intro, map_url, seat_guides(JSONB) | 좌석 안내 묶음은 JSONB |
| zones | PK `id` | stadium_id(FK), name, side, section, feature, recommendation, tip, link, guide_key, seat_order, price(JSONB) | `(stadium_id, guide_key, name)` 유일, price는 객체 또는 NULL(CHECK) |
| transit | PK `id` | stadium_id(FK), kind(`transit`/`parking`), title, body | kind CHECK |
| bookmarks | PK `(user_id, stadium_id)` | created_at | 복합 키로 중복 방지 |
| plans | PK `id` | user_id(FK auth.users), stadium_id(FK), draft(JSONB), created_at, updated_at | draft는 객체이며 stadiumId가 stadium_id와 일치해야 함(CHECK) |

## 삭제 규칙
- 경기장 삭제 시 zones, transit, bookmarks는 함께 삭제(CASCADE).
- 사용자 삭제 시 bookmarks, plans도 삭제(CASCADE).
- 계획이 있는 경기장은 삭제 불가(RESTRICT).

## 인덱스
- `zones_stadium_guide_name_key` (stadium_id, guide_key, name) 유일
- `plans_user_updated_idx` (user_id, updated_at DESC)
- `plans_stadium_idx` (stadium_id)

## 접근 제어
2026-12-02 점검 결과(`supabase/rls-check.sql`):
- 당시 6개 테이블(이후 foods 삭제로 5개) 모두 RLS 활성화, 정책은 없음. 따라서 anon·authenticated의 직접 접근은 모두 거절된다.
- 서버(service_role)만 DB를 읽고 쓴다. 서버는 JWT로 확인한 사용자 ID만 조건에 쓴다.
- 두 번째 방어선으로 `supabase/revoke-direct-access.sql`로 anon·authenticated의 테이블 권한을 회수한다. `plans`는 처음부터 회수되어 있다.

## 정규화 검토
- 좌석·교통은 경기장별 1:N 테이블로 분리되어 있다.
- `zones.price`는 좌석별 요금 묶음(1인·인원권·출처·기준·시즌)을 JSONB로 저장한다. 금액별 검색이 필요해지면 컬럼 분리를 검토한다.
- `plans.draft`는 단계별 입력을 한 번에 저장하는 JSONB로, 개별 조건 검색이 필요해지면 컬럼 분리를 검토한다.
