// API do site Cavaleiros do Templo (roda na VPS com Bun).
//
// Rotas (o Caddy encaminha /api/* para cá):
//   POST /api/login                {cim, senha}           -> {token, user}
//   GET  /api/me                   (Bearer token)         -> {user}
//   POST /api/alterar-senha        {senhaAtual, novaSenha} (Bearer token)
//   POST /api/send-contact-email   {name, email, phone, message}
//   GET  /api/health
//
// O token é um JWT assinado com o mesmo segredo do PostgREST; o papel
// "obreiro" dá acesso às tabelas. As senhas ficam na tabela obreiro_senhas,
// que só esta API consegue ler.
import { SQL } from 'bun';
import bcrypt from 'bcryptjs';
import { createHmac, timingSafeEqual } from 'node:crypto';

const env = (name, fallback) => {
  const value = process.env[name] ?? fallback;
  if (value === undefined) throw new Error(`Variável de ambiente ${name} não definida`);
  return value;
};

const PORT = Number(env('PORT', '3002'));
const JWT_SECRET = env('JWT_SECRET');
const TOKEN_HOURS = Number(env('TOKEN_HOURS', '12'));
const SENDGRID_API_KEY = process.env.SENDGRID_API_KEY || '';
const CONTACT_TO = env('CONTACT_TO', 'secretaria@cavaleirosdotemplo2776.com.br');
const CONTACT_FROM = env('CONTACT_FROM', 'no-reply@cavaleirosdotemplo2776.com.br');

const sql = new SQL(env('DATABASE_URL'));

// ---------- JWT (HS256) ----------
const b64url = (input) => Buffer.from(input).toString('base64url');
const sign = (data) => createHmac('sha256', JWT_SECRET).update(data).digest('base64url');

const createToken = (claims) => {
  const now = Math.floor(Date.now() / 1000);
  const header = b64url(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const payload = b64url(JSON.stringify({ ...claims, iat: now, exp: now + TOKEN_HOURS * 3600 }));
  return `${header}.${payload}.${sign(`${header}.${payload}`)}`;
};

const verifyToken = (token) => {
  const parts = String(token || '').split('.');
  if (parts.length !== 3) return null;
  const [header, payload, signature] = parts;
  const expected = Buffer.from(sign(`${header}.${payload}`));
  const given = Buffer.from(signature);
  if (expected.length !== given.length || !timingSafeEqual(expected, given)) return null;
  try {
    const claims = JSON.parse(Buffer.from(payload, 'base64url').toString());
    if (!claims.exp || claims.exp < Math.floor(Date.now() / 1000)) return null;
    return claims;
  } catch {
    return null;
  }
};

const bearerClaims = (req) => {
  const auth = req.headers.get('authorization') || '';
  return auth.startsWith('Bearer ') ? verifyToken(auth.slice(7)) : null;
};

// ---------- limite de tentativas de login ----------
const attempts = new Map();
const LIMIT = 10;
const WINDOW_MS = 15 * 60 * 1000;

const clientIp = (req, server) =>
  (req.headers.get('x-forwarded-for') || '').split(',').pop().trim() || server.requestIP(req)?.address || 'desconhecido';

const tooManyAttempts = (key) => {
  const now = Date.now();
  const entry = attempts.get(key);
  if (!entry || entry.reset < now) {
    attempts.set(key, { count: 1, reset: now + WINDOW_MS });
    return false;
  }
  entry.count += 1;
  return entry.count > LIMIT;
};

// ---------- utilitários ----------
const json = (status, body) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
  });

const readJson = async (req) => {
  try {
    return await req.json();
  } catch {
    return {};
  }
};

