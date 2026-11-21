#!/usr/bin/env bash
# Busca a versão mais nova do site no GitHub e publica se houver mudança.
# Roda sozinho a cada 2 minutos (timer do systemd). Pode ser rodado à mão:
#   sudo /opt/cavaleiros/deploy/atualizar-site.sh --forcar
set -euo pipefail

REPO_DIR=/opt/cavaleiros
SITE_DIR=/var/www/cavaleiros
BRANCH="${CAVALEIROS_BRANCH:-main}"
STAMP=/var/lib/cavaleiros/ultimo-commit
export PATH="/root/.bun/bin:$PATH"
export GIT_SSH_COMMAND="ssh -i /root/.ssh/cavaleiros_deploy -o IdentitiesOnly=yes -o StrictHostKeyChecking=accept-new"

exec 9>/var/lock/cavaleiros-deploy.lock
flock -n 9 || exit 0

cd "$REPO_DIR"
git fetch --quiet origin "$BRANCH"
NOVO=$(git rev-parse "origin/$BRANCH")
ATUAL=$(cat "$STAMP" 2>/dev/null || true)

if [[ "$NOVO" == "$ATUAL" && "${1:-}" != "--forcar" ]]; then
  exit 0
fi

echo "Publicando $NOVO ..."
git checkout --quiet --force "$NOVO"
bun install --frozen-lockfile
bun run --cwd apps/web build

# Permissões do banco (só depois que os dados já foram importados)
if sudo -u postgres psql -X -d cavaleiros -tAc "select to_regclass('public.obreiros') is not null" 2>/dev/null | grep -q t; then
  sudo -u postgres psql -X -q -d cavaleiros -v ON_ERROR_STOP=1 -f deploy/db/seguranca.sql
fi

mkdir -p "$SITE_DIR"
rsync -a --delete dist/apps/web/ "$SITE_DIR/"

if ! cmp -s deploy/Caddyfile /etc/caddy/Caddyfile; then
  cp deploy/Caddyfile /etc/caddy/Caddyfile
  systemctl reload caddy
fi
systemctl restart cavaleiros-api 2>/dev/null || true

mkdir -p "$(dirname "$STAMP")"
echo "$NOVO" > "$STAMP"
echo "Site publicado: $NOVO"
