-- Execute uma vez no SQL Editor. Não exclui contas ou clientes existentes.
begin;
create table public.usernames (
  user_id uuid primary key references auth.users(id) on delete cascade,
  username text not null check (username ~ '^[A-Za-z0-9_]{3,30}$')
);
create unique index usernames_unique on public.usernames (lower(username));
alter table public.usernames enable row level security;
create policy "read_own_username" on public.usernames for select to authenticated using (auth.uid() = user_id);
create policy "insert_own_username" on public.usernames for insert to authenticated with check (auth.uid() = user_id);
create policy "update_own_username" on public.usernames for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
grant select, insert, update on public.usernames to authenticated;

-- Reserva o nome na mesma transação da criação da conta.
create function public.reserve_signup_username() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.usernames(user_id, username)
  values (new.id, new.raw_user_meta_data->>'username');
  return new;
end; $$;
revoke all on function public.reserve_signup_username() from public, anon, authenticated;
create trigger reserve_username_after_signup after insert on auth.users
for each row execute function public.reserve_signup_username();
commit;
