import { useContext } from 'react';
import { AuthContext } from '@/contexts/AuthContext';

export const useAdmin = () => {
  const { currentUser } = useContext(AuthContext);

  const role = currentUser?.nivel_acesso || 'Membro';

  const hasRole = (allowedRoles) => {
    if (!role) return false;
    if (role === 'Admin') return true; // Admin has all permissions
    return allowedRoles.includes(role);
  };

  return {
    user: currentUser,
    role,
    isAdmin: role === 'Admin',
    isDiretoria: role === 'Diretoria',
    isSecretario: role === 'Secretário',
    isChanceler: role === 'Chanceler',
    isTesoureiro: role === 'Tesoureiro',
    hasRole
  };
};