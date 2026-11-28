# Site A∴R∴L∴S∴ "Cavaleiros do Templo" Nº 2776

Tudo roda na VPS da Hostinger (82.25.64.201):

| Parte | O que é | Onde está no código |
|---|---|---|
| Site | React (Vite + Tailwind) | `apps/web` |
| Banco de dados | PostgreSQL 17 na própria VPS | segurança em `deploy/db/seguranca.sql` |
| Acesso ao banco | PostgREST em `/rest/v1` (mesma forma de consulta do Supabase) | `apps/web/src/lib/customSupabaseClient.js` |
| API | Login, sessão, troca de senha e e-mail do contato, em `/api` | `apps/api/server.js` |
| Servidor web | Caddy, com HTTPS automático | `deploy/Caddyfile` |

**Publicação:** a VPS verifica a branch `main` a cada 2 minutos. Se houver mudança, ela compila e publica sozinha (`deploy/atualizar-site.sh`).

**Segurança:** sem login, só dá para ler o calendário de sessões. As senhas ficam em `obreiro_senhas`, que só a API lê, sempre como hash bcrypt.

**Backup:** cópia diária do banco em `/root/backups-cavaleiros` na VPS, guardando os últimos 7 dias.

## Rodar localmente

```bash
bun install
bun run dev      # http://localhost:3000  (use VITE_API_URL=https://cavaleirosdotemplo2776.com.br para usar os dados reais)
bun run build    # gera dist/apps/web
```

## Instalar na VPS, em um comando (repositório público)

```bash
curl -fsSL https://raw.githubusercontent.com/arthurbine-rgb/Cavaleirosdotemplo/main/deploy/bootstrap.sh | bash
```

Se o terminal desconectar, a instalação continua; acompanhe com `tail -n 40 -f /root/instalacao.log`.

## Instalar na VPS com chave de acesso (repositório privado)

```bash
ssh-keygen -t ed25519 -N "" -C vps-cavaleiros -f /root/.ssh/cavaleiros_deploy && cat /root/.ssh/cavaleiros_deploy.pub
# adicione a chave em GitHub > Settings > Deploy keys (somente leitura), depois:
GIT_SSH_COMMAND="ssh -i /root/.ssh/cavaleiros_deploy -o StrictHostKeyChecking=accept-new" \
  git clone -b main git@github.com:arthurbine-rgb/Cavaleirosdotemplo.git /opt/cavaleiros \
  && bash /opt/cavaleiros/deploy/instalar-vps.sh
```

No meio da instalação, os dados do site antigo (Horizons) são copiados para o banco novo (`deploy/db/importar-via-api.js`). A cópia lê as tabelas pela API pública do site antigo, então só funciona enquanto o site antigo continuar no ar com a área restrita aberta. Os dados ficam só na VPS, em `/root/backups-cavaleiros`. Para copiar de novo, apagando o banco atual: `bun /opt/cavaleiros/deploy/db/importar-via-api.js --substituir`.

## E-mail do formulário de contato (opcional)

Na VPS, como root:

```bash
echo "SENDGRID_API_KEY=SUA_CHAVE" > /etc/cavaleiros/sendgrid.env && chmod 600 /etc/cavaleiros/sendgrid.env
bash /opt/cavaleiros/deploy/instalar-vps.sh
```

Sem a chave, o formulário aceita a mensagem, mas não envia e-mail. Esse já era o comportamento no Supabase quando a chave não estava configurada.