const escapeHtml = (value) =>
  String(value ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const publicUser = (o) => ({
  id: o.id,
  nome: o.nome,
  cim: o.old_id,
  cargo: o.cargo || 'membro',
  criado_em: o.criado_em,
});

const isHash = (value) => typeof value === 'string' && /^\$2[aby]\$\d\d\$/.test(value);

const checkPassword = (password, stored) => {
  if (!password || !stored) return false;
  if (isHash(stored)) return bcrypt.compareSync(password, stored);
  return password === stored; // senhas antigas em texto puro (convertidas no próximo login)
};

const findObreiroById = async (id) => {
  const rows = await sql`select id, nome, old_id, cargo, ativo, criado_em from obreiros where id::text = ${String(id)} limit 1`;
  return rows[0] || null;
};

// ---------- rotas ----------
const routes = {
  'GET /api/health': async () => {
    await sql`select 1`;
    return json(200, { ok: true });
  },

  'POST /api/login': async (req, server) => {
    if (tooManyAttempts(clientIp(req, server))) {
      return json(429, { error: 'Muitas tentativas. Aguarde 15 minutos e tente de novo.' });
    }
    const { cim, senha } = await readJson(req);
    const cleanCim = String(cim || '').trim();
    if (!cleanCim || !senha) return json(400, { error: 'Informe CIM e senha.' });

    const rows = await sql`
      select o.id, o.nome, o.old_id, o.cargo, o.ativo, o.criado_em, s.senha
      from obreiros o left join obreiro_senhas s on s.obreiro_id::text = o.id::text
      where o.old_id::text = ${cleanCim}
      limit 1`;
    const obreiro = rows[0];

    if (!obreiro || !checkPassword(senha, obreiro.senha)) {
      return json(401, { error: 'CIM ou Senha inválidos.' });
    }
    if (obreiro.ativo === false) {
      return json(403, { error: 'Obreiro inativo. Procure a secretaria.' });
    }

    if (!isHash(obreiro.senha)) {
      const hashed = bcrypt.hashSync(senha, 10);
      await sql`update obreiro_senhas set senha = ${hashed}, atualizado_em = now() where obreiro_id::text = ${String(obreiro.id)}`;
    }

    const user = publicUser(obreiro);
    const token = createToken({ role: 'obreiro', sub: String(obreiro.id), cargo: user.cargo });
    return json(200, { token, user });
  },

  'GET /api/me': async (req) => {
    const claims = bearerClaims(req);
    if (!claims) return json(401, { error: 'Sessão expirada.' });
    const obreiro = await findObreiroById(claims.sub);
    if (!obreiro || obreiro.ativo === false) return json(401, { error: 'Sessão expirada.' });
    return json(200, { user: publicUser(obreiro) });
  },

  'POST /api/alterar-senha': async (req) => {
    const claims = bearerClaims(req);
    if (!claims) return json(401, { error: 'Não autenticado.' });
    const { senhaAtual, novaSenha } = await readJson(req);
    if (!novaSenha || String(novaSenha).length < 6) {
      return json(400, { error: 'A nova senha deve ter pelo menos 6 caracteres.' });
    }
    const rows = await sql`select senha from obreiro_senhas where obreiro_id::text = ${claims.sub} limit 1`;
    if (!checkPassword(senhaAtual, rows[0]?.senha)) {
      return json(400, { error: 'Senha atual incorreta.' });
    }
    const hashed = bcrypt.hashSync(String(novaSenha), 10);
    await sql`update obreiro_senhas set senha = ${hashed}, atualizado_em = now() where obreiro_id::text = ${claims.sub}`;
    return json(200, { success: true });
  },

  'POST /api/send-contact-email': async (req, server) => {
    if (tooManyAttempts(`contato:${clientIp(req, server)}`)) {
      return json(429, { error: 'Muitas mensagens enviadas. Tente mais tarde.' });
    }
    const { name, email, phone, message } = await readJson(req);
    if (!name || !email || !message) return json(400, { error: 'Preencha nome, e-mail e mensagem.' });

    if (!SENDGRID_API_KEY) {
      console.warn('SENDGRID_API_KEY não configurada: mensagem de contato não enviada.', { name, email });
      return json(200, { success: true, simulated: true });
    }

    const response = await fetch('https://api.sendgrid.com/v3/mail/send', {
      method: 'POST',
      headers: { Authorization: `Bearer ${SENDGRID_API_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        personalizations: [{ to: [{ email: CONTACT_TO }] }],
        from: { email: CONTACT_FROM, name: 'Site Cavaleiros do Templo' },
        reply_to: { email: String(email), name: String(name) },
        subject: `Novo Contato do Site: ${String(name).slice(0, 100)}`,
        content: [{
          type: 'text/html',
          value: `
            <h3>Novo contato recebido pelo site</h3>
            <p><strong>Nome:</strong> ${escapeHtml(name)}</p>
            <p><strong>Email:</strong> ${escapeHtml(email)}</p>
            <p><strong>Telefone:</strong> ${escapeHtml(phone || 'Não informado')}</p>
            <p><strong>Mensagem:</strong><br>${escapeHtml(message).replace(/\n/g, '<br>')}</p>`,
        }],
      }),
    });

    if (!response.ok) {
      console.error('Erro SendGrid:', await response.text());
      return json(502, { error: 'Não foi possível enviar a mensagem agora.' });
    }
    return json(200, { success: true });
  },
};

Bun.serve({
  hostname: '127.0.0.1',
  port: PORT,
  async fetch(req, server) {
    const { pathname } = new URL(req.url);
    const handler = routes[`${req.method} ${pathname}`];
    if (!handler) return json(404, { error: 'Não encontrado.' });
    try {
      return await handler(req, server);
    } catch (err) {
      console.error(`${req.method} ${pathname}:`, err);
      return json(500, { error: 'Erro interno.' });
    }
  },
});

console.log(`API Cavaleiros ouvindo em 127.0.0.1:${PORT}`);
