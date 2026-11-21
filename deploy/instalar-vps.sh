#!/usr/bin/env bash
# Instala o site Cavaleiros do Templo na VPS (Ubuntu 24.04).
# Rode como root no terminal da VPS:
#   curl -fsSL <link deste arquivo> | bash
# Pode rodar de novo quantas vezes precisar; ele continua de onde parou.
set -euo pipefail

REPO_SSH="git@github.com:arthurbine-rgb/Cavaleiros.git"
REPO_DIR=/opt/cavaleiros
BRANCH="${CAVALEIROS_BRANCH:-main}"
KEY=/root/.ssh/cavaleiros_deploy

echo "==> 1/5 Instalando programas (git, rsync, Caddy, Bun)"
export DEBIAN_FRONTEND=noninteractive
apt-get update -qq
apt-get install -y -qq git rsync curl unzip debian-keyring debian-archive-keyring apt-transport-https gnupg >/dev/null
if ! command -v caddy >/dev/null; then
  curl -1sLf 'https://dl.cloudsmith.io/public/caddy/stable/gpg.key' | gpg --dearmor --yes -o /usr/share/keyrings/caddy-stable-archive-keyring.gpg
  curl -1sLf 'https://dl.cloudsmith.io/public/caddy/stable/debian.deb.txt' > /etc/apt/sources.list.d/caddy-stable.list
  apt-get update -qq && apt-get install -y -qq caddy >/dev/null
fi
if [[ ! -x /root/.bun/bin/bun ]]; then
  curl -fsSL https://bun.sh/install | bash >/dev/null
fi

echo "==> 2/5 Chave de acesso ao GitHub"
mkdir -p /root/.ssh && chmod 700 /root/.ssh
[[ -f $KEY ]] || ssh-keygen -t ed25519 -N "" -C "vps-cavaleiros-deploy" -f "$KEY" >/dev/null
export GIT_SSH_COMMAND="ssh -i $KEY -o IdentitiesOnly=yes -o StrictHostKeyChecking=accept-new"
if ! git ls-remote "$REPO_SSH" >/dev/null 2>&1; then
  echo
  echo "------------------------------------------------------------------"
  echo " FALTA UM PASSO: autorize esta VPS a ler o repositório no GitHub."
  echo " 1. Abra: https://github.com/arthurbine-rgb/Cavaleiros/settings/keys/new"
  echo " 2. Title: VPS Hostinger    (NÃO marque 'Allow write access')"
  echo " 3. Key: cole a linha abaixo e clique em 'Add key'"
  echo
  cat "$KEY.pub"
  echo
  echo " Depois rode este mesmo comando de novo."
  echo "------------------------------------------------------------------"
  exit 1
fi

echo "==> 3/5 Baixando o site"
if [[ ! -d $REPO_DIR/.git ]]; then
  git clone --quiet --branch "$BRANCH" "$REPO_SSH" "$REPO_DIR"
fi
chmod +x "$REPO_DIR/deploy/atualizar-site.sh"

echo "==> 4/5 Compilando e publicando"
CAVALEIROS_BRANCH="$BRANCH" "$REPO_DIR/deploy/atualizar-site.sh" --forcar

echo "==> 5/5 Servidor web e atualização automática"
cp "$REPO_DIR/deploy/Caddyfile" /etc/caddy/Caddyfile
if command -v ufw >/dev/null && ufw status | grep -q "Status: active"; then
  ufw allow 80/tcp >/dev/null; ufw allow 443/tcp >/dev/null
fi
systemctl enable --now caddy >/dev/null
systemctl reload caddy || systemctl restart caddy

cat > /etc/systemd/system/cavaleiros-atualizar.service <<UNIT
[Unit]
Description=Atualiza o site Cavaleiros a partir do GitHub
[Service]
Type=oneshot
Environment=CAVALEIROS_BRANCH=$BRANCH
ExecStart=$REPO_DIR/deploy/atualizar-site.sh
ExecStartPost=/bin/sh -c 'cmp -s $REPO_DIR/deploy/Caddyfile /etc/caddy/Caddyfile || (cp $REPO_DIR/deploy/Caddyfile /etc/caddy/Caddyfile && systemctl reload caddy)'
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

echo
echo "PRONTO! Teste em: http://82.25.64.201"
