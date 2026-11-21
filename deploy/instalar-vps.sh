#!/usr/bin/env bash
# Instala o site Cavaleiros do Templo na VPS (Ubuntu 24.04):
# PostgreSQL (banco), PostgREST (acesso ao banco), API (login e contato),
# Caddy (servidor web com HTTPS) e atualização automática a partir do GitHub.
#
# Rode como root:  bash /opt/cavaleiros/deploy/instalar-vps.sh
# Pode rodar de novo quantas vezes precisar; ele continua de onde parou.
set -euo pipefail

REPO_DIR=/opt/cavaleiros
BRANCH="${CAVALEIROS_BRANCH:-main}"
CONF=/etc/cavaleiros
POSTGREST_VERSION=v12.2.3
PG_VERSION=17
export DEBIAN_FRONTEND=noninteractive
export PATH="/root/.bun/bin:$PATH"

[[ -d $REPO_DIR/.git ]] || { echo "Clone o repositório em $REPO_DIR primeiro (veja o README)."; exit 1; }
cd "$REPO_DIR"

senha_aleatoria() { openssl rand -hex 32; }

echo "==> 1/7 Instalando programas"
apt-get update -qq
apt-get install -y -qq git rsync curl unzip xz-utils openssl ca-certificates gnupg \
  debian-keyring debian-archive-keyring apt-transport-https postgresql-common >/dev/null
if ! command -v caddy >/dev/null; then
  curl -1sLf 'https://dl.cloudsmith.io/public/caddy/stable/gpg.key' | gpg --dearmor --yes -o /usr/share/keyrings/caddy-stable-archive-keyring.gpg
  curl -1sLf 'https://dl.cloudsmith.io/public/caddy/stable/debian.deb.txt' > /etc/apt/sources.list.d/caddy-stable.list
  apt-get update -qq && apt-get install -y -qq caddy >/dev/null
fi
if ! dpkg -s "postgresql-$PG_VERSION" >/dev/null 2>&1; then
  /usr/share/postgresql-common/pgdg/apt.postgresql.org.sh -y >/dev/null
  apt-get install -y -qq "postgresql-$PG_VERSION" >/dev/null
fi
if [[ ! -x /root/.bun/bin/bun ]]; then
  curl -fsSL https://bun.sh/install | bash >/dev/null
fi
if [[ ! -x /usr/local/bin/postgrest ]] || ! /usr/local/bin/postgrest --version 2>/dev/null | grep -q "${POSTGREST_VERSION#v}"; then
  curl -fsSL "https://github.com/PostgREST/postgrest/releases/download/$POSTGREST_VERSION/postgrest-$POSTGREST_VERSION-linux-static-x64.tar.xz" \
    | tar -xJ -C /usr/local/bin postgrest
  chmod +x /usr/local/bin/postgrest
fi
systemctl enable --now postgresql >/dev/null

echo "==> 2/7 Configurações e senhas internas (geradas uma vez, só nesta VPS)"
mkdir -p "$CONF" && chmod 700 "$CONF"
if [[ ! -f $CONF/segredos.env ]]; then
  cat > "$CONF/segredos.env" <<SEG
JWT_SECRET=$(senha_aleatoria)
AUTHENTICATOR_PASSWORD=$(senha_aleatoria)
API_DB_PASSWORD=$(senha_aleatoria)
SEG
  chmod 600 "$CONF/segredos.env"
fi
# shellcheck disable=SC1091
source "$CONF/segredos.env"

echo "==> 3/7 Banco de dados"
sudo -u postgres psql -X -q <<SQL
do \$\$ begin
  if not exists (select from pg_roles where rolname = 'authenticator') then
    create role authenticator login noinherit;
  end if;
  if not exists (select from pg_roles where rolname = 'api_login') then
    create role api_login login;
  end if;
end \$\$;
alter role authenticator password '$AUTHENTICATOR_PASSWORD';
alter role api_login password '$API_DB_PASSWORD';
SQL
if ! sudo -u postgres psql -X -tAc "select 1 from pg_database where datname='cavaleiros'" | grep -q 1; then
  sudo -u postgres createdb cavaleiros
fi

TEM_DADOS=$(sudo -u postgres psql -X -d cavaleiros -tAc "select to_regclass('public.obreiros') is not null")
if [[ "$TEM_DADOS" != "t" ]]; then
  echo "   O banco ainda está vazio: vamos copiar os dados do Supabase."
  bash "$REPO_DIR/deploy/db/importar-do-supabase.sh"
