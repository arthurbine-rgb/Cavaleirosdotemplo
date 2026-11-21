-- Segurança do banco do site (aplicado na instalação e em cada atualização).
-- Pode rodar várias vezes sem problema.
--
-- Papéis:
--   web_anon  visitante sem login: só lê o calendário de sessões
--   obreiro   obreiro logado (token emitido pela API): lê e grava as tabelas
--   api_login usado só pela API para conferir e trocar senhas
--
-- As senhas não ficam mais na tabela obreiros: um gatilho move qualquer senha
-- gravada lá para obreiro_senhas (sempre como hash bcrypt), que o site não lê.

create schema if not exists extensions;
create extension if not exists pgcrypto with schema extensions;

do $$ begin
  if not exists (select from pg_roles where rolname = 'web_anon') then create role web_anon nologin; end if;
  if not exists (select from pg_roles where rolname = 'obreiro') then create role obreiro nologin; end if;
end $$;
grant web_anon, obreiro to authenticator;

-- Políticas herdadas do Supabase dependem do login do Supabase: removidas.
-- O controle de acesso passa a ser pelas permissões dos papéis acima.
do $$
declare r record;
begin
  for r in select schemaname, tablename, policyname from pg_policies where schemaname = 'public' loop
    execute format('drop policy %I on %I.%I', r.policyname, r.schemaname, r.tablename);
  end loop;
  for r in select tablename from pg_tables where schemaname = 'public' loop
    execute format('alter table public.%I disable row level security', r.tablename);
  end loop;
end $$;

-- Tabela de senhas (mesmo tipo de id da tabela obreiros)
do $$
declare id_type text;
begin
  select format_type(atttypid, atttypmod) into id_type
  from pg_attribute where attrelid = 'public.obreiros'::regclass and attname = 'id';
  execute format(
    'create table if not exists public.obreiro_senhas (
       obreiro_id %s primary key,
       senha text not null,
       atualizado_em timestamptz not null default now())', id_type);
end $$;

create or replace function public.hash_senha(valor text) returns text
language sql volatile as $$
  select case when valor ~ '^\$2[aby]\$\d\d\$' then valor
              else extensions.crypt(valor, extensions.gen_salt('bf', 10)) end
$$;

-- Move senhas que ainda estejam na tabela obreiros
insert into public.obreiro_senhas (obreiro_id, senha)
  select id, public.hash_senha(senha) from public.obreiros where coalesce(senha, '') <> ''
  on conflict (obreiro_id) do update set senha = excluded.senha, atualizado_em = now();
update public.obreiros set senha = null where senha is not null;
update public.obreiro_senhas set senha = public.hash_senha(senha) where senha !~ '^\$2[aby]\$\d\d\$';

create or replace function public.guardar_senha_obreiro() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if coalesce(new.senha, '') <> '' then
    insert into public.obreiro_senhas (obreiro_id, senha) values (new.id, public.hash_senha(new.senha))
    on conflict (obreiro_id) do update set senha = excluded.senha, atualizado_em = now();
  end if;
  new.senha := null;
  return new;
end $$;

create or replace function public.apagar_senha_obreiro() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  delete from public.obreiro_senhas where obreiro_id = old.id;
  return old;
end $$;

drop trigger if exists trg_guardar_senha on public.obreiros;
create trigger trg_guardar_senha before insert or update of senha on public.obreiros
  for each row execute function public.guardar_senha_obreiro();

drop trigger if exists trg_apagar_senha on public.obreiros;
create trigger trg_apagar_senha after delete on public.obreiros
  for each row execute function public.apagar_senha_obreiro();

-- Permissões
revoke all on all tables in schema public from public, web_anon, obreiro;
revoke execute on all functions in schema public from public, web_anon;
grant execute on all functions in schema public to obreiro;
grant usage on schema public to web_anon, obreiro;

grant select on public.sessoes to web_anon;

grant select, insert, update, delete on all tables in schema public to obreiro;
revoke all on public.obreiro_senhas from obreiro;
grant usage, select on all sequences in schema public to obreiro;
alter default privileges in schema public grant select, insert, update, delete on tables to obreiro;
alter default privileges in schema public grant usage, select on sequences to obreiro;

grant usage on schema public to api_login;
grant select on public.obreiros to api_login;
grant select, update on public.obreiro_senhas to api_login;

notify pgrst, 'reload schema';
