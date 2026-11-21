// Cliente de dados do site.
//
// O banco agora é um PostgreSQL próprio na VPS, exposto pelo PostgREST em
// /rest/v1 (mesma API de consultas que o Supabase usava). Por isso o restante
// do código continua usando `supabase.from('tabela').select()...` sem mudanças.
//
// - O token de login (emitido por /api/login) é enviado em cada requisição;
//   sem login só é possível ler o calendário público de sessões.
// - `supabase.functions.invoke(nome)` chama /api/<nome> no servidor.
// - `supabase.channel(...)` (tempo real) foi trocado por um aviso local:
//   quando esta aba grava em uma tabela, as telas que escutam essa tabela
//   recarregam.
import { PostgrestClient } from '@supabase/postgrest-js';

const API_BASE = (import.meta.env.VITE_API_URL || window.location.origin).replace(/\/$/, '');
const TOKEN_KEY = 'auth_token';

export const getAuthToken = () => {
  try {
    return localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
};

const MUTATING = new Set(['POST', 'PATCH', 'PUT', 'DELETE']);
const CHANGE_EVENT = 'db-change';

const authorizedFetch = async (input, init = {}) => {
  const headers = new Headers(init.headers || {});
  const token = getAuthToken();
  if (token) headers.set('Authorization', `Bearer ${token}`);

  const response = await fetch(input, { ...init, headers });

  if (response.status === 401 && token) {
    // Token vencido ou inválido: encerra a sessão local.
    window.dispatchEvent(new CustomEvent('auth-expired'));
  }

  const method = (init.method || 'GET').toUpperCase();
  if (response.ok && MUTATING.has(method)) {
    const url = new URL(typeof input === 'string' ? input : input.url, window.location.origin);
    const table = url.pathname.split('/').filter(Boolean).pop();
    window.dispatchEvent(new CustomEvent(CHANGE_EVENT, { detail: { table, method } }));
  }

  return response;
};

const rest = new PostgrestClient(`${API_BASE}/rest/v1`, { fetch: authorizedFetch });

export const apiRequest = async (path, body, { method = 'POST' } = {}) => {
  try {
    const response = await authorizedFetch(`${API_BASE}/api/${path}`, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    const data = await response.json().catch(() => null);
    if (!response.ok) {
      return { data: null, error: { message: data?.error || `Erro ${response.status}`, status: response.status } };
    }
    return { data, error: null };
  } catch (err) {
    return { data: null, error: { message: err.message || 'Falha de conexão' } };
  }
};

const createChannel = () => {
  const listeners = [];
  const channel = {
    on(_type, filter, callback) {
      const handler = (event) => {
        if (!filter?.table || filter.table === event.detail.table) {
          callback({ table: event.detail.table, eventType: event.detail.method });
        }
      };
      listeners.push(handler);
      return channel;
    },
    subscribe(callback) {
      listeners.forEach((handler) => window.addEventListener(CHANGE_EVENT, handler));
      if (callback) callback('SUBSCRIBED');
      return channel;
    },
    unsubscribe() {
      listeners.forEach((handler) => window.removeEventListener(CHANGE_EVENT, handler));
    },
  };
  return channel;
};

const customSupabaseClient = {
  from: (table) => rest.from(table),
  functions: {
    invoke: (name, { body } = {}) => apiRequest(name, body),
  },
  channel: () => createChannel(),
  removeChannel: (channel) => channel?.unsubscribe?.(),
};

export default customSupabaseClient;

export {
  customSupabaseClient,
  customSupabaseClient as supabase,
};
