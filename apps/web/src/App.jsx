import React, { useEffect } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import Home from '@/pages/Home';
import Historia from '@/pages/Historia';
import CalendarioPublico from '@/pages/CalendarioPublico';
import Diretoria from '@/pages/Diretoria';
import ExVeneraveis from '@/pages/ExVeneraveis';
import Contact from '@/pages/Contact';
import Blog from '@/pages/Blog';

import ScrollToTop from '@/components/ScrollToTop';

// Contexts & Layouts
import { AuthProvider } from '@/contexts/AuthContext';
import ProtectedRouteByRole from '@/components/ProtectedRouteByRole';

// Admin Auth & Layout
import AreaRestritaLoginPage from '@/pages/admin/AreaRestritaLoginPage';
import AdminDashboard from '@/pages/admin/AdminDashboard'; // Updated to point to AdminDashboard

// Obreiro Features
import ObreirosManager from '@/pages/admin/ObreirosManager';
import ChangePasswordPage from '@/pages/admin/ChangePasswordPage';
import UserProfilePage from '@/pages/admin/UserProfilePage';

// Other Admin Pages
import SessoesPresencasManager from '@/pages/admin/SessoesPresencasManager';
import PresencasManager from '@/pages/admin/PresencasManager'; // New component
import PresencaReportPage from '@/pages/admin/PresencaReportPage';
import EmailRemindersManager from '@/pages/admin/EmailRemindersManager';
import AgapesManager from '@/pages/admin/AgapesManager';
import AniversariosManager from '@/pages/admin/AniversariosManager';
import AniversariosReportPage from '@/pages/admin/AniversariosReportPage';
import DuplasAgapeManager from '@/pages/admin/DuplasAgapeManager';
import DocumentosManager from '@/pages/admin/DocumentosManager';
import DebugSupabase from '@/pages/admin/DebugSupabase';
import MigrationPage from '@/pages/admin/MigrationPage';

// Presence Confirmation Features
import ConfirmacaoPresencaPortal from '@/pages/ConfirmacaoPresencaPortal';
import ConfirmacaoPresencaPage from '@/pages/ConfirmacaoPresencaPage';
import ConfirmacoesPresencaDashboard from '@/pages/admin/ConfirmacoesPresencaDashboard';

// Legacy / Other CMS Admin Pages (Optional but kept to avoid breaking links)
import CalendarioManager from '@/pages/admin/CalendarioManager';
import ImagensManager from '@/pages/admin/ImagensManager';
import DiretoriaManager from '@/pages/admin/DiretoriaManager';
import TextosManager from '@/pages/admin/TextosManager';
import FormulariosManager from '@/pages/admin/FormulariosManager';

const PublicLayout = ({ children }) => {
  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <Header />
      <main className="flex-grow">{children}</main>
      <Footer />
    </div>
  );
};

function App() {
  return (
    <AuthProvider>
        <ScrollToTop />
        <Routes>
          {/* Auth Routes */}
          <Route path="/area-restrita/login" element={<AreaRestritaLoginPage />} />
          <Route path="/area-restrita" element={<Navigate to="/area-restrita/login" replace />} />
          
          {/* Public Action Portal */}
          <Route path="/confirmar-presenca/:sessionId/:obreiroId/:token" element={<ConfirmacaoPresencaPortal />} />

          {/* Protected Member Pages */}
          <Route path="/minhas-confirmacoes" element={<ProtectedRouteByRole><ConfirmacaoPresencaPage /></ProtectedRouteByRole>} />
          <Route path="/area-restrita/meu-perfil" element={<ProtectedRouteByRole><UserProfilePage /></ProtectedRouteByRole>} />
          <Route path="/area-restrita/alterar-senha" element={<ProtectedRouteByRole><ChangePasswordPage /></ProtectedRouteByRole>} />

          {/* Protected Dashboard */}
          <Route path="/area-restrita/dashboard" element={<ProtectedRouteByRole><AdminDashboard /></ProtectedRouteByRole>} />
          
          {/* Protected Managers */}
          <Route path="/area-restrita/obreiros" element={<ProtectedRouteByRole><ObreirosManager /></ProtectedRouteByRole>} />
          <Route path="/area-restrita/sessoes-presencas" element={<ProtectedRouteByRole><SessoesPresencasManager /></ProtectedRouteByRole>} />
          <Route path="/area-restrita/presencas" element={<ProtectedRouteByRole><PresencasManager /></ProtectedRouteByRole>} />
          <Route path="/admin/confirmacoes-presenca" element={<ProtectedRouteByRole><ConfirmacoesPresencaDashboard /></ProtectedRouteByRole>} />
          <Route path="/area-restrita/relatorios-presenca" element={<ProtectedRouteByRole><PresencaReportPage /></ProtectedRouteByRole>} />
          <Route path="/area-restrita/email-reminders" element={<ProtectedRouteByRole><EmailRemindersManager /></ProtectedRouteByRole>} />
          <Route path="/area-restrita/agapes" element={<ProtectedRouteByRole><AgapesManager /></ProtectedRouteByRole>} />
          <Route path="/area-restrita/duplas-agape" element={<ProtectedRouteByRole><DuplasAgapeManager /></ProtectedRouteByRole>} />
          <Route path="/area-restrita/aniversarios" element={<ProtectedRouteByRole><AniversariosManager /></ProtectedRouteByRole>} />
          <Route path="/admin/aniversarios-relatorio" element={<ProtectedRouteByRole><AniversariosReportPage /></ProtectedRouteByRole>} />
          <Route path="/area-restrita/documentos" element={<ProtectedRouteByRole><DocumentosManager /></ProtectedRouteByRole>} />
          
          {/* Supabase Debug & Migration */}
          <Route path="/admin/debug-supabase" element={<ProtectedRouteByRole><DebugSupabase /></ProtectedRouteByRole>} />
          <Route path="/admin/migration" element={<ProtectedRouteByRole><MigrationPage /></ProtectedRouteByRole>} />
          
          {/* Fallback Aliases */}
          <Route path="/admin/aniversarios" element={<Navigate to="/area-restrita/aniversarios" replace />} />
          
          {/* Legacy / CMS Management Routes */}
          <Route path="/area-restrita/calendario" element={<ProtectedRouteByRole><CalendarioManager /></ProtectedRouteByRole>} />
          <Route path="/area-restrita/formularios" element={<ProtectedRouteByRole><FormulariosManager /></ProtectedRouteByRole>} />
          <Route path="/area-restrita/imagens" element={<ProtectedRouteByRole><ImagensManager /></ProtectedRouteByRole>} />
          <Route path="/area-restrita/diretoria" element={<ProtectedRouteByRole><DiretoriaManager /></ProtectedRouteByRole>} />
          <Route path="/area-restrita/textos" element={<ProtectedRouteByRole><TextosManager /></ProtectedRouteByRole>} />

          {/* Public Routes */}
          <Route path="/*" element={
            <PublicLayout>
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/historia" element={<Historia />} />
                <Route path="/calendario-sessoes" element={<CalendarioPublico />} />
                <Route path="/calendario-publico" element={<Navigate to="/calendario-sessoes" replace />} />
                <Route path="/diretoria" element={<Diretoria />} />
                <Route path="/ex-veneraveis" element={<ExVeneraveis />} />
                <Route path="/blog" element={<Blog />} />
                <Route path="/contact" element={<Contact />} />
              </Routes>
            </PublicLayout>
          } />
        </Routes>
    </AuthProvider>
  );
}

export default App;