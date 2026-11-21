import React, { useState, useContext } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AuthContext } from '@/contexts/AuthContext';
import { canEdit } from '@/utils/permissionsHelper';
import { LayoutDashboard, Users, BookOpen, Gift, LogOut, Menu, X, User as UserIcon, Key, FileText, CheckSquare } from 'lucide-react';

const AreaRestritaLayout = ({ children }) => {
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const { user, logout } = useContext(AuthContext);
  const location = useLocation();
  const navigate = useNavigate();
  
  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const navItems = [
    {
      path: '/area-restrita/dashboard',
      label: 'Dashboard',
      icon: LayoutDashboard,
      show: true
    }, 
    {
      path: '/area-restrita/obreiros',
      label: 'Quadro de Obreiros',
      icon: Users,
      show: true
    },
    {
      path: '/area-restrita/sessoes-presencas',
      label: 'Calendário de Sessões',
      icon: BookOpen,
      show: canEdit(user?.cargo, 'sessões')
    },
    {
      path: '/area-restrita/presencas',
      label: 'Presenças',
      icon: CheckSquare,
      show: canEdit(user?.cargo, 'sessões')
    },
    {
      path: '/admin/aniversarios-relatorio',
      label: 'Aniversários',
      icon: Gift,
      show: true
    },
    {
      path: '/area-restrita/documentos',
      label: 'Documentos',
      icon: FileText,
      show: canEdit(user?.cargo, 'documentos')
    }
  ];

  const personalItems = [
    {
      path: '/area-restrita/meu-perfil',
      label: 'Meu Perfil',
      icon: UserIcon
    }, 
    {
      path: '/area-restrita/alterar-senha',
      label: 'Alterar Senha',
      icon: Key
    }
  ];

  const officialLogo = "https://horizons-cdn.hostinger.com/3d7cab82-23d3-475f-8c82-d5981bc6a660/4aefa3f4331602f18fd9c629275079dc.png";

  return (
    <div className="min-h-screen bg-gray-50 flex">
      <aside className={`
        fixed inset-y-0 left-0 z-50 w-72 bg-[#0F172A] text-white transform transition-transform duration-300 ease-in-out shadow-2xl
        ${isMobileOpen ? 'translate-x-0' : '-translate-x-full'}
        md:relative md:translate-x-0 flex flex-col
      `}>
        <div className="p-6 border-b border-white/10 flex flex-col items-center text-center bg-[#0B1120]">
          <Link to="/">
            <img src={officialLogo} alt="Logo oficial" className="w-full max-w-[100px] h-auto mb-4 drop-shadow-md transition-transform hover:scale-105" />
          </Link>
          <span className="font-bold text-lg text-[#ffd700] tracking-wide">Portal Cavaleiros do Templo</span>
          <button className="md:hidden absolute top-4 right-4 text-gray-400 hover:text-white" onClick={() => setIsMobileOpen(false)}>
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="p-5 border-b border-white/10 bg-white/5 relative overflow-hidden">
          <div className="absolute right-0 top-0 opacity-10"><UserIcon className="w-24 h-24 transform translate-x-4 -translate-y-4" /></div>
          <p className="text-xs text-gray-400 uppercase tracking-widest mb-1 font-bold">Irmão Conectado</p>
          <p className="font-bold text-white text-lg truncate relative z-10">{user?.nome?.split(' ')[0] || 'Irmão'}</p>
          <div className="flex items-center gap-2 mt-2 relative z-10">
            <span className="text-xs font-bold bg-[#ffd700]/20 text-[#ffd700] border border-[#ffd700]/30 px-2 py-0.5 rounded shadow-sm capitalize">
              {(user?.cargo || 'membro').replace('_', ' ')}
            </span>
            <span className="text-xs text-gray-400 font-mono">CIM: {user?.cim}</span>
          </div>
        </div>

        <nav className="flex-1 p-4 space-y-1 overflow-y-auto custom-scrollbar">
          <p className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-3 px-4 mt-2">Menu Principal</p>
          {navItems.filter(item => item.show).map(item => {
            const isActive = location.pathname === item.path;
            const Icon = item.icon;
            return (
              <Link key={item.path} to={item.path} onClick={() => setIsMobileOpen(false)} className={`
                flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 font-medium text-sm border
                ${isActive ? 'bg-[#ffd700] text-slate-900 border-amber-400 shadow-lg shadow-amber-500/20' : 'text-gray-300 border-transparent hover:bg-white/5 hover:text-white hover:border-white/10'}
              `}>
                <Icon className={`w-5 h-5 ${isActive ? 'text-slate-900' : 'text-gray-400'}`} />
                <span>{item.label}</span>
              </Link>
            );
          })}

          <div className="mt-8 mb-4 border-t border-white/10 pt-6">
            <p className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-3 px-4">Configurações</p>
            {personalItems.map(item => {
              const isActive = location.pathname === item.path;
              const Icon = item.icon;
              return (
                <Link key={item.path} to={item.path} onClick={() => setIsMobileOpen(false)} className={`
                  flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 font-medium text-sm border
                  ${isActive ? 'bg-blue-600/20 text-blue-400 border-blue-500/30' : 'text-gray-300 border-transparent hover:bg-white/5 hover:text-white hover:border-white/10'}
                `}>
                  <Icon className={`w-5 h-5 ${isActive ? 'text-blue-400' : 'text-gray-400'}`} />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </div>
        </nav>

        <div className="p-4 border-t border-white/10 bg-[#0B1120]">
          <button onClick={handleLogout} className="flex items-center justify-center gap-2 px-4 py-3 w-full text-red-400 hover:bg-red-500 hover:text-white rounded-xl transition-all duration-300 font-bold border border-red-500/30 hover:border-red-500 hover:shadow-lg hover:shadow-red-500/20">
            <LogOut className="w-5 h-5" />
            <span>Encerrar Sessão</span>
          </button>
        </div>
      </aside>

      <main className="flex-1 flex flex-col min-w-0 overflow-hidden bg-gray-50">
        <header className="md:hidden bg-[#0F172A] shadow-lg p-4 flex items-center justify-between z-10 relative">
          <div className="flex items-center gap-3">
            <img src={officialLogo} alt="Logo" className="h-10 w-auto" />
            <span className="font-bold text-[#ffd700] text-sm tracking-wide">Área Restrita</span>
          </div>
          <button onClick={() => setIsMobileOpen(true)} className="text-white hover:bg-white/10 p-2 rounded-lg transition-colors">
            <Menu className="w-6 h-6" />
          </button>
        </header>

        <div className="flex-1 overflow-auto p-4 md:p-8">
          {children}
        </div>
        
        <footer className="p-6 text-center text-sm font-medium text-gray-500 bg-white border-t border-gray-200 mt-auto">
          <p>© {new Date().getFullYear()} A∴R∴L∴S∴ Cavaleiros do Templo. Todos os direitos reservados.</p>
        </footer>
      </main>

      {isMobileOpen && <div className="fixed inset-0 bg-slate-900/60 z-40 md:hidden backdrop-blur-sm transition-opacity duration-300" onClick={() => setIsMobileOpen(false)} />}
    </div>
  );
};
export default AreaRestritaLayout;