import { supabase } from '@/lib/customSupabaseClient';

const getLocalData = (table) => {
  try {
    const data = JSON.parse(localStorage.getItem('app_data') || '{}');
    return data[table] || [];
  } catch (e) {
    return [];
  }
};

export const migrateObreirosToSupabase = async () => {
  try {
    const localObreiros = getLocalData('obreiros');
    const { data: existing, error: fetchErr } = await supabase.from('obreiros').select('nome, email');
    if (fetchErr) throw fetchErr;

    const newRecords = localObreiros.filter(local => 
      !existing.some(db => (db.email && db.email === local.email) || db.nome === local.nome)
    ).map(o => ({
      old_id: o.id || o.cim,
      nome: o.nome,
      email: o.email || null,
      telefone: o.telefone || null,
      data_nascimento: o.data_nascimento || null,
      data_iniciacao: o.data_iniciacao || null,
      data_casamento: o.data_casamento || null,
      data_cunhada: o.data_cunhada || null,
      data_sobrinhos: o.data_sobrinhos || null,
      cargo: o.cargo || 'membro',
      foto_url: o.foto_url || null,
      ativo: o.status === 'Ativo'
    }));

    if (newRecords.length === 0) return { success: true, count: 0, message: 'Nenhum obreiro novo para migrar.' };

    const { data, error } = await supabase.from('obreiros').insert(newRecords).select();
    if (error) throw error;
    
    return { success: true, count: data.length, message: `${data.length} obreiros migrados.` };
  } catch (err) {
    console.error('Erro na migração de obreiros:', err);
    return { success: false, error: err.message };
  }
};

export const migrateSessionsToSupabase = async () => {
  try {
    const localSessoes = getLocalData('sessoes');
    const { data: existing, error: fetchErr } = await supabase.from('sessoes').select('data, hora, local');
    if (fetchErr) throw fetchErr;

    const newRecords = localSessoes.filter(local => 
      !existing.some(db => db.data === local.data && db.hora === local.hora && db.local === local.local)
    ).map(s => ({
      old_id: s.id,
      data: s.data,
      hora: s.hora || null,
      local: s.local || null,
      tipo: s.tipo || 'Reunião Ordinária',
      descricao: s.descricao || '',
      observacoes: s.observacoes || null
    }));

    if (newRecords.length === 0) return { success: true, count: 0, message: 'Nenhuma sessão nova para migrar.' };

    const { data, error } = await supabase.from('sessoes').insert(newRecords).select();
    if (error) throw error;

    return { success: true, count: data.length, message: `${data.length} sessões migradas.` };
  } catch (err) {
    console.error('Erro na migração de sessões:', err);
    return { success: false, error: err.message };
  }
};

export const migratePresencasToSupabase = async () => {
  try {
    const localPresencas = getLocalData('presencas');
    if (localPresencas.length === 0) return { success: true, count: 0, message: 'Sem presenças locais.' };

    // Need mapping to new UUIDs
    const { data: dbSessoes } = await supabase.from('sessoes').select('id, old_id');
    const { data: dbObreiros } = await supabase.from('obreiros').select('id, old_id');
    const { data: existing } = await supabase.from('presencas').select('sessao_id, obreiro_id');

    const mappedRecords = [];
    
    for (const p of localPresencas) {
      const sessaoUuid = dbSessoes?.find(s => s.old_id === p.sessao_id)?.id;
      const obreiroUuid = dbObreiros?.find(o => o.old_id === p.obreiro_id)?.id;

      if (sessaoUuid && obreiroUuid) {
        const isDuplicate = existing?.some(db => db.sessao_id === sessaoUuid && db.obreiro_id === obreiroUuid);
        if (!isDuplicate) {
          mappedRecords.push({
            sessao_id: sessaoUuid,
            obreiro_id: obreiroUuid,
            presente: p.status === 'Presente',
            status: p.status
          });
        }
      }
    }

    if (mappedRecords.length === 0) return { success: true, count: 0, message: 'Nenhuma presença nova para migrar.' };

    const { data, error } = await supabase.from('presencas').insert(mappedRecords).select();
    if (error) throw error;

    return { success: true, count: data.length, message: `${data.length} presenças migradas.` };
  } catch (err) {
    console.error('Erro na migração de presenças:', err);
    return { success: false, error: err.message };
  }
};

