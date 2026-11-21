export const calculateObreiroStats = (obreiroId, sessions, presencas) => {
  const obreiroPresences = presencas.filter(p => p.obreiro_id === obreiroId);
  const totalSessions = sessions.length;
  
  let presentes = 0;
  let ausentes = 0;
  let justificados = 0;
  let ultimaPresenca = null;

  sessions.forEach(session => {
    const p = obreiroPresences.find(pr => pr.sessao_id === session.id);
    if (p) {
      if (p.status === 'Presente') {
        presentes++;
        if (!ultimaPresenca || new Date(session.data) > new Date(ultimaPresenca)) {
          ultimaPresenca = session.data;
        }
      } else if (p.status === 'Justificado') {
        justificados++;
      } else {
        ausentes++;
      }
    } else {
      ausentes++; // Default if not registered and session past
    }
  });

  const frequencia = totalSessions > 0 ? ((presentes + justificados) / totalSessions) * 100 : 0;

  return {
    totalSessions,
    presentes,
    ausentes,
    justificados,
    frequencia: frequencia.toFixed(2),
    ultimaPresenca
  };
};

export const calculateSessionStats = (sessionId, obreiros, presencas) => {
  const sessionPresences = presencas.filter(p => p.sessao_id === sessionId);
  const totalAtivos = obreiros.filter(o => o.status === 'Ativo').length;
  
  let presentes = 0;
  let ausentes = 0;
  let justificados = 0;

  sessionPresences.forEach(p => {
    if (p.status === 'Presente') presentes++;
    else if (p.status === 'Justificado') justificados++;
    else ausentes++;
  });

  // If presences not fully registered, assume remaining active obreiros are absent
  const totalRegistered = presentes + ausentes + justificados;
  if (totalRegistered < totalAtivos) {
    ausentes += (totalAtivos - totalRegistered);
  }

  const taxa = totalAtivos > 0 ? ((presentes + justificados) / totalAtivos) * 100 : 0;

  return {
    totalAtivos,
    presentes,
    ausentes,
    justificados,
    taxa: taxa.toFixed(2)
  };
};

export const filterByDateRange = (data, startDate, endDate, dateField = 'data') => {
  return data.filter(item => {
    if (!item[dateField]) return false;
    const itemDate = new Date(item[dateField]);
    if (startDate && itemDate < new Date(startDate)) return false;
    if (endDate && itemDate > new Date(endDate)) return false;
    return true;
  });
};