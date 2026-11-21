import { hashPassword } from './passwordUtils';

export const SESSION_TYPES = [
  "Reunião Ordinária", 
  "Reunião Extraordinária", 
  "Sessão Magna", 
  "Feriado", 
  "Recesso"
];

export const SESSION_TYPE_COLORS = {
  "Reunião Ordinária": "bg-blue-500",
  "Reunião Extraordinária": "bg-amber-500",
  "Sessão Magna": "bg-emerald-500",
  "Feriado": "bg-red-500",
  "Recesso": "bg-gray-500"
};

export const SESSION_TYPE_COLORS_HEX = {
  "Reunião Ordinária": "#3B82F6",
  "Reunião Extraordinária": "#F59E0B",
  "Sessão Magna": "#10B981",
  "Feriado": "#EF4444",
  "Recesso": "#6B7280"
};

export const SESSION_TYPE_ICONS = {
  "Reunião Ordinária": "Users",
  "Reunião Extraordinária": "Star",
  "Sessão Magna": "Crown",
  "Feriado": "AlertCircle",
  "Recesso": "Pause"
};

export const isValidSessionType = (type) => SESSION_TYPES.includes(type);

export const migrateSessionTypes = () => {
  const dataStr = localStorage.getItem('app_data');
  if (!dataStr) return;
  
  const data = JSON.parse(dataStr);
  let changed = false;

  if (data.sessoes) {
    data.sessoes = data.sessoes.map(s => {
      if (s.tipo === "Sessão Especial") {
        changed = true;
        return { ...s, tipo: "Sessão Magna" };
      }
      return s;
    });
  }

  if (data.eventos_publicos) {
    data.eventos_publicos = data.eventos_publicos.map(e => {
      if (e.tipo === "Sessão Especial") {
        changed = true;
        return { ...e, tipo: "Sessão Magna" };
      }
      return e;
    });
  }

  if (changed) {
    localStorage.setItem('app_data', JSON.stringify(data));
  }
};

export const migrateObreirosStructure = () => {
  const dataStr = localStorage.getItem('app_data');
  if (!dataStr) return;
  
  const data = JSON.parse(dataStr);
  let changed = false;

  if (data.obreiros) {
    data.obreiros = data.obreiros.map(o => {
      let updated = { ...o };
      
      // Convert nivel_acesso to cargo
      if (updated.nivel_acesso && !updated.cargo) {
        const lower = updated.nivel_acesso.toLowerCase();
        if (lower === 'admin') updated.cargo = 'admin';
        else if (lower === 'diretoria') updated.cargo = 'diretoria';
        else if (lower === 'secretário') updated.cargo = 'secretario';
        else if (lower === 'chanceler') updated.cargo = 'chanceler';
        else if (lower === 'tesoureiro') updated.cargo = 'membro';
        else updated.cargo = 'membro';
        changed = true;
      }
      
      if (!updated.cargo) {
        updated.cargo = 'membro';
        changed = true;
      } else {
        // Normalize existing cargos to match the CARGOS array
        const normalized = updated.cargo.toLowerCase().replace(' ', '_').replace('/', '_').normalize('NFD').replace(/[\u0300-\u036f]/g, '');
        if (['diretoria', 'admin', 'secretario', 'mestre_banquete', 'chanceler', 'membro'].includes(normalized)) {
          if (updated.cargo !== normalized) {
             updated.cargo = normalized;
             changed = true;
          }
        } else {
          updated.cargo = 'membro';
          changed = true;
        }
      }

      // Remove rv and rg
      if ('rv' in updated) { delete updated.rv; changed = true; }
      if ('rg' in updated) { delete updated.rg; changed = true; }

      // Ensure new date fields exist
      if (!('data_iniciacao' in updated)) { updated.data_iniciacao = ''; changed = true; }
      if (!('data_casamento' in updated)) { updated.data_casamento = ''; changed = true; }
      if (!('data_cunhada' in updated)) { updated.data_cunhada = ''; changed = true; }
      if (!('data_sobrinhos' in updated)) { updated.data_sobrinhos = ''; changed = true; }
      if (!('foto_url' in updated)) { updated.foto_url = ''; changed = true; }

      return updated;
    });
  }

  if (changed) {
    localStorage.setItem('app_data', JSON.stringify(data));
  }
};

