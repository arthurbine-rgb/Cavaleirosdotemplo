import { supabase } from '@/lib/customSupabaseClient';

const executeOperation = async (operationName, table, action, data = null, id = null) => {
  console.log(`[Supabase] Iniciando operação: ${operationName} na tabela: ${table}`, { action, data, id });
  try {
    let response;
    switch (action) {
      case 'insert':
        response = await supabase.from(table).insert(data).select();
        break;
      case 'update':
        response = await supabase.from(table).update(data).eq('id', id).select();
        break;
      case 'delete':
        response = await supabase.from(table).delete().eq('id', id);
        break;
      default:
        throw new Error('Ação não suportada: ' + action);
    }

    if (response.error) {
      console.error(`[Supabase Error] ${operationName}:`, response.error);
      return { success: false, error: response.error };
    }

    console.log(`[Supabase Success] ${operationName} concluída.`, response.data);
    return { success: true, data: response.data ? response.data[0] : null };
  } catch (err) {
    console.error(`[Supabase Exception] ${operationName}:`, err);
    return { success: false, error: err.message };
  }
};

// Obreiros
export const insertObreiro = (data) => executeOperation('insertObreiro', 'obreiros', 'insert', data);
export const updateObreiro = (id, data) => executeOperation('updateObreiro', 'obreiros', 'update', data, id);
export const deleteObreiro = (id) => executeOperation('deleteObreiro', 'obreiros', 'delete', null, id);

// Sessões
export const insertSessao = (data) => executeOperation('insertSessao', 'sessoes', 'insert', data);
export const updateSessao = (id, data) => executeOperation('updateSessao', 'sessoes', 'update', data, id);
export const deleteSessao = (id) => executeOperation('deleteSessao', 'sessoes', 'delete', null, id);

// Presenças
export const insertPresenca = (data) => executeOperation('insertPresenca', 'presencas', 'insert', data);
export const updatePresenca = (id, data) => executeOperation('updatePresenca', 'presencas', 'update', data, id);
export const deletePresenca = (id) => executeOperation('deletePresenca', 'presencas', 'delete', null, id);

// Ágapes
export const insertAgape = (data) => executeOperation('insertAgape', 'agapes', 'insert', data);
export const updateAgape = (id, data) => executeOperation('updateAgape', 'agapes', 'update', data, id);
export const deleteAgape = (id) => executeOperation('deleteAgape', 'agapes', 'delete', null, id);

// Documentos
export const insertDocumento = (data) => executeOperation('insertDocumento', 'documentos', 'insert', data);
export const deleteDocumento = (id) => executeOperation('deleteDocumento', 'documentos', 'delete', null, id);

// Aniversários
export const insertAniversario = (data) => executeOperation('insertAniversario', 'aniversarios', 'insert', data);
export const updateAniversario = (id, data) => executeOperation('updateAniversario', 'aniversarios', 'update', data, id);
export const deleteAniversario = (id) => executeOperation('deleteAniversario', 'aniversarios', 'delete', null, id);

// Teste de Conexão
export const testSupabaseConnection = async () => {
  const tables = ['obreiros', 'sessoes', 'presencas', 'agapes', 'aniversarios', 'documentos'];
  const results = {};

  for (const table of tables) {
    try {
      const { data, error } = await supabase.from(table).select('*').limit(1);
      if (error) {
        results[table] = { status: 'error', message: error.message };
      } else {
        results[table] = { status: 'ok', count: data ? data.length : 0 };
      }
    } catch (err) {
      results[table] = { status: 'exception', message: err.message };
    }
  }
  
  return results;
};