fi
sudo -u postgres psql -X -q -d cavaleiros -v ON_ERROR_STOP=1 -f "$REPO_DIR/deploy/db/seguranca.sql"

echo "==> 4/7 PostgREST e API"
id -u cavaleiros >/dev/null 2>&1 || useradd --system --no-create-home --shell /usr/sbin/nologin cavaleiros
cat > "$CONF/postgrest.conf" <<CFG
db-uri = "postgres://authenticator:$AUTHENTICATOR_PASSWORD@127.0.0.1:5432/cavaleiros"
db-schemas = "public"
db-anon-role = "web_anon"
jwt-secret = "$JWT_SECRET"
server-host = "127.0.0.1"
server-port = 3001
CFG
cat > "$CONF/api.env" <<CFG
PORT=3002
JWT_SECRET=$JWT_SECRET
DATABASE_URL=postgres://api_login:$API_DB_PASSWORD@127.0.0.1:5432/cavaleiros
CFG
if [[ -f $CONF/sendgrid.env ]]; then cat "$CONF/sendgrid.env" >> "$CONF/api.env"; fi
chown root:cavaleiros "$CONF" "$CONF/postgrest.conf" "$CONF/api.env"
chmod 750 "$CONF"; chmod 640 "$CONF/postgrest.conf" "$CONF/api.env"

cat > /etc/systemd/system/cavaleiros-postgrest.service <<UNIT
[Unit]
Description=Cavaleiros - acesso ao banco (PostgREST)
After=postgresql.service
[Service]
User=cavaleiros
ExecStart=/usr/local/bin/postgrest $CONF/postgrest.conf
ExecReload=/bin/kill -SIGUSR1 \$MAINPID
Restart=always
[Install]
WantedBy=multi-user.target
UNIT
install -m 755 /root/.bun/bin/bun /usr/local/bin/bun
cat > /etc/systemd/system/cavaleiros-api.service <<UNIT
[Unit]
Description=Cavaleiros - API (login e contato)
After=postgresql.service
[Service]
User=cavaleiros
WorkingDirectory=$REPO_DIR/apps/api
EnvironmentFile=$CONF/api.env
Environment=HOME=/tmp
ExecStart=/usr/local/bin/bun server.js
Restart=always
[Install]
WantedBy=multi-user.target
UNIT

echo "==> 5/7 Compilando e publicando o site"
CAVALEIROS_BRANCH="$BRANCH" "$REPO_DIR/deploy/atualizar-site.sh" --forcar

echo "==> 6/7 Ligando os serviços"
cp "$REPO_DIR/deploy/Caddyfile" /etc/caddy/Caddyfile
if command -v ufw >/dev/null && ufw status | grep -q "Status: active"; then
  ufw allow 80/tcp >/dev/null; ufw allow 443/tcp >/dev/null
fi
systemctl daemon-reload
systemctl enable --now caddy cavaleiros-postgrest cavaleiros-api >/dev/null
systemctl restart cavaleiros-postgrest cavaleiros-api
systemctl reload caddy || systemctl restart caddy

echo "==> 7/7 Atualização automática (a cada 2 minutos)"
cat > /etc/systemd/system/cavaleiros-atualizar.service <<UNIT
[Unit]
Description=Atualiza o site Cavaleiros a partir do GitHub
[Service]
Type=oneshot
Environment=CAVALEIROS_BRANCH=$BRANCH
ExecStart=$REPO_DIR/deploy/atualizar-site.sh
UNIT
cat > /etc/systemd/system/cavaleiros-atualizar.timer <<UNIT
[Unit]
Description=Verifica atualizações do site a cada 2 minutos
[Timer]
OnBootSec=1min
OnUnitActiveSec=2min
[Install]
WantedBy=timers.target
UNIT
systemctl daemon-reload
systemctl enable --now cavaleiros-atualizar.timer >/dev/null

echo "==> Backup diário do banco (guarda 7 dias em /root/backups-cavaleiros)"
cat > /etc/cron.d/cavaleiros-backup <<'CRON'
30 3 * * * root mkdir -p /root/backups-cavaleiros && sudo -u postgres pg_dump -Fc cavaleiros > /root/backups-cavaleiros/diario-$(date +\%a).dump
CRON

sleep 2
if curl -fsS http://127.0.0.1:3002/api/health >/dev/null && curl -fsS -o /dev/null http://127.0.0.1:3001/sessoes?limit=1; then
  echo
  echo "PRONTO! Teste em: http://82.25.64.201"
else
  echo "Algo não subiu. Veja: journalctl -u cavaleiros-api -u cavaleiros-postgrest -n 50"
  exit 1
fi