export const migrateAdminRoles = () => {
  const dataStr = localStorage.getItem('app_data');
  if (!dataStr) return;
  
  const data = JSON.parse(dataStr);
  let changed = false;

  if (data.obreiros) {
    data.obreiros = data.obreiros.map(o => {
      if (o.id === '000001' || o.cim === '000001' || o.id === '521227' || o.cim === '521227') {
        if (o.cargo !== 'admin') {
          o.cargo = 'admin';
          changed = true;
        }
      }
      return o;
    });
  }

  if (changed) {
    localStorage.setItem('app_data', JSON.stringify(data));
  }
};

export const runBulkTasks = () => {
  // Use a unique flag to ensure this runs exactly once
  if (localStorage.getItem('bulk_tasks_run_2026_03_10_v1')) return;
  localStorage.setItem('bulk_tasks_run_2026_03_10_v1', 'true');

  const currentObreiros = getStorageData('obreiros');
  
  // Task 2: Insert 42 members
  const newMembers = [
    { nome: "Adilson Faria Rodrigues", cim: "501243", grau_masonico: "Mestre", cargo: "1º Vigilante" },
    { nome: "Antonio Carlos de Oliveira", cim: "244303", grau_masonico: "Mestre", cargo: "" },
    { nome: "Arthur Coelho Bine", cim: "521228", grau_masonico: "Aprendiz", cargo: "" },
    { nome: "Carlos Alberto Frigo", cim: "172017", grau_masonico: "Mestre", cargo: "" },
    { nome: "Carlos Alberto González", cim: "188784", grau_masonico: "Mestre Instalado", cargo: "" },
    { nome: "Carlos Ferreira da Costa Neto", cim: "518912", grau_masonico: "Mestre", cargo: "Orador" },
    { nome: "Claudiomiro Herculano", cim: "242320", grau_masonico: "Mestre", cargo: "" },
    { nome: "Danilo Antonio Navarro Ferreira", cim: "516485", grau_masonico: "Mestre", cargo: "Tesoureiro" },
    { nome: "David Mereu Moreno", cim: "294270", grau_masonico: "Mestre Instalado", cargo: "" },
    { nome: "Dijalma Ferreira de Lima", cim: "202951", grau_masonico: "Mestre Instalado", cargo: "" },
    { nome: "Edson Coelho da Silva", cim: "285555", grau_masonico: "Mestre", cargo: "" },
    { nome: "Eduardo de Souza Cunha", cim: "521227", grau_masonico: "Aprendiz", cargo: "" },
    { nome: "Eurípedes Silvestre da Silva", cim: "278828", grau_masonico: "Mestre", cargo: "" },
    { nome: "Fabio Dias Guimarães", cim: "257790", grau_masonico: "Mestre Instalado", cargo: "" },
    { nome: "Fernando José Boscolo Bertho", cim: "272093", grau_masonico: "Mestre Instalado", cargo: "" },
    { nome: "Herbert Braz Medeiros Andreghetto", cim: "260641", grau_masonico: "Mestre Instalado", cargo: "" },
    { nome: "Ivan Celso Cassiano", cim: "208232", grau_masonico: "Mestre Instalado", cargo: "" },
    { nome: "Izonel Aparecido Tozini", cim: "233491", grau_masonico: "Mestre", cargo: "" },
    { nome: "João Mauricio Martins Ferreira", cim: "516486", grau_masonico: "Mestre", cargo: "" },
    { nome: "José Garcia Junior", cim: "233492", grau_masonico: "Mestre Instalado", cargo: "" },
    { nome: "José Renato do Prado", cim: "194353", grau_masonico: "Mestre", cargo: "" },
    { nome: "Julio Cesar de Araujo Zocal", cim: "518913", grau_masonico: "Mestre", cargo: "Chanceler" },
    { nome: "Kelsen dos Reis Moreno", cim: "188786", grau_masonico: "Mestre", cargo: "" },
    { nome: "Luiz Antonio Manzini", cim: "184682", grau_masonico: "Mestre Instalado", cargo: "" },
    { nome: "Marcio José Jardim", cim: "182455", grau_masonico: "Mestre", cargo: "" },
    { nome: "Marcio Roberto Miguel Pavan", cim: "520263", grau_masonico: "Companheiro", cargo: "" },
    { nome: "Marcos Roberto Fernandes", cim: "220195", grau_masonico: "Mestre Instalado", cargo: "" },
    { nome: "Mateus Benedito Montemor", cim: "520264", grau_masonico: "Companheiro", cargo: "" },
    { nome: "Pedro Bertogna Capuano", cim: "305893", grau_masonico: "Mestre", cargo: "" },
    { nome: "Pedro Henrique Roque Tozini", cim: "228893", grau_masonico: "Mestre", cargo: "" },
    { nome: "Rangel Rodrigues de Freitas", cim: "286712", grau_masonico: "Mestre", cargo: "" },
    { nome: "Reginaldo Menossi", cim: "192648", grau_masonico: "Mestre", cargo: "" },
    { nome: "Roberto Carlos Garçon", cim: "519257", grau_masonico: "Mestre", cargo: "" },
    { nome: "Rodrigo Catalano Machado", cim: "294271", grau_masonico: "Mestre", cargo: "2º Vigilante" },
    { nome: "Rodrigo Ursulino de Mello", cim: "517834", grau_masonico: "Mestre", cargo: "Secretário" },
    { nome: "Rodrigo Vieira Lemes", cim: "311212", grau_masonico: "Mestre", cargo: "" },
    { nome: "Rubens Lobato Pinheiro Neto", cim: "306547", grau_masonico: "Mestre", cargo: "" },
    { nome: "Samuel Dalbon de Souza", cim: "517835", grau_masonico: "Mestre", cargo: "" },
    { nome: "Silvio Estevam", cim: "516487", grau_masonico: "Mestre", cargo: "" },
    { nome: "Thiago da Silva Asnar", cim: "311213", grau_masonico: "Mestre Instalado", cargo: "Venerável" },
    { nome: "Valter Della Torre", cim: "219203", grau_masonico: "Mestre", cargo: "" },
    { nome: "Wagner Vedovato", cim: "242322", grau_masonico: "Mestre", cargo: "" }
  ];

  newMembers.forEach(nm => {
    const exists = currentObreiros.find(o => o.cim === nm.cim);
    if (!exists) {
      addItem('obreiros', {
        nome: nm.nome,
        cim: nm.cim,
        grau_masonico: nm.grau_masonico,
        grau: nm.grau_masonico,
        cargo: nm.cargo,
        nivel_acesso: 'membro',
        status: 'Ativo'
      });
    }
  });

  // Task 1: Update specific users
  const updatedObreiros = getStorageData('obreiros');
  const pwdHash = hashPassword('123456');
  
  const u521228 = updatedObreiros.find(o => o.cim === '521228' || o.id === '521228');
  if (u521228) updateItem('obreiros', u521228.id, { cargo: 'admin', senha: pwdHash });
  
  const u521227 = updatedObreiros.find(o => o.cim === '521227' || o.id === '521227');
  if (u521227) updateItem('obreiros', u521227.id, { cargo: 'membro' });
  
  const u000001 = updatedObreiros.find(o => o.cim === '000001' || o.id === '000001');
  if (u000001) updateItem('obreiros', u000001.id, { cargo: 'admin', senha: pwdHash });

  // Task 3: Insert 8 sessions
  const newSessions = [
    { data: "2026-03-12", hora: "20:00", tipo: "Reunião Ordinária", descricao: "SESSÃO DO RITO ESCOCÊS RETIFICADO", local: "Cavaleiros do Templo" },
    { data: "2026-03-19", hora: null, tipo: "Feriado", descricao: "Dia de São José", local: "Cavaleiros do Templo" },
    { data: "2026-03-26", hora: "20:00", tipo: "Reunião Ordinária", descricao: "SESSÃO DE APRENDIZ", local: "Cavaleiros do Templo" },
    { data: "2026-04-02", hora: null, tipo: "Feriado", descricao: "Quinta Feira Santa", local: "Cavaleiros do Templo" },
    { data: "2026-04-09", hora: "20:00", tipo: "Reunião Ordinária", descricao: "SESSÃO DE APRENDIZ", local: "Cavaleiros do Templo" },
    { data: "2026-04-16", hora: "20:00", tipo: "Reunião Ordinária", descricao: "SESSÃO DE APRENDIZ", local: "Cavaleiros do Templo" },
    { data: "2026-04-23", hora: "20:00", tipo: "Reunião Ordinária", descricao: "SABATINA COMPANHEIRO", local: "Cavaleiros do Templo" },
    { data: "2026-04-30", hora: "20:00", tipo: "Sessão Magna", descricao: "EXALTAÇÃO MESTRE", local: "Cavaleiros do Templo" }
  ];

  const currentSessoes = getStorageData('sessoes');
  newSessions.forEach(ns => {
    const exists = currentSessoes.find(s => s.data === ns.data && s.descricao === ns.descricao);
    if (!exists) {
      addItem('sessoes', {
        data: ns.data,
        hora: ns.hora,
        tipo: ns.tipo,
        descricao: ns.descricao,
        local: ns.local
      });
    }
  });
};

