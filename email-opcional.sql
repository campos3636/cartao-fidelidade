-- Preserva os e-mails existentes e permite clientes sem e-mail.
alter table public.clients alter column email drop not null;
