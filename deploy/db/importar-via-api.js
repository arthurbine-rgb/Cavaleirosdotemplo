// Copia os dados do site antigo (Supabase do Horizons) para o PostgreSQL da VPS.
//
// Como: lê cada tabela pela API pública, do mesmo jeito que o site antigo faz
// (usa a chave pública que já está no site), cria as tabelas no banco novo a
// partir dos próprios dados e grava tudo dentro de UMA transação: ou copia
// tudo, ou não muda nada.
//
// Uso (como root, na VPS):  bun /opt/cavaleiros/deploy/db/importar-via-api.js [--substituir]
// Os dados ficam só na VPS (cópia em /root/backups-cavaleiros), nunca no GitHub.
import { mkdirSync, writeFileSync, chmodSync } from 'node:fs';

const BASE = process.env.ORIGEM_URL || 'https://jzydiatkatmqbropbmru.supabase.co/rest/v1';
const KEY =
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imp6eWRpYXRrYXRtcWJyb3BibXJ1Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzMwODQ3NDEsImV4cCI6MjA4ODY2MDc0MX0.F2sD0BZ0cLHmHpRhWWlY5GAE6BHEhTEZgH2IJfTqzNc'; // chave pública do site antigo (a mesma que qualquer visitante usa)
const SUBSTITUIR = process.argv.includes('--substituir');
const DB = 'cavaleiros';
const PAGE = 1000;

// Colunas que o site usa. Servem para criar tabelas que estejam vazias no
// site antigo; nas demais, as colunas vêm dos próprios dados.
const ESPERADAS = {
  obreiros: ['id', 'nome', 'old_id', 'email', 'telefone', 'cargo', 'grau_masonico', 'cargo_administrativo', 'nome_esposa', 'foto_url', 'ativo', 'senha', 'data_nascimento', 'data_iniciacao', 'data_casamento', 'data_cunhada', 'data_sobrinhos', 'criado_em'],
  sessoes: ['id', 'data', 'hora', 'local', 'tipo', 'descricao', 'observacoes'],
  presencas: ['id', 'sessao_id', 'obreiro_id', 'status'],
  filhos_obreiros: ['id', 'obreiro_id', 'nome', 'data_nascimento'],
  documentos: ['id', 'nome', 'tipo', 'descricao', 'arquivo_url', 'arquivo_nome', 'criado_por', 'criado_em'],
  aniversarios: ['id', 'obreiro_id', 'tipo', 'data', 'descricao'],
  agapes: ['id', 'data', 'descricao', 'local', 'valor_total', 'observacoes'],
  duplas_agape: ['id', 'ordem', 'status', 'obreiro1_id', 'obreiro2_id'],
};
const TABELAS = Object.keys(ESPERADAS);

const psql = async (sql, args = []) => {
  const p = Bun.spawn(['sudo', '-u', 'postgres', 'psql', '-X', '-q', '-v', 'ON_ERROR_STOP=1', '-d', DB, ...args], {
    stdin: new Blob([sql]), stdout: 'pipe', stderr: 'pipe',
  });
  const [out, err, code] = await Promise.all([new Response(p.stdout).text(), new Response(p.stderr).text(), p.exited]);
  if (code !== 0) throw new Error(err.trim() || `psql saiu com código ${code}`);
  return out;
};
const ident = (s) => `"${String(s).replace(/"/g, '""')}"`;

// ---------- 1. ler do site antigo ----------
async function lerTabela(nome) {
  const linhas = [];
  for (let offset = 0; ; offset += PAGE) {
    let url = `${BASE}/${nome}?select=*&limit=${PAGE}&offset=${offset}&order=id.asc`;
    let res = await fetch(url, { headers: { apikey: KEY, Authorization: `Bearer ${KEY}` } });
    if (res.status === 400) { // tabela sem coluna id: sem ordenação
      url = `${BASE}/${nome}?select=*&limit=${PAGE}&offset=${offset}`;
      res = await fetch(url, { headers: { apikey: KEY, Authorization: `Bearer ${KEY}` } });
    }
    if (!res.ok) throw new Error(`${nome}: o site antigo respondeu ${res.status} ${(await res.text()).slice(0, 200)}`);
    const pagina = await res.json();
    linhas.push(...pagina);
    if (pagina.length < PAGE) break;
  }
  return linhas;
}

// ---------- 2. descobrir os tipos das colunas ----------
const RE_UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const RE_DATA = /^\d{4}-\d\d-\d\d$/;
const RE_TS_TZ = /^\d{4}-\d\d-\d\d[T ]\d\d:\d\d(:\d\d(\.\d+)?)?(Z|[+-]\d\d(:?\d\d)?)$/;
const RE_TS = /^\d{4}-\d\d-\d\d[T ]\d\d:\d\d(:\d\d(\.\d+)?)?$/;

function tipoDe(valores) {
  const v = valores.filter((x) => x !== null && x !== undefined);
  if (v.length === 0) return 'text';
  if (v.every((x) => typeof x === 'boolean')) return 'boolean';
  if (v.every((x) => typeof x === 'number')) return v.every(Number.isInteger) ? 'bigint' : 'numeric';
  if (v.every((x) => typeof x === 'object')) return 'jsonb';
  if (v.every((x) => typeof x === 'string')) {
    if (v.every((x) => RE_UUID.test(x))) return 'uuid';
    if (v.every((x) => RE_DATA.test(x))) return 'date';
    if (v.every((x) => RE_TS_TZ.test(x))) return 'timestamptz';
    if (v.every((x) => RE_TS.test(x))) return 'timestamp';
  }
  return 'text';
}