export const initStorage = () => {
  if (!localStorage.getItem('app_data')) {
    const adminPassword = hashPassword('123456');
    const SEED_DATA = {
      obreiros: [
        {
          id: 'admin_1',
          nome: 'Administrador',
          cim: '521228',
          cpf: '000.000.000-00',
          data_nascimento: '',
          data_casamento: '',
          data_iniciacao: '',
          data_cunhada: '',
          data_sobrinhos: '',
          nome_conjuge: '',
          data_nascimento_conjuge: '',
          telefone: '',
          celular: '',
          email: 'admin@admin.com',
          cep: '',
          endereco: '',
          complemento: '',
          cidade: '',
          estado: '',
          bairro: '',
          profissao: '',
          empresa: '',
          grau: 'Mestre Instalado',
          grau_masonico: 'Mestre Instalado',
          cargo: 'admin',
          senha: adminPassword,
          status: 'Ativo',
          foto_url: '',
          criado_em: new Date().toISOString(),
          atualizado_em: new Date().toISOString()
        }
      ],
      sessoes: [],
      presencas: [],
      confirmacoes_presenca: [],
      agapes: [],
      usuarios: [], 
      membros: [], 
      esposas: [], 
      filhos: [],
      email_lembretes: [],
      email_fila: [],
      email_queue: [],
      eventos_publicos: [],
      aniversarios: [],
      duplas_agape: [],
      agape_dupla_responsavel: [],
      documentos: []
    };
    localStorage.setItem('app_data', JSON.stringify(SEED_DATA));
  } else {
    let data = JSON.parse(localStorage.getItem('app_data'));
    let hasChanges = false;
    
    const coreTables = [
      'obreiros', 'sessoes', 'presencas', 'confirmacoes_presenca', 
      'agapes', 'usuarios', 'email_lembretes', 'email_fila', 
      'filhos', 'email_queue', 'eventos_publicos', 'aniversarios',
      'duplas_agape', 'agape_dupla_responsavel', 'documentos'
    ];
    
    coreTables.forEach(table => {
      if (!data[table]) {
        data[table] = [];
        hasChanges = true;
      }
    });

    if (hasChanges) {
      localStorage.setItem('app_data', JSON.stringify(data));
    }
  }
  
  // Apply data migrations
  migrateSessionTypes();
  migrateObreirosStructure();
  migrateAdminRoles();
  
  // Run bulk inserts and updates for specific tasks
  runBulkTasks();
};

