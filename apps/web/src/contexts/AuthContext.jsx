import React, { createContext, useState, useEffect } from 'react';
import { supabase } from '@/lib/customSupabaseClient';
import { comparePassword, hashPassword } from '@/utils/passwordUtils';

export const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const checkSession = async () => {
      const storedToken = localStorage.getItem('auth_token');
      const storedCim = localStorage.getItem('auth_cim');

      if (storedToken && storedCim) {
        try {
          const { data: obreiro, error } = await supabase
            .from('obreiros')
            .select('id, nome, old_id, cargo, ativo, criado_em')
            .eq('old_id', storedCim)
            .single();

          if (obreiro && obreiro.ativo !== false) {
            setUser({
              id: obreiro.id,
              nome: obreiro.nome,
              cim: obreiro.old_id,
              cargo: obreiro.cargo || 'membro',
              criado_em: obreiro.criado_em
            });
            setIsAuthenticated(true);
          } else {
            // Sessão expirada ou obreiro inativo — exige novo login.
            localStorage.removeItem('auth_token');
            localStorage.removeItem('auth_cim');
            setUser(null);
            setIsAuthenticated(false);
          }
        } catch (err) {
          localStorage.removeItem('auth_token');
          localStorage.removeItem('auth_cim');
          setUser(null);
          setIsAuthenticated(false);
        }
      } else {
        // Sem sessão — exige login.
        setUser(null);
        setIsAuthenticated(false);
      }
      setLoading(false);
    };

    checkSession();
  }, []);

  const login = async (cim, password) => {
    try {
      const cleanCim = String(cim).trim();
      const { data: obreiro, error } = await supabase
        .from('obreiros')
        .select('*')
        .eq('old_id', cleanCim)
        .single();

      if (error || !obreiro) {
        return { success: false, error: 'CIM ou Senha inválidos.' };
      }

      if (obreiro.ativo === false) {
        return { success: false, error: 'Obreiro inativo. Procure a secretaria.' };
      }

      const isValidPassword = comparePassword(password, obreiro.senha || '');

      if (!isValidPassword) {
        return { success: false, error: 'CIM ou Senha inválidos.' };
      }

      const sessionUser = { 
        id: obreiro.id, 
        nome: obreiro.nome, 
        cim: obreiro.old_id,
        cargo: obreiro.cargo || 'membro',
        criado_em: obreiro.criado_em
      };
      
      const token = btoa(`${sessionUser.id}-${Date.now()}`);
      
      setUser(sessionUser);
      setIsAuthenticated(true);
      localStorage.setItem('auth_token', token);
      localStorage.setItem('auth_cim', sessionUser.cim);
      
      return { success: true };
    } catch (err) {
      console.error("Login error:", err);
      return { success: false, error: 'Erro interno ao autenticar.' };
    }
  };

  const logout = () => {
    localStorage.removeItem('auth_token');
    localStorage.removeItem('auth_cim');
    setUser(null);
    setIsAuthenticated(false);
  };

  const getCurrentUser = () => user;

  const changePassword = async (currentPassword, newPassword) => {
    if (!user) return { success: false, error: 'Não autenticado.' };
    
    try {
      const { data: obreiro } = await supabase.from('obreiros').select('senha').eq('id', user.id).single();
      const isValid = comparePassword(currentPassword, obreiro.senha || '');
      
      if (!isValid) return { success: false, error: 'Senha atual incorreta.' };

      const hashedNew = hashPassword(newPassword);
      const { error: updateErr } = await supabase.from('obreiros').update({ senha: hashedNew }).eq('id', user.id);
      
      if (updateErr) throw updateErr;
      return { success: true };
    } catch (err) {
      return { success: false, error: err.message };
    }
  };

  const hasPermission = (requiredRoles) => {
    if (!isAuthenticated || !user) return false;
    const userRole = user.cargo;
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