function montarEsquema(nome, linhas) {
  const colunas = [];
  const vistas = new Set();
  for (const l of linhas) for (const c of Object.keys(l)) if (!vistas.has(c)) { vistas.add(c); colunas.push(c); }
  const faltando = ESPERADAS[nome].filter((c) => !vistas.has(c));
  const tipos = {};
  for (const c of colunas) tipos[c] = tipoDe(linhas.map((l) => l[c]));
  for (const c of faltando) tipos[c] = c === 'id' ? 'uuid' : /^(ordem)$/.test(c) ? 'bigint' : /_id$/.test(c) && c !== 'old_id' ? 'uuid' : c === 'ativo' ? 'boolean' : /^data(_|$)/.test(c) ? 'date' : c === 'valor_total' ? 'numeric' : c === 'criado_em' ? 'timestamptz' : 'text';
  return { colunas: [...colunas, ...faltando], tipos, faltando };
}

function ddl(nome, esq, linhas) {
  const { colunas, tipos } = esq;
  const ids = linhas.map((l) => l.id);
  const idUnico = colunas.includes('id') && ids.every((x) => x !== null && x !== undefined) && new Set(ids).size === ids.length;
  const defs = colunas.map((c) => {
    let d = `${ident(c)} ${tipos[c]}`;
    if (c === 'id' && idUnico) d += ' primary key';
    if (c === 'id' && tipos[c] === 'uuid') d += ' default gen_random_uuid()';
    if (/^(criado_em|created_at|atualizado_em|updated_at)$/.test(c) && /^timestamp/.test(tipos[c])) d += ' default now()';
    return d;
  });
  return `create table public.${ident(nome)} (\n  ${defs.join(',\n  ')}\n);`;
}

// ---------- 3. executar ----------
async function main() {
  console.log('==> Lendo as tabelas do site antigo');
  const dados = {};
  for (const t of TABELAS) {
    dados[t] = await lerTabela(t);
    console.log(`   ${t.padEnd(18)} ${dados[t].length} registros`);
  }
  if (dados.obreiros.length === 0) {
    throw new Error('A tabela de obreiros veio vazia. O site antigo pode ter fechado o acesso (ex.: depois de publicar a versão com login). Nada foi alterado.');
  }

  const dir = `/root/backups-cavaleiros/api-${new Date().toISOString().replace(/[:.]/g, '-')}`;
  mkdirSync(dir, { recursive: true, mode: 0o700 });
  chmodSync('/root/backups-cavaleiros', 0o700);
  for (const t of TABELAS) writeFileSync(`${dir}/${t}.json`, JSON.stringify(dados[t]), { mode: 0o600 });
  console.log(`==> Cópia dos dados guardada em ${dir}`);

  const existentes = (await psql(`select count(*) from pg_tables where schemaname='public'`, ['-tA'])).trim();
  if (existentes !== '0' && !SUBSTITUIR) {
    throw new Error(`O banco '${DB}' já tem tabelas. Para apagar e copiar de novo, rode com --substituir.`);
  }

  const partes = ['begin;'];
  if (SUBSTITUIR) partes.push('drop schema public cascade; create schema public; grant usage on schema public to public;');
  const esquemas = {};
  for (const t of TABELAS) {
    esquemas[t] = montarEsquema(t, dados[t]);
    partes.push(ddl(t, esquemas[t], dados[t]));
    if (dados[t].length > 0) {
      const tag = `$dados_${Math.random().toString(36).slice(2, 10)}$`;
      partes.push(`insert into public.${ident(t)} select * from jsonb_populate_recordset(null::public.${ident(t)}, ${tag}${JSON.stringify(dados[t])}${tag}::jsonb);`);
    }
    const id = esquemas[t].tipos.id;
    if (id === 'bigint') {
      partes.push(`do $$ declare m bigint; begin select coalesce(max(id),0)+1 into m from public.${ident(t)}; execute format('alter table public.${ident(t)} alter column id add generated by default as identity (start with %s)', m); end $$;`);
    }
  }
  partes.push('commit;');

  console.log('==> Criando tabelas e gravando no banco novo');
  await psql(partes.join('\n'));

  console.log('==> Conferindo quantidade de registros (site antigo x VPS)');
  let ok = true;
  for (const t of TABELAS) {
    const novo = Number((await psql(`select count(*) from public.${ident(t)}`, ['-tA'])).trim());
    const bate = novo === dados[t].length;
    ok &&= bate;
    console.log(`   ${t.padEnd(18)} antigo: ${String(dados[t].length).padEnd(6)} VPS: ${String(novo).padEnd(6)} ${bate ? 'ok' : 'DIFERENTE'}`);
    if (esquemas[t].faltando.length && dados[t].length === 0) {
      console.log(`      (tabela vazia no site antigo; colunas criadas pelo que o site usa: ${esquemas[t].faltando.join(', ')})`);
    }
  }
  if (!ok) throw new Error('Alguma tabela não bateu.');
  console.log('Cópia conferida: todas as tabelas batem.');
}

main().catch((e) => { console.error('\nERRO:', e.message); process.exit(1); });
