import React, { createContext, useState, useEffect, useCallback } from 'react';
import { apiRequest, getAuthToken } from '@/lib/customSupabaseClient';

export const AuthContext = createContext(null);

// O login é conferido no servidor (/api/login), que devolve um token assinado.
// O token vai em todas as consultas ao banco; sem ele, só o calendário público
// pode ser lido.
const clearStoredSession = () => {
  try {
    localStorage.removeItem('auth_token');
    localStorage.removeItem('auth_cim');
  } catch {
    // armazenamento indisponível: nada a limpar
  }
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);

  const endSession = useCallback(() => {
    clearStoredSession();
    setUser(null);
    setIsAuthenticated(false);
  }, []);

  useEffect(() => {
    const checkSession = async () => {
      if (getAuthToken()) {
        const { data, error } = await apiRequest('me', undefined, { method: 'GET' });
        if (!error && data?.user) {
          setUser(data.user);
          setIsAuthenticated(true);
        } else {
          endSession();
        }
      } else {
        endSession();
      }
      setLoading(false);
    };

    checkSession();

    window.addEventListener('auth-expired', endSession);
    return () => window.removeEventListener('auth-expired', endSession);
  }, [endSession]);

  const login = async (cim, password) => {
    const { data, error } = await apiRequest('login', { cim: String(cim).trim(), senha: password });

    if (error || !data?.token) {
      return { success: false, error: error?.message || 'CIM ou Senha inválidos.' };
    }

    try {
      localStorage.setItem('auth_token', data.token);
      localStorage.setItem('auth_cim', data.user.cim);
    } catch {
      // sem armazenamento local a sessão dura só até recarregar a página
    }
    setUser(data.user);
    setIsAuthenticated(true);
    return { success: true };
  };

  const logout = () => {
    endSession();
  };

  const getCurrentUser = () => user;

  const changePassword = async (currentPassword, newPassword) => {
    if (!user) return { success: false, error: 'Não autenticado.' };

    const { error } = await apiRequest('alterar-senha', {
      senhaAtual: currentPassword,
      novaSenha: newPassword,
    });

    if (error) return { success: false, error: error.message };
    return { success: true };
  };

  const hasPermission = (requiredRoles) => {
    if (!isAuthenticated || !user) return false;
    const userRole = user.cargo || 'membro';
    if (userRole === 'diretoria' || userRole === 'admin') return true;
    if (!requiredRoles || requiredRoles.length === 0) return true;

    if (Array.isArray(requiredRoles)) {
      return requiredRoles.map(r => r.toLowerCase()).includes(userRole.toLowerCase());
    }
    return userRole.toLowerCase() === String(requiredRoles).toLowerCase();
  };

  return (
    <AuthContext.Provider value={{
      user,
      isAuthenticated,
      login,
      logout,
      hasPermission,
      getCurrentUser,
      changePassword,
      loading
    }}>
      {!loading && children}
    </AuthContext.Provider>
  );
};