export const getStorageData = (table) => {
  initStorage();
  const data = JSON.parse(localStorage.getItem('app_data'));
  return data[table] || [];
};

export const setStorageData = (table, items) => {
  initStorage();
  const data = JSON.parse(localStorage.getItem('app_data'));
  data[table] = items;
  localStorage.setItem('app_data', JSON.stringify(data));
};

export const addItem = (table, item) => {
  const items = getStorageData(table);
  const newItem = { ...item, id: Date.now().toString() + Math.random().toString(36).substring(2, 5), criado_em: new Date().toISOString() };
  setStorageData(table, [...items, newItem]);
  return newItem;
};

export const updateItem = (table, id, updates) => {
  const items = getStorageData(table);
  const index = items.findIndex(i => i.id === id);
  if (index > -1) {
    items[index] = { ...items[index], ...updates, atualizado_em: new Date().toISOString() };
    setStorageData(table, items);
    return items[index];
  }
  return null;
};

export const deleteItem = (table, id) => {
  const items = getStorageData(table);
  setStorageData(table, items.filter(i => i.id !== id));
};

// DUPLAS ÁGAPE HELPERS
export const getDuplaById = (duplaId) => {
  return getStorageData('duplas_agape').find(d => d.id === duplaId) || null;
};

export const getLastSessionForDupla = (duplaId) => {
  const sessoes = getStorageData('sessoes').filter(s => s.dupla_id === duplaId);
  if (!sessoes.length) return null;
  sessoes.sort((a, b) => new Date(b.data) - new Date(a.data));
  return sessoes[0].data;
};

