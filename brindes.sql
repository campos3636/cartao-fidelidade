-- Execute uma vez no SQL Editor. Os brindes anteriores não foram registrados.
begin;
alter table public.clients add column brindes_entregues integer not null default 0 check (brindes_entregues >= 0);
create or replace function public.change_session(client_id uuid, action text) returns void
language plpgsql security invoker set search_path = '' as $$
begin
  update public.clients set
    count = case when action = 'add' then count + 1 when action = 'undo' then count - 1 when action = 'redeem' then 0 else count end,
    brindes_entregues = case when action = 'redeem' then brindes_entregues + 1 else brindes_entregues end
  where id = client_id and user_id = auth.uid()
    and ((action = 'add' and count < 10) or (action = 'undo' and count > 0) or (action = 'redeem' and count = 10));
  if not found then raise exception 'A operação não pôde ser realizada. Atualize a página.'; end if;
end; $$;
commit;
