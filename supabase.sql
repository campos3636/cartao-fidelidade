-- Execute uma vez no SQL Editor do projeto Supabase.
create table public.clients (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  name text not null check (length(trim(name)) between 1 and 100),
  phone text not null check (length(trim(phone)) between 1 and 30),
  email text not null check (length(trim(email)) between 1 and 150),
  count integer not null default 0 check (count between 0 and 10),
  created_at timestamptz not null default now()
);
alter table public.clients enable row level security;
create policy "clients_select_own" on public.clients for select to authenticated using (auth.uid() = user_id);
create policy "clients_insert_own" on public.clients for insert to authenticated with check (auth.uid() = user_id);
create policy "clients_update_own" on public.clients for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "clients_delete_own" on public.clients for delete to authenticated using (auth.uid() = user_id);
grant select, insert, update, delete on public.clients to authenticated;

create function public.change_session(client_id uuid, action text) returns void
language plpgsql security invoker set search_path = '' as $$
begin
  update public.clients set count = case
    when action = 'add' and count < 10 then count + 1
    when action = 'undo' and count > 0 then count - 1
    when action = 'redeem' and count = 10 then 0
    else count end
  where id = client_id and user_id = auth.uid()
    and ((action = 'add' and count < 10) or (action = 'undo' and count > 0) or (action = 'redeem' and count = 10));
  if not found then raise exception 'A operação não pôde ser realizada. Atualize a página.'; end if;
end; $$;
revoke all on function public.change_session(uuid, text) from public, anon;
grant execute on function public.change_session(uuid, text) to authenticated;
