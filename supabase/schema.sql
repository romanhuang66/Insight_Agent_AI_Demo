-- Run once in the dedicated InsightAgent Supabase project's SQL Editor.
create table if not exists public.insight_batches (
 id uuid primary key, user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
 name text not null, payload jsonb not null, created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
alter table public.insight_batches enable row level security;
create policy "owners select batches" on public.insight_batches for select to authenticated using ((select auth.uid())=user_id);
create policy "owners insert batches" on public.insight_batches for insert to authenticated with check ((select auth.uid())=user_id);
create policy "owners update batches" on public.insight_batches for update to authenticated using ((select auth.uid())=user_id) with check ((select auth.uid())=user_id);
-- Per-account model request quota. No client write access to counters.
create table if not exists public.insight_quota (user_id uuid not null references auth.users(id) on delete cascade, hour timestamptz not null, calls integer not null default 0, primary key(user_id,hour));
alter table public.insight_quota enable row level security;
create or replace function public.consume_analysis_quota() returns boolean language plpgsql security definer set search_path=public as $$
declare n integer;
begin
 if auth.uid() is null then return false; end if;
 insert into public.insight_quota(user_id,hour,calls) values(auth.uid(),date_trunc('hour',now()),1)
 on conflict(user_id,hour) do update set calls=insight_quota.calls+1 returning calls into n;
 return n<=60;
end;$$;
revoke all on function public.consume_analysis_quota() from public,anon;
grant execute on function public.consume_analysis_quota() to authenticated;
