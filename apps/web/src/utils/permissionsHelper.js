export const CARGOS = [
  'diretoria',
  'admin',
  'secretario',
  'mestre_banquete',
  'chanceler',
  'membro'
];

const PERMISSIONS = {
  'diretoria': { edit: ['*'], delete: ['*'] },
  'admin': { edit: ['*'], delete: ['*'] },
  'secretario': { edit: ['documentos', 'sessões'], delete: ['documentos', 'sessões'] },
  'mestre_banquete': { edit: ['ágapes'], delete: ['ágapes'] },
  'chanceler': { edit: ['sessões', 'presenças', 'aniversários'], delete: ['sessões', 'presenças', 'aniversários'] },
  'membro': { edit: [], delete: [] }
};

const normalizeCargo = (cargo) => cargo ? String(cargo).toLowerCase().trim() : 'membro';

export const canEdit = (cargo, modulo) => {
  const c = normalizeCargo(cargo);
  if (!PERMISSIONS[c]) return false;
  return PERMISSIONS[c].edit.includes('*') || PERMISSIONS[c].edit.includes(modulo);
};

export const canDelete = (cargo, modulo) => {
  const c = normalizeCargo(cargo);
  if (!PERMISSIONS[c]) return false;
  return PERMISSIONS[c].delete.includes('*') || PERMISSIONS[c].delete.includes(modulo);
};

export const canManageCargos = (cargo) => {
  const c = normalizeCargo(cargo);
  return c === 'diretoria' || c === 'admin';
};

export const canView = (cargo, modulo) => {
  return true; // All roles can view all modules
};