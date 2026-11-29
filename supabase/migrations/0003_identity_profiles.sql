create table if not exists public.identity_profiles (
  id uuid primary key references public.goals(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  state jsonb not null check (jsonb_typeof(state) = 'object' and pg_column_size(state) <= 524288)
);
create index if not exists identity_profiles_user_idx on public.identity_profiles(user_id);
alter table public.identity_profiles enable row level security;
grant select, insert, update, delete on public.identity_profiles to authenticated;
drop policy if exists identity_profile_owner on public.identity_profiles;
create policy identity_profile_owner on public.identity_profiles for all to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()) and exists (
    select 1 from public.goals where goals.id = identity_profiles.id
      and goals.user_id = (select auth.uid())
  ));