export const migrateAgapesToSupabase = async () => {
  try {
    const localAgapes = getLocalData('agapes');
    const { data: existing, error: fetchErr } = await supabase.from('agapes').select('data, descricao');
    if (fetchErr) throw fetchErr;

    const newRecords = localAgapes.filter(local => 
      !existing.some(db => db.data === local.data && db.descricao === local.descricao)
    ).map(a => ({
      old_id: a.id,
      data: a.data,
      descricao: a.descricao || '',
      local: a.local || null,
      valor_total: parseFloat(a.valor_total) || null,
      observacoes: a.observacoes || null
    }));

    if (newRecords.length === 0) return { success: true, count: 0, message: 'Nenhum ágape novo para migrar.' };

    const { data, error } = await supabase.from('agapes').insert(newRecords).select();
    if (error) throw error;

    return { success: true, count: data.length, message: `${data.length} ágapes migrados.` };
  } catch (err) {
    console.error('Erro na migração de ágapes:', err);
    return { success: false, error: err.message };
  }
};

export const migrateDocumentosToSupabase = async () => {
  try {
    const localDocs = getLocalData('documentos');
    const { data: existing, error: fetchErr } = await supabase.from('documentos').select('nome');
    if (fetchErr) throw fetchErr;

    const newRecords = localDocs.filter(local => 
      !existing.some(db => db.nome === local.nome)
    ).map(d => ({
      nome: d.nome || 'Documento',
      tipo: d.tipo || 'Outros',
      descricao: d.descricao || '',
      arquivo_url: d.arquivo_url || '',
      arquivo_nome: d.arquivo_nome || ''
    }));

    if (newRecords.length === 0) return { success: true, count: 0, message: 'Nenhum documento novo para migrar.' };

    const { data, error } = await supabase.from('documentos').insert(newRecords).select();
    if (error) throw error;

    return { success: true, count: data.length, message: `${data.length} documentos migrados.` };
  } catch (err) {
    console.error('Erro na migração de documentos:', err);
    return { success: false, error: err.message };
  }
};

export const migrateAniversariosToSupabase = async () => {
  try {
    const localAnivs = getLocalData('aniversarios');
    const { data: dbObreiros } = await supabase.from('obreiros').select('id, old_id');
    const { data: existing } = await supabase.from('aniversarios').select('obreiro_id, tipo');

    const mappedRecords = [];
    
    for (const a of localAnivs) {
      const obreiroUuid = dbObreiros?.find(o => o.old_id === a.obreiro_id)?.id;
      if (obreiroUuid) {
        const isDuplicate = existing?.some(db => db.obreiro_id === obreiroUuid && db.tipo === a.tipo);
        if (!isDuplicate) {
          mappedRecords.push({
            obreiro_id: obreiroUuid,
            tipo: a.tipo || 'Outro',
            data: a.data || null,
            descricao: a.descricao || ''
          });
        }
      }
    }

    if (mappedRecords.length === 0) return { success: true, count: 0, message: 'Nenhum aniversário novo para migrar.' };

    const { data, error } = await supabase.from('aniversarios').insert(mappedRecords).select();
    if (error) throw error;

    return { success: true, count: data.length, message: `${data.length} aniversários migrados.` };
  } catch (err) {
    console.error('Erro na migração de aniversários:', err);
    return { success: false, error: err.message };
  }
};

export const runAllMigrations = async () => {
  const results = {
    obreiros: await migrateObreirosToSupabase(),
    sessoes: await migrateSessionsToSupabase(),
    presencas: await migratePresencasToSupabase(),
    agapes: await migrateAgapesToSupabase(),
    documentos: await migrateDocumentosToSupabase(),
    aniversarios: await migrateAniversariosToSupabase()
  };
  return results;
};