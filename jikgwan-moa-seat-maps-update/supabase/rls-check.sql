-- 직관모아 RLS·권한 점검용 SQL (읽기 전용: SELECT만 있음)
-- Supabase SQL Editor에서 한 번에 실행하고, 결과 3개를 확인한다.

-- 1. 테이블별 RLS 활성화 여부 (모두 true여야 함)
select tablename, rowsecurity
from pg_tables
where schemaname = 'public'
order by tablename;

-- 2. 정책 목록 (정책이 없으면 RLS가 켜진 테이블은 anon/authenticated의 접근이 모두 막힘)
select tablename, policyname, cmd, roles, qual, with_check
from pg_policies
where schemaname = 'public'
order by tablename, policyname;

-- 3. anon·authenticated에게 열려 있는 테이블 권한 (plans는 결과에 없어야 함)
select table_name, grantee, string_agg(privilege_type, ', ' order by privilege_type) as privileges
from information_schema.role_table_grants
where table_schema = 'public' and grantee in ('anon', 'authenticated')
group by table_name, grantee
order by table_name, grantee;
