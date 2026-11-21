import { format, parseISO, isValid } from 'date-fns';

export const validateAndConvertDate = (dateString) => {
  if (!dateString) return null;
  
  // Handle DD/MM format and force current year (2026)
  const ddmmMatch = dateString.match(/^(\d{2})\/(\d{2})$/);
  if (ddmmMatch) {
    const day = parseInt(ddmmMatch[1], 10);
    const month = parseInt(ddmmMatch[2], 10);
    const year = 2026;
    
    const testDate = new Date(year, month - 1, day);
    if (testDate.getFullYear() === year && testDate.getMonth() === month - 1 && testDate.getDate() === day) {
      return format(testDate, 'yyyy-MM-dd');
    }
    throw new Error("Data inválida");
  }

  // Fallback for valid ISO strings
  const parsed = parseISO(dateString);
  if (isValid(parsed)) {
    return format(parsed, 'yyyy-MM-dd');
  }

  throw new Error("Formato de data não reconhecido");
};

export const formatToDDMM = (isoDateString) => {
  if (!isoDateString) return '';
  try {
    const [year, month, day] = isoDateString.split('-');
    if (day && month) return `${day}/${month}`;
    const parsed = parseISO(isoDateString);
    if (isValid(parsed)) return format(parsed, 'dd/MM');
  } catch (e) {
    return isoDateString;
  }
  return isoDateString;
};