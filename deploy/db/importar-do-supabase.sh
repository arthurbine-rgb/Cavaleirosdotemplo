#!/usr/bin/env bash
# Copia tabelas e dados do Supabase para o PostgreSQL da VPS.
# Uso (como root):  bash /opt/cavaleiros/deploy/db/importar-do-supabase.sh [--substituir]
# A senha de conexão é pedida no terminal e não fica gravada em lugar nenhum.
set -euo pipefail

DB=cavaleiros
BACKUP_DIR=/root/backups-cavaleiros
TABELAS="obreiros sessoes presencas filhos_obreiros documentos aniversarios agapes duplas_agape"
psql_local() { sudo -u postgres psql -X -q -d "$DB" "$@"; }

EXISTENTES=$(psql_local -tAc "select count(*) from pg_tables where schemaname='public'")
if [[ "$EXISTENTES" != "0" && "${1:-}" != "--substituir" ]]; then
  echo "O banco '$DB' já tem tabelas. Para apagar e importar de novo, rode com --substituir."
  exit 1
fi

echo
echo "Cole a 'connection string' do Supabase (Dashboard > Connect > Session pooler)."
echo "Ela começa com postgresql:// e já deve conter a senha do banco no lugar de [YOUR-PASSWORD]."
read -rsp "Connection string: " SUPABASE_URL; echo
[[ "$SUPABASE_URL" == postgres* ]] || { echo "Não parece uma connection string válida."; exit 1; }

mkdir -p "$BACKUP_DIR" && chmod 700 "$BACKUP_DIR"
ARQUIVO="$BACKUP_DIR/supabase-$(date +%Y%m%d-%H%M%S).sql"

echo "==> Baixando cópia do Supabase (fica guardada em $ARQUIVO)"
pg_dump "$SUPABASE_URL" --schema=public --no-owner --no-privileges --no-publications --no-subscriptions -f "$ARQUIVO"
chmod 600 "$ARQUIVO"

if [[ "${1:-}" == "--substituir" ]]; then
  echo "==> Apagando tabelas atuais do banco local"
  psql_local -c "drop schema public cascade; create schema public;"
fi

echo "==> Preparando compatibilidade com o Supabase"
psql_local <<'SQL'
create schema if not exists extensions;
create extension if not exists "uuid-ossp" with schema extensions;
create extension if not exists pgcrypto with schema extensions;
do $$ begin
  if not exists (select from pg_roles where rolname = 'anon') then create role anon nologin; end if;
  if not exists (select from pg_roles where rolname = 'authenticated') then create role authenticated nologin; end if;
  if not exists (select from pg_roles where rolname = 'service_role') then create role service_role nologin; end if;
end $$;
create schema if not exists auth;
create or replace function auth.uid() returns uuid language sql stable as $$ select null::uuid $$;
create or replace function auth.role() returns text language sql stable as $$ select null::text $$;
create or replace function auth.jwt() returns jsonb language sql stable as $$ select '{}'::jsonb $$;
SQL

echo "==> Importando"
psql_local < "$ARQUIVO" 2> "$ARQUIVO.erros" || true
if [[ -s "$ARQUIVO.erros" ]]; then
  echo "   (avisos da importação em $ARQUIVO.erros — normalmente são itens específicos do Supabase)"
fi

echo "==> Conferindo quantidade de registros (Supabase x VPS)"
FALHOU=0
for t in $TABELAS; do
  ORIG=$(psql -X "$SUPABASE_URL" -tAc "select count(*) from public.$t" 2>/dev/null || echo "-")
  NOVO=$(psql_local -tAc "select count(*) from public.$t" 2>/dev/null || echo "-")
  printf "   %-18s Supabase: %-6s VPS: %s\n" "$t" "$ORIG" "$NOVO"
  [[ "$ORIG" == "$NOVO" ]] || FALHOU=1
done
unset SUPABASE_URL

if [[ $FALHOU == 1 ]]; then
  echo "ATENÇÃO: alguma tabela não bateu. Veja $ARQUIVO.erros"
  exit 1
fi
echo "Importação conferida: todas as tabelas batem."
