create table public.aubreepack_items(name text primary key check(length(name) between 1 and 100));
alter table public.aubreepack_items enable row level security;
revoke all on public.aubreepack_items from public,anon,authenticated;
grant select,insert,delete on public.aubreepack_items to anon;
create policy camp_access on public.aubreepack_items for all to anon
using (encode(sha256(convert_to(current_setting('request.headers',true)::jsonb->>'x-pack-token','UTF8')),'hex')='be0764da4ae82d4839f2e651195d97131e66e2a1fa2ffd51a422ba9a42ef3cb1');
