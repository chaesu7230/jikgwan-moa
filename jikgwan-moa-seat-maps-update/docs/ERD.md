# 직관모아 ERD

기준: `supabase/schema-current.sql` (2026-11-30 운영 DB 구조). 설계 변경 시 SQL과 이 문서를 함께 수정합니다.

## 개념 설계
경기장(stadium)은 여러 좌석 구역, 먹거리, 교통·주차 정보를 가진다. 사용자(Supabase Auth)는 경기장을 북마크하고 여러 직관 계획을 만든다.

## 논리 설계 (관계)
```mermaid
erDiagram
    stadiums ||--o{ zones : "1:N"
    stadiums ||--o{ foods : "1:N"
    stadiums ||--o{ transit : "1:N"
    stadiums ||--o{ bookmarks : "1:N"
    stadiums ||--o{ plans : "1:N"
    auth_users ||--o{ bookmarks : "1:N"
    auth_users ||--o{ plans : "1:N"

    stadiums { text id PK }
    zones { bigint id PK }
    foods { bigint id PK }
    transit { bigint id PK }
    bookmarks { uuid user_id PK }
    plans { uuid id PK }
```

## 물리 설계 (테이블)
| 테이블 | 키 | 주요 컬럼 | 비고 |
|---|---|---|---|
| stadiums | PK `id` | name, team, address, capacity, color, intro, map_url, seat_guides(JSONB) | 좌석 안내 묶음은 JSONB |
| zones | PK `id` | stadium_id(FK), name, side, section, feature, recommendation, tip, link, guide_key, seat_order | `(stadium_id, guide_key, name)` 유일 |
| foods | PK `id` | stadium_id(FK), name, location, note | |
| transit | PK `id` | stadium_id(FK), kind(`transit`/`parking`), title, body | kind CHECK |
| bookmarks | PK `(user_id, stadium_id)` | created_at | 복합 키로 중복 방지 |
| plans | PK `id` | user_id(FK auth.users), stadium_id(FK), draft(JSONB), created_at, updated_at | draft는 객체이며 stadiumId가 stadium_id와 일치해야 함(CHECK) |

## 삭제 규칙
- 경기장 삭제 시 zones, foods, transit, bookmarks는 함께 삭제(CASCADE).
- 사용자 삭제 시 bookmarks, plans도 삭제(CASCADE).
- 계획이 있는 경기장은 삭제 불가(RESTRICT).

## 인덱스
- `zones_stadium_guide_name_key` (stadium_id, guide_key, name) 유일
- `plans_user_updated_idx` (user_id, updated_at DESC)
- `plans_stadium_idx` (stadium_id)

## 접근 제어
`plans`는 RLS를 켜고 anon·authenticated의 직접 권한을 회수했으며 서버(service_role)만 CRUD한다. 서버는 JWT로 확인한 사용자 ID만 조건에 쓴다. 다른 테이블의 RLS 정책은 별도 검증이 필요하다.

## 정규화 검토
- 좌석·먹거리·교통은 경기장별 1:N 테이블로 분리되어 있다.
- `plans.draft`는 단계별 입력을 한 번에 저장하는 JSONB로, 개별 조건 검색이 필요해지면 컬럼 분리를 검토한다.
