export const parseDateLocal = (dateString) => {
  if (!dateString) return null;
  // Extrair partes exatamente como foram salvas (AAAA-MM-DD) sem converter para fuso horário
  const parts = dateString.split('T')[0].split('-');
  if (parts.length !== 3) return null;
  // new Date(ano, mesIndex, dia) cria a data na meia-noite do fuso local, garantindo que o dia não seja subtraído
  return new Date(parseInt(parts[0], 10), parseInt(parts[1], 10) - 1, parseInt(parts[2], 10));
};

export const calculateAge = (birthDateString) => {
  const birthDate = parseDateLocal(birthDateString);
  if (!birthDate) return null;
  
  const today = new Date();
  if (isNaN(birthDate.getTime())) return null;
  if (birthDate > today) return null; 
  if (birthDate.getFullYear() < 1900) return null; 

  let age = today.getFullYear() - birthDate.getFullYear();
  const m = today.getMonth() - birthDate.getMonth();
  
  // Comparação exata de mês e dia
  if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
    age--;
  }
  
  return age;
};

export const getNextBirthdayInfo = (birthDateString) => {
  const birthDate = parseDateLocal(birthDateString);
  if (!birthDate) return null;
  
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  
  if (isNaN(birthDate.getTime())) return null;

  const currentYear = today.getFullYear();
  // Usa dia e mês exatos
  let nextBirthday = new Date(currentYear, birthDate.getMonth(), birthDate.getDate());
  
  // Se já passou o aniversário este ano (comparando datas estritas para evitar bugs de horas)
  if (nextBirthday.getTime() < today.getTime()) {
    nextBirthday.setFullYear(currentYear + 1);
  }
  
  const ageToBeReached = nextBirthday.getFullYear() - birthDate.getFullYear();
  const daysUntil = Math.ceil((nextBirthday - today) / (1000 * 60 * 60 * 24));
  
  return { nextBirthday, ageToBeReached, daysUntil };
};

export const formatDateDDMMYYYY = (dateString) => {
  const dt = parseDateLocal(dateString);
  if (!dt) return '-';
  return dt.toLocaleDateString('pt-BR');
};

export const formatDateDDMM = (dateString) => {
  const dt = parseDateLocal(dateString);
  if (!dt) return '-';
  return dt.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' });
};