export const getNextDuplaInRotation = () => {
  const duplas = getStorageData('duplas_agape')
    .filter(d => d.status === 'Ativo')
    .sort((a, b) => a.ordem - b.ordem);
    
  if (!duplas.length) return null;
  
  const sessoes = getStorageData('sessoes')
    .filter(s => s.dupla_id)
    .sort((a, b) => new Date(b.data) - new Date(a.data));
    
  if (!sessoes.length) return duplas[0];
  
  const lastDuplaId = sessoes[0].dupla_id;
  const lastIdx = duplas.findIndex(d => d.id === lastDuplaId);
  
  if (lastIdx === -1 || lastIdx === duplas.length - 1) return duplas[0];
  return duplas[lastIdx + 1];
};


// CONFIRMAÇÕES DE PRESENÇA
export const getConfirmacaoDeadline = (sessionDate) => {
  return new Date(`${sessionDate}T15:00:00`);
};

export const isConfirmacaoAberta = (sessionDate) => {
  return new Date() < getConfirmacaoDeadline(sessionDate);
};

export const generateConfirmacaoToken = (sessionId, obreiroId) => {
  const timestamp = Date.now();
  return btoa(`${sessionId}-${obreiroId}-${timestamp}`);
};

export const validateConfirmacaoToken = (token, sessionId, obreiroId) => {
  try {
    const decoded = atob(token);
    const [tSessionId, tObreiroId, timestamp] = decoded.split('-');
    
    const isMatching = tSessionId === String(sessionId) && tObreiroId === String(obreiroId);
    const isExpired = Date.now() - parseInt(timestamp, 10) > 24 * 60 * 60 * 1000;
    
    return isMatching && !isExpired;
  } catch (e) {
    return false;
  }
};

export const addConfirmacao = (data) => addItem('confirmacoes_presenca', data);
export const updateConfirmacao = (id, updates) => updateItem('confirmacoes_presenca', id, updates);
export const getConfirmacoesBySession = (sessionId) => getStorageData('confirmacoes_presenca').filter(c => c.session_id === sessionId);
export const getConfirmacoesByObreiro = (obreiroId) => getStorageData('confirmacoes_presenca').filter(c => c.obreiro_id === obreiroId);

export const updateConfirmacaoStatus = (sessionId, obreiroId, status, observacoes = '') => {
  const confirmacoes = getStorageData('confirmacoes_presenca');
  const existing = confirmacoes.find(c => c.session_id === sessionId && c.obreiro_id === obreiroId);
  
  if (existing) {
    return updateConfirmacao(existing.id, { status, observacoes, confirmado_em: new Date().toISOString() });
  } else {
    return addConfirmacao({ session_id: sessionId, obreiro_id: obreiroId, status, observacoes, confirmado_em: new Date().toISOString(), validado_por: null, validado_em: null });
  }
};

export const createConfirmacoesForSession = (sessionId, sessionDate) => {
  const obreiros = getStorageData('obreiros').filter(o => o.status === 'Ativo');
  const confirmacoes = getStorageData('confirmacoes_presenca');
  
  const newConfirmacoes = obreiros.map(o => ({
    id: Date.now().toString() + Math.random().toString(36).substring(2, 5),
    session_id: sessionId,
    obreiro_id: o.id,
    status: 'Pendente',
    confirmado_em: null,
    validado_por: null,
    validado_em: null,
    observacoes: '',
    criado_em: new Date().toISOString(),
    atualizado_em: new Date().toISOString()
  }));

  setStorageData('confirmacoes_presenca', [...confirmacoes, ...newConfirmacoes]);
};

