import React, { useState, useContext } from 'react';
import { useNavigate, Navigate } from 'react-router-dom';
import { AuthContext } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Lock, User, AlertCircle, Shield } from 'lucide-react';
import { motion } from 'framer-motion';

const AreaRestritaLoginPage = () => {
  const [cim, setCim] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  
  const { login, isAuthenticated } = useContext(AuthContext);
  const navigate = useNavigate();

  if (isAuthenticated) {
    return <Navigate to="/area-restrita/dashboard" replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    
    if (!cim || !password) {
      setError('Por favor, preencha o CIM e a senha.');
      return;
    }

    setIsLoading(true);
    
    try {
      const result = await login(cim, password);
      
      if (result.success) {
        navigate('/area-restrita/dashboard');
      } else {
        setError(result.error || 'CIM ou Senha inválidos.');
      }
    } catch (err) {
      setError('CIM ou Senha inválidos.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col justify-center items-center p-4 relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute top-0 left-0 w-full h-96 bg-primary transform -skew-y-6 -translate-y-24 shadow-2xl z-0"></div>
      
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="max-w-md w-full z-10"
      >
        <div className="bg-white rounded-2xl shadow-2xl overflow-hidden border border-gray-100">
          <div className="bg-primary p-8 text-center relative overflow-hidden">
            <div className="absolute inset-0 bg-[url('https://horizons-cdn.hostinger.com/3d7cab82-23d3-475f-8c82-d5981bc6a660/33c5f66c0511e967b52f41f2be9baf1a.png')] bg-center bg-cover opacity-10"></div>
            <img 
              src="https://horizons-cdn.hostinger.com/3d7cab82-23d3-475f-8c82-d5981bc6a660/33c5f66c0511e967b52f41f2be9baf1a.png" 
              alt="Logo Cavaleiros do Templo" 
              className="h-24 mx-auto mb-4 drop-shadow-lg relative z-10"
            />
            <h1 className="text-3xl font-bold text-white mb-2 relative z-10 flex justify-center items-center gap-2">
              <Shield className="w-6 h-6 text-secondary" />
              Portal do Obreiro
            </h1>
            <p className="text-secondary font-medium text-sm relative z-10 tracking-wide uppercase">Acesso Restrito</p>
          </div>

          <div className="p-8">
            <form onSubmit={handleSubmit} className="space-y-6">
              
              {error && (
                <motion.div 
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="bg-red-50 text-red-600 p-4 rounded-xl text-sm flex items-start gap-3 border border-red-100 shadow-inner"
                >
                  <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
                  <span className="font-medium">{error}</span>
                </motion.div>
              )}

              <div className="space-y-2">
                <label className="text-sm font-bold text-gray-700 uppercase tracking-wide">CIM (Registro)</label>
                <div className="relative group">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-gray-400 group-focus-within:text-primary transition-colors">
                    <User className="h-5 w-5" />
                  </div>
                  <Input
                    type="number"
                    value={cim}
                    onChange={(e) => setCim(e.target.value)}
                    className="pl-12 h-14 text-lg font-mono text-gray-900 bg-gray-50 border-gray-200 focus:bg-white focus:ring-2 focus:ring-primary focus:border-transparent transition-all rounded-xl shadow-sm"
                    placeholder="Ex: 521228"
                    disabled={isLoading}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <label className="text-sm font-bold text-gray-700 uppercase tracking-wide">Senha Secreta</label>
                  <a href="/contact" className="text-xs font-semibold text-primary hover:text-secondary transition-colors underline-offset-4 hover:underline">
                    Esqueceu?
                  </a>
                </div>
                <div className="relative group">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-gray-400 group-focus-within:text-primary transition-colors">
                    <Lock className="h-5 w-5" />
                  </div>
                  <Input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="pl-12 h-14 text-lg text-gray-900 bg-gray-50 border-gray-200 focus:bg-white focus:ring-2 focus:ring-primary focus:border-transparent transition-all rounded-xl shadow-sm"
                    placeholder="••••••••"
                    disabled={isLoading}
                  />
                </div>
              </div>

              <Button 
                type="submit" 
                className="w-full h-14 bg-primary hover:bg-primary/90 text-secondary font-bold text-lg rounded-xl shadow-lg hover:shadow-xl transition-all active:scale-[0.98] mt-4 flex items-center justify-center gap-2"
                disabled={isLoading}
              >
                {isLoading ? (
                  <span className="flex items-center gap-2">
                    <div className="w-5 h-5 border-2 border-secondary border-t-transparent rounded-full animate-spin"></div>
                    Verificando...
                  </span>
                ) : (
                  <>
                    <Shield className="w-5 h-5" />
                    Ingressar no Templo
                  </>
                )}
              </Button>
            </form>
          </div>
          
          <div className="bg-gray-50 p-5 text-center text-xs text-gray-500 border-t border-gray-100 font-medium">
            <p className="mb-1 uppercase tracking-wider">A∴R∴L∴S∴ Cavaleiros do Templo</p>
            <p>Or∴ de São José do Rio Pardo/SP</p>
          </div>
        </div>
        
        <div className="text-center mt-8">
          <Button variant="link" onClick={() => navigate('/')} className="text-gray-500 hover:text-primary font-semibold">
            &larr; Retornar à página pública
          </Button>
        </div>
      </motion.div>
    </div>
  );
};

export default AreaRestritaLoginPage;