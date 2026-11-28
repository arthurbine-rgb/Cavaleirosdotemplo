#!/usr/bin/env bash
# Instalação em um comando só (repositório público):
#   curl -fsSL https://raw.githubusercontent.com/arthurbine-rgb/Cavaleirosdotemplo/main/deploy/bootstrap.sh | bash
#
# Baixa o código e roda a instalação em segundo plano. Se o terminal do
# navegador desconectar, a instalação continua; para acompanhar de novo:
#   tail -n 40 -f /root/instalacao.log
set -euo pipefail

REPO=https://github.com/arthurbine-rgb/Cavaleirosdotemplo.git
DIR=/opt/cavaleiros
LOG=/root/instalacao.log

export DEBIAN_FRONTEND=noninteractive
apt-get update -qq
apt-get install -y -qq git curl >/dev/null

if [[ -d $DIR/.git ]]; then
  git -C "$DIR" pull --ff-only --quiet
else
  git clone --quiet -b main "$REPO" "$DIR"
fi

: > "$LOG"
setsid nohup bash "$DIR/deploy/instalar-vps.sh" >> "$LOG" 2>&1 < /dev/null &
PID=$!
echo "Instalação iniciada (acompanhe com: tail -n 40 -f $LOG)"
echo
tail -n +1 -f --pid="$PID" "$LOG" || true
echo
if grep -q "^PRONTO" "$LOG"; then
  echo "Terminou com sucesso."
else
  echo "A instalação terminou sem a mensagem PRONTO. Veja as últimas linhas acima."
fi
