# Site A∴R∴L∴S∴ "Cavaleiros do Templo" Nº 2776

Site React (Vite + Tailwind) com banco de dados no Supabase. Hospedado na VPS da Hostinger.

- Código do site: `apps/web/src`
- Função de e-mail do formulário de contato (Supabase): `supabase/functions/send-contact-email`
- Publicação: `deploy/` — a VPS verifica a branch `main` a cada 2 minutos e publica sozinha.

## Rodar localmente

```bash
bun install
bun run dev      # http://localhost:3000
bun run build    # gera dist/apps/web
```

## Instalar na VPS (uma vez, como root)

```bash
ssh-keygen -t ed25519 -N "" -C vps-cavaleiros -f /root/.ssh/cavaleiros_deploy && cat /root/.ssh/cavaleiros_deploy.pub
# adicione a chave em GitHub > Settings > Deploy keys (somente leitura), depois:
GIT_SSH_COMMAND="ssh -i /root/.ssh/cavaleiros_deploy -o StrictHostKeyChecking=accept-new" \
  git clone -b main git@github.com:arthurbine-rgb/Cavaleiros.git /opt/cavaleiros \
  && bash /opt/cavaleiros/deploy/instalar-vps.sh
```
