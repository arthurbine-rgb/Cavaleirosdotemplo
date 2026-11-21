import React, { useContext } from 'react';
import { Navigate } from 'react-router-dom';
import { AuthContext } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';

const ProtectedRouteByRole = ({ children, requiredRoles = [] }) => {
  const { isAuthenticated, hasPermission } = useContext(AuthContext);
  const { toast } = useToast();

  if (!isAuthenticated) {
    return <Navigate to="/area-restrita/login" replace />;
  }

  if (requiredRoles.length > 0 && !hasPermission(requiredRoles)) {
    setTimeout(() => {
      toast({
        title: "Acesso Negado",
        description: "Você não tem permissão para acessar esta área.",
        variant: "destructive"
      });
    }, 100);

    return <Navigate to="/area-restrita/dashboard" replace />;
  }

  return children;
};

export default ProtectedRouteByRole;