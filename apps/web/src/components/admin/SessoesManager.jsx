import React, { useState, useEffect, useContext } from 'react';
import { Button } from '@/components/ui/button';
import { Plus, Eye, Edit, Trash2, Search, CheckSquare, Users, Star, Crown, AlertCircle, Pause, RefreshCw } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { AuthContext } from '@/contexts/AuthContext';
import { canEdit, canDelete } from '@/utils/permissionsHelper';
import { supabase } from '@/lib/customSupabaseClient';
import { deleteSessao } from '@/utils/supabaseOperations';
import { useSupabaseSync } from '@/utils/SupabaseDataSync';

import SessionForm from './SessionForm';
import SessionDetailView from './SessionDetailView';
import SessionPresenceManager from './SessionPresenceManager';
import { SESSION_TYPE_COLORS, SESSION_TYPE_ICONS } from '@/utils/storageHelpers';

const DynamicIcon = ({ name, className }) => {
  switch (name) {
    case 'Users': return <Users className={className} />;
    case 'Star': return <Star className={className} />;
    case 'Crown': return <Crown className={className} />;
    case 'AlertCircle': return <AlertCircle className={className} />;
    case 'Pause': return <Pause className={className} />;
    default: return <Users className={className} />;
  }
};

const SessoesManager = () => {
  const { user } = useContext(AuthContext);
  const [view, setView] = useState('list');
  const [selectedItem, setSelectedItem] = useState(null);
  
  const [sessoes, setSessoes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  
  const { toast } = useToast();
  const hasEditPerm = canEdit(user?.cargo, 'sessões');
  const hasDeletePerm = canDelete(user?.cargo, 'sessões');

  const fetchSessoes = async () => {
    setLoading(true);
    setError(null);
    try {
      const { data, error: fetchError } = await supabase.from('sessoes').select(`
        *,
        duplas_agape (
          id,
          obreiro1_id,
          obreiro2_id
        )
      `).order('data', { ascending: false });
      
      if (fetchError) throw fetchError;
      setSessoes(data || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (view === 'list') {
      fetchSessoes();
    }
  }, [view]);

  useSupabaseSync('sessoes', () => {
    if (view === 'list') fetchSessoes();
  });

  const handleDeleteSession = async (id) => {
    if (!hasDeletePerm) return;
    if (window.confirm('Tem certeza que deseja deletar esta sessão do Supabase?')) {
      const res = await deleteSessao(id);
      if (res.success) {
        toast({ title: 'Sucesso', description: 'Sessão removida.' });
        fetchSessoes();
      } else {
        toast({ title: 'Erro', description: res.error, variant: 'destructive' });
      }
    }
  };

  const openSessionDetail = (session) => {
    setSelectedItem({ session, agape: null, presencas: [] }); // Simplificado. O detalhe pode buscar se necessário.
    setView('session-detail');
  };

  const filteredSessoes = sessoes.filter(s => 
    (s.descricao || '').toLowerCase().includes(searchTerm.toLowerCase()) || 
    (s.local || '').toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="w-full">
      {view === 'list' && (
        <>
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
            <div className="relative flex-1 max-w-md">
              <Search className="w-5 h-5 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input 
                type="text" placeholder="Buscar por descrição ou local..." 
                value={searchTerm} onChange={e => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-[#0a192f] bg-white shadow-sm text-gray-900"
              />
            </div>
            <Button 
              onClick={() => { setSelectedItem(null); setView('session-form'); }} 
              disabled={!hasEditPerm}
              className={`bg-[#0a192f] text-[#ffd700] hover:bg-[#0a192f]/90 font-bold shadow-md rounded-xl h-11 ${!hasEditPerm && 'opacity-50 cursor-not-allowed'}`}
            >
              <Plus className="w-5 h-5 mr-2"/> Nova Sessão
            </Button>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
            {loading ? (
               <div className="p-12 text-center text-gray-500 flex flex-col items-center">
                 <RefreshCw className="w-8 h-8 animate-spin mb-4 text-[#0a192f]" />
                 Carregando sessões do Supabase...
               </div>
            ) : error ? (
               <div className="p-8 text-center text-red-500">
                 <p>Erro ao carregar dados: {error}</p>
                 <Button onClick={fetchSessoes} variant="outline" className="mt-4">Tentar Novamente</Button>
               </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead className="bg-gray-50 border-b border-gray-200">
                    <tr>
                      <th className="p-4 font-bold text-gray-700 text-sm">Data</th>
                      <th className="p-4 font-bold text-gray-700 text-sm">Tipo</th>
                      <th className="p-4 font-bold text-gray-700 text-sm">Descrição</th>
                      <th className="p-4 font-bold text-gray-700 text-sm text-right">Ações</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {filteredSessoes.map(s => {
                      const tipoFormatado = s.tipo || 'Reunião Ordinária';

                      return (
                        <tr key={s.id} className="hover:bg-blue-50/50 transition-colors group">
                          <td className="p-4 font-medium text-[#0a192f]">
                            {new Date(s.data + 'T12:00:00').toLocaleDateString('pt-BR')} <br/>
                            <span className="text-xs text-gray-500 font-normal">{s.hora || '20:00'}</span>
                          </td>
                          <td className="p-4">
                            <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] rounded-full font-bold text-white uppercase tracking-wider ${SESSION_TYPE_COLORS[tipoFormatado] || 'bg-gray-500'}`}>
                              <DynamicIcon name={SESSION_TYPE_ICONS[tipoFormatado]} className="w-3 h-3" />
                              {tipoFormatado}
                            </span>
                          </td>
                          <td className="p-4 font-bold text-gray-800">{s.descricao}</td>
                          <td className="p-4 text-right flex justify-end gap-1 opacity-100 md:opacity-0 group-hover:opacity-100 transition-opacity">
                            <button onClick={() => { setSelectedItem(s); setView('presence'); }} title="Registrar Presença" className="p-2 text-green-600 hover:bg-green-100 rounded-lg"><CheckSquare className="w-4 h-4"/></button>
                            <button onClick={() => openSessionDetail(s)} title="Visualizar" className="p-2 text-blue-600 hover:bg-blue-100 rounded-lg"><Eye className="w-4 h-4"/></button>
                            <button 
                              onClick={() => { if(hasEditPerm) { setSelectedItem({session: s}); setView('session-form'); } }} 
                              disabled={!hasEditPerm}
                              className={`p-2 rounded-lg ${hasEditPerm ? 'text-amber-600 hover:bg-amber-100' : 'text-gray-400 opacity-50 cursor-not-allowed'}`}
                            >
                              <Edit className="w-4 h-4"/>
                            </button>
                            <button 
                              onClick={() => hasDeletePerm && handleDeleteSession(s.id)} 
                              disabled={!hasDeletePerm}
                              className={`p-2 rounded-lg ${hasDeletePerm ? 'text-red-600 hover:bg-red-100' : 'text-gray-400 opacity-50 cursor-not-allowed'}`}
                            >
                              <Trash2 className="w-4 h-4"/>
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                    {filteredSessoes.length === 0 && <tr><td colSpan="4" className="p-8 text-center text-gray-500">Nenhuma sessão encontrada no Supabase.</td></tr>}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}

      {view === 'session-form' && (
        <SessionForm 
          initialData={selectedItem} 
          onSave={() => { setView('list'); fetchSessoes(); }} 
          onCancel={() => setView('list')} 
          readOnly={!hasEditPerm}
        />
      )}

      {view === 'session-detail' && selectedItem && (
        <SessionDetailView 
          {...selectedItem}
          onBack={() => setView('list')}
          onEdit={() => { 
            if(hasEditPerm) { 
              setView('session-form'); 
            } 
          }}
          onPresence={() => { setSelectedItem(selectedItem.session); setView('presence'); }}
        />
      )}

      {view === 'presence' && selectedItem && (
        <SessionPresenceManager 
          session={selectedItem}
          onBack={() => setView('list')}
          onSaveComplete={() => setView('list')}
        />
      )}
    </div>
  );
};

export default SessoesManager;