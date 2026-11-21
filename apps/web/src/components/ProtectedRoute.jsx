import React, { useContext } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { AuthContext } from '@/contexts/AuthContext';

const ProtectedRoute = ({ children, allowedRoles = [] }) => {
  const { currentUser } = useContext(AuthContext);
  const location = useLocation();

  if (!currentUser || !currentUser.aprovado) {
    return <Navigate to="/area-restrita" state={{ from: location }} replace />;
  }

  if (allowedRoles.length > 0 && currentUser.nivel !== 'Administrador') {
    if (!allowedRoles.includes(currentUser.nivel)) {
      return <Navigate to="/area-restrita/dashboard" replace />;
    }
  }

  return children;
};

export default ProtectedRoute;