// EVENTOS PÚBLICOS
export const createEventoPublico = (sessionData) => {
  return addItem('eventos_publicos', {
    session_id: sessionData.id,
    data_sessao: sessionData.data,
    hora_sessao: sessionData.hora || '20:00',
    tipo: sessionData.tipo || 'Reunião Ordinária',
    descricao: sessionData.descricao,
    local: sessionData.local,
    observacoes: sessionData.observacoes_publicas || '',
    status: 'Ativa'
  });
};

export const updateEventoPublico = (sessionId, sessionData) => {
  const eventos = getStorageData('eventos_publicos');
  const existing = eventos.find(e => e.session_id === sessionId);
  if (existing) {
    return updateItem('eventos_publicos', existing.id, {
      data_sessao: sessionData.data,
      hora_sessao: sessionData.hora || '20:00',
      tipo: sessionData.tipo || 'Reunião Ordinária',
      descricao: sessionData.descricao,
      local: sessionData.local,
      observacoes: sessionData.observacoes_publicas || '',
      status: sessionData.status || 'Ativa'
    });
  } else {
    return createEventoPublico({...sessionData, id: sessionId});
  }
};

export const deleteEventoPublico = (sessionId) => {
  const eventos = getStorageData('eventos_publicos');
  const existing = eventos.find(e => e.session_id === sessionId);
  if (existing) deleteItem('eventos_publicos', existing.id);
};

export const getEventosPublicos = (filters = {}) => {
  let eventos = getStorageData('eventos_publicos');
  if (filters.tipo && filters.tipo !== 'Todos') eventos = eventos.filter(e => e.tipo === filters.tipo);
  if (filters.local && filters.local !== 'Todos') eventos = eventos.filter(e => e.local.includes(filters.local));
  if (filters.status && filters.status !== 'Todas') eventos = eventos.filter(e => e.status === filters.status);
  
  if (filters.periodo) {
    const now = new Date();
    let maxDate = new Date();
    if (filters.periodo === '7 dias') maxDate.setDate(now.getDate() + 7);
    else if (filters.periodo === '30 dias') maxDate.setDate(now.getDate() + 30);
    else if (filters.periodo === '90 dias') maxDate.setDate(now.getDate() + 90);
    else maxDate = null;
    if (maxDate) {
      eventos = eventos.filter(e => {
        const eDate = new Date(e.data_sessao);
        return eDate >= now && eDate <= maxDate;
      });
    }
  }
  return eventos.sort((a, b) => new Date(a.data_sessao) - new Date(b.data_sessao));
};

export const syncSessionToPublic = (sessionId) => {
  const session = getStorageData('sessoes').find(s => s.id === sessionId);
  if (session) updateEventoPublico(sessionId, session);
};

// Session-Agape Synchronization
export const createSessionWithAgape = (sessionData, agapeData) => {
  const sId = Date.now().toString() + Math.random().toString(36).substring(2, 5);
  const aId = Date.now().toString() + Math.random().toString(36).substring(2, 5) + 'a';
  
  const newSession = { ...sessionData, id: sId, agape_id: aId, criado_em: new Date().toISOString() };
  const newAgape = { ...agapeData, id: aId, session_id: sId, criado_em: new Date().toISOString() };
  
  setStorageData('sessoes', [...getStorageData('sessoes'), newSession]);
  setStorageData('agapes', [...getStorageData('agapes'), newAgape]);
  
  createConfirmacoesForSession(sId, newSession.data);
  return { session: newSession, agape: newAgape };
};

export const updateSessionWithAgape = (sessionId, sessionData, agapeData) => {
  const sessoes = getStorageData('sessoes');
  const sessionIndex = sessoes.findIndex(s => s.id === sessionId);
  if (sessionIndex === -1) return null;
  
  const existingSession = sessoes[sessionIndex];
  const agapeId = existingSession.agape_id;
  
  const updatedSession = { ...existingSession, ...sessionData, atualizado_em: new Date().toISOString() };
  sessoes[sessionIndex] = updatedSession;
  setStorageData('sessoes', sessoes);
  
  if (agapeId) {
    const agapes = getStorageData('agapes');
    const agapeIndex = agapes.findIndex(a => a.id === agapeId);
    if (agapeIndex > -1) {
      agapes[agapeIndex] = { ...agapes[agapeIndex], ...agapeData, atualizado_em: new Date().toISOString() };
      setStorageData('agapes', agapes);
    } else {
      setStorageData('agapes', [...agapes, { ...agapeData, id: agapeId, session_id: sessionId, criado_em: new Date().toISOString() }]);
    }
  }
  return updatedSession;
};

