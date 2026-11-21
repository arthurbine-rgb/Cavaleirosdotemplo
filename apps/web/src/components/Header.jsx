import React, { useState, useEffect, useContext } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Menu, X, Lock, LogOut, User, LayoutDashboard } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { AuthContext } from '@/contexts/AuthContext';

const Header = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const { isAuthenticated, user, logout } = useContext(AuthContext);
  
  const navLinks = [
    { path: '/', label: 'Início' },
    { path: '/historia', label: 'História' },
    { path: '/calendario-publico', label: 'Calendário' },
    { path: '/diretoria', label: 'Diretoria' },
    { path: '/ex-veneraveis', label: 'Galeria de Veneráveis' },
    { path: '/blog', label: 'Blog' },
    { path: '/contact', label: 'Contato' }
  ];

  useEffect(() => {
    if (isMobileMenuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isMobileMenuOpen]);

  useEffect(() => {
    setIsMobileMenuOpen(false);
  }, [location.pathname]);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <>
      <header className="bg-white border-b-2 border-primary/20 sticky top-0 z-40 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-20 lg:h-24">
            <Link to="/" className="flex items-center gap-3">
              <img 
                src="https://horizons-cdn.hostinger.com/3d7cab82-23d3-475f-8c82-d5981bc6a660/9b16766c5089438fcfcc788980aba179.png" 
                alt='A∴R∴L∴S∴ "CAVALEIROS DO TEMPLO" Logo' 
                className="h-10 lg:h-12 w-auto" 
              />
            </Link>

            <nav className="hidden xl:flex items-center space-x-6">
              {navLinks.map(link => (
                <Link 
                  key={link.path} 
                  to={link.path} 
                  className={`text-xs font-semibold transition-colors ${location.pathname === link.path ? 'text-primary border-b-2 border-primary pb-1' : 'text-gray-700 hover:text-primary'}`}
                >
                  {link.label}
                </Link>
              ))}
            </nav>

            <div className="flex items-center space-x-4">
              {isAuthenticated && user ? (
                <div className="hidden md:flex items-center gap-3">
                  <Link to="/area-restrita/dashboard" className="flex items-center gap-2 text-sm font-semibold text-primary hover:text-primary/80 transition-colors">
                    <User className="w-4 h-4" />
                    <div className="flex flex-col text-left">
                      <span className="leading-tight">{user.nome?.split(' ')[0]}</span>
                      <span className="text-[10px] text-gray-500 uppercase tracking-wider leading-tight">CIM: {user.cim} • {user.cargo?.replace('_', ' ')}</span>
                    </div>
                  </Link>
                  <Button onClick={handleLogout} variant="outline" size="sm" className="rounded-full text-xs border-red-200 text-red-600 hover:bg-red-50 hover:text-red-700 h-8">
                    <LogOut className="w-3 h-3 mr-1.5" />
                    Sair
                  </Button>
                </div>
              ) : (
                <Button onClick={() => navigate('/area-restrita/login')} className="hidden md:flex bg-secondary text-white hover:bg-secondary/90 rounded-full font-semibold shadow-md text-xs">
                  <Lock className="w-3 h-3 mr-2" />
                  Área Restrita
                </Button>
              )}

              <button onClick={() => setIsMobileMenuOpen(true)} className="xl:hidden text-primary hover:text-primary/80 transition-colors p-2" aria-label="Abrir menu">
                <Menu className="w-6 h-6" />
              </button>
            </div>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div 
            initial={{ opacity: 0 }} 
            animate={{ opacity: 1 }} 
            exit={{ opacity: 0 }} 
            className="fixed inset-0 bg-black/50 z-50 xl:hidden"
          >
            <motion.div 
              initial={{ x: '-100%' }} 
              animate={{ x: 0 }} 
              exit={{ x: '-100%' }} 
              transition={{ type: 'spring', stiffness: 300, damping: 30 }} 
              className="absolute left-0 top-0 h-full w-full max-w-sm bg-white shadow-lg flex flex-col"
            >
              <div className="flex items-center justify-between p-4 border-b-2 border-primary/20">
                <span className="text-xl font-bold text-primary">Menu</span>
                <button onClick={() => setIsMobileMenuOpen(false)} className="p-2 text-gray-600 hover:bg-gray-100 rounded-full" aria-label="Fechar menu">
                  <X size={24} />
                </button>
              </div>
              <div className="p-4 border-b border-gray-100">
                {isAuthenticated ? (
                  <div className="flex flex-col gap-3">
                    <Button onClick={() => { navigate('/area-restrita/dashboard'); setIsMobileMenuOpen(false); }} className="w-full bg-primary text-secondary hover:bg-primary/90 rounded-full font-semibold">
                      <LayoutDashboard className="w-4 h-4 mr-2" />
                      Painel Administrativo
                    </Button>
                    <Button onClick={() => { handleLogout(); setIsMobileMenuOpen(false); }} variant="outline" className="w-full rounded-full border-red-200 text-red-600 hover:bg-red-50">
                      <LogOut className="w-4 h-4 mr-2" />
                      Sair
                    </Button>
                  </div>
                ) : (
                  <Button onClick={() => { navigate('/area-restrita/login'); setIsMobileMenuOpen(false); }} className="w-full bg-secondary text-white hover:bg-secondary/90 rounded-full font-semibold">
                    <Lock className="w-4 h-4 mr-2" />
                    Área Restrita
                  </Button>
                )}
              </div>
              <nav className="flex-grow p-4 overflow-y-auto">
                <ul className="space-y-2">
                  {navLinks.map(link => (
                    <li key={link.path}>
                      <Link to={link.path} className={`block w-full text-left px-4 py-3 text-sm font-semibold rounded-lg transition-colors ${location.pathname === link.path ? 'bg-primary/10 text-primary' : 'text-gray-700 hover:bg-gray-50'}`}>
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default Header;