export const deleteSessionWithAgape = (sessionId) => {
  const session = getStorageData('sessoes').find(s => s.id === sessionId);
  if (session) {
    setStorageData('sessoes', getStorageData('sessoes').filter(s => s.id !== sessionId));
    if (session.agape_id) setStorageData('agapes', getStorageData('agapes').filter(a => a.id !== session.agape_id));
    setStorageData('presencas', getStorageData('presencas').filter(p => p.sessao_id !== sessionId));
    setStorageData('confirmacoes_presenca', getStorageData('confirmacoes_presenca').filter(c => c.session_id !== sessionId));
    deleteEmailReminders(sessionId);
    deleteEventoPublico(sessionId);
  }
};

// Email Reminder Helpers
export const createEmailReminders = (sessionId, sessionData) => {
  const baseDate = new Date(sessionData.data + 'T20:00:00');
  const reminders = [
    { type: '5_dias', ms: 5 * 24 * 60 * 60 * 1000 },
    { type: '1_dia', ms: 24 * 60 * 60 * 1000 },
    { type: '6_horas', ms: 6 * 60 * 60 * 1000 }
  ];
  const now = new Date().getTime();
  
  const newReminders = reminders.map(r => ({
    id: 'rem_' + Date.now().toString() + Math.random().toString(36).substring(2, 5),
    session_id: sessionId,
    tipo_lembrete: r.type,
    data_envio_agendada: new Date(baseDate.getTime() - r.ms).toISOString(),
    data_envio_real: null,
    status: (baseDate.getTime() - r.ms) <= now ? 'enviado' : 'pendente',
    criado_em: new Date().toISOString(),
    atualizado_em: new Date().toISOString()
  }));
  setStorageData('email_lembretes', [...getStorageData('email_lembretes'), ...newReminders]);
};

export const updateEmailReminders = (sessionId, sessionData) => {
  const baseDate = new Date(sessionData.data + 'T20:00:00');
  const offsets = { '5_dias': 5 * 24 * 60 * 60 * 1000, '1_dia': 24 * 60 * 60 * 1000, '6_horas': 6 * 60 * 60 * 1000 };
  const updated = getStorageData('email_lembretes').map(rem => {
    if (rem.session_id === sessionId && rem.status === 'pendente') {
      return { ...rem, data_envio_agendada: new Date(baseDate.getTime() - offsets[rem.tipo_lembrete]).toISOString(), atualizado_em: new Date().toISOString() };
    }
    return rem;
  });
  setStorageData('email_lembretes', updated);
};

export const deleteEmailReminders = (sessionId) => {
  setStorageData('email_lembretes', getStorageData('email_lembretes').filter(r => r.session_id !== sessionId));
};

// Email Queue Management
export const addToEmailQueue = (emailData) => {
  if (!emailData.destinatario || !emailData.assunto) throw new Error('Destinatário e assunto são obrigatórios.');
  const newEmail = {
    id: 'eq_' + Date.now().toString() + Math.random().toString(36).substring(2, 5),
    destinatario: emailData.destinatario,
    destinatario_nome: emailData.destinatario_nome || '',
    assunto: emailData.assunto,
    corpo: emailData.corpo || '',
    tipo: emailData.tipo || 'geral',
    status: 'pendente',
    criado_em: new Date().toISOString(),
    atualizado_em: new Date().toISOString(),
    tentativas: 0,
    proximo_envio: null,
    sessionId: emailData.sessionId || null,
    obreiroId: emailData.obreiroId || null,
    ...emailData
  };
  setStorageData('email_queue', [...getStorageData('email_queue'), newEmail]);
  return newEmail;
};

export const updateEmailQueueStatus = (emailId, novoStatus, metadata = {}) => {
  if (!emailId) throw new Error('ID do e-mail é obrigatório.');
  const queue = getStorageData('email_queue');
  const index = queue.findIndex(q => q.id === emailId);
  if (index === -1) throw new Error('E-mail não encontrado na fila.');
  queue[index] = { ...queue[index], status: novoStatus, atualizado_em: new Date().toISOString(), ...metadata };
  setStorageData('email_queue', queue);
  return queue[index];
};