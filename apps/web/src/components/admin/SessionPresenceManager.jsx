import React, { useState, useEffect, useContext } from 'react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { AuthContext } from '@/contexts/AuthContext';
import { canEdit } from '@/utils/permissionsHelper';
import { CheckSquare, ArrowLeft, Save, Users, RefreshCw } from 'lucide-react';
import { supabase } from '@/lib/customSupabaseClient';
import { insertPresenca, updatePresenca } from '@/utils/supabaseOperations';

const SessionPresenceManager = ({ session, onBack, onSaveComplete }) => {
  const [obreiros, setObreiros] = useState([]);
  const [presencas, setPresencas] = useState({});
  const [originalPresencas, setOriginalPresencas] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  
  const { toast } = useToast();
  const { user } = useContext(AuthContext);
  
  const hasEditPerm = canEdit(user?.cargo, 'presenças');

  useEffect(() => {
    fetchData();
  }, [session]);

  const fetchData = async () => {
    if (!session?.id) return;
    setLoading(true);
    try {
      // Fetch obreiros ativos
      const { data: obs, error: obsErr } = await supabase.from('obreiros').select('id, nome, grau, cargo').eq('ativo', true).order('nome');
      if (obsErr) throw obsErr;
      setObreiros(obs || []);

      // Fetch presenças desta sessão
      const { data: pres, error: presErr } = await supabase.from('presencas').select('*').eq('sessao_id', session.id);
      if (presErr) throw presErr;

      const presencaMap = {};
      const origMap = {};
      (pres || []).forEach(p => {
        presencaMap[p.obreiro_id] = p.status;
        origMap[p.obreiro_id] = p; // store original records to know if we update or insert
      });
      
      setPresencas(presencaMap);
      setOriginalPresencas(origMap);
    } catch (err) {
      toast({ title: 'Erro', description: 'Erro ao buscar dados: ' + err.message, variant: 'destructive' });
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = (obreiroId, status) => {
    if (!hasEditPerm) return;
    setPresencas(prev => ({
      ...prev,
      [obreiroId]: status
    }));
  };

  const handleSave = async () => {
    if (!hasEditPerm) return;
    setSaving(true);
    try {
      for (const obreiroId of Object.keys(presencas)) {
        const status = presencas[obreiroId];
        const original = originalPresencas[obreiroId];
        
        if (original) {
          if (original.status !== status) {
            await updatePresenca(original.id, { status, presente: status === 'Presente' });
          }
        } else {
          await insertPresenca({
            sessao_id: session.id,
            obreiro_id: obreiroId,
            status,
            presente: status === 'Presente'
          });
        }
      }
      toast({ title: 'Sucesso', description: 'Presenças salvas no Supabase.' });
      onSaveComplete();
    } catch (err) {
      toast({ title: 'Erro', description: 'Erro ao salvar: ' + err.message, variant: 'destructive' });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
      <div className="bg-[#0a192f] p-4 text-white flex justify-between items-center">
        <div className="flex items-center gap-3">
          <Button onClick={onBack} variant="ghost" size="icon" className="text-white hover:bg-white/20 rounded-full">
            <ArrowLeft className="w-5 h-5"/>
          </Button>
          <div>
            <h2 className="text-lg font-bold flex items-center gap-2"><CheckSquare className="w-5 h-5 text-[#ffd700]"/> Registrar Frequência (Supabase)</h2>
            <p className="text-sm text-blue-200">{session?.descricao} - {session?.data && new Date(session.data).toLocaleDateString('pt-BR')}</p>
          </div>
        </div>
        <Button 
          onClick={handleSave} 
          disabled={!hasEditPerm || saving || loading}
          title={!hasEditPerm ? "Sem permissão" : "Salvar"}
          className={`bg-[#ffd700] text-[#0a192f] hover:bg-[#ffd700]/90 font-bold ${(!hasEditPerm || loading) && 'opacity-50 cursor-not-allowed'}`}
        >
          {saving ? <RefreshCw className="w-4 h-4 mr-2 animate-spin"/> : <Save className="w-4 h-4 mr-2"/>}
          Salvar
        </Button>
      </div>

      <div className="p-0 overflow-x-auto">
        {loading ? (
           <div className="p-8 text-center text-gray-500">Carregando lista...</div>
        ) : (
          <table className="w-full text-left">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="p-4 font-bold text-gray-700">Irmão</th>
                <th className="p-4 font-bold text-gray-700 text-center w-32">Presente</th>
                <th className="p-4 font-bold text-gray-700 text-center w-32">Ausente</th>
                <th className="p-4 font-bold text-gray-700 text-center w-32">Justificado</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {obreiros.map(o => {
                const status = presencas[o.id] || 'Pendente';
                return (
                  <tr key={o.id} className="hover:bg-gray-50 transition-colors">
                    <td className="p-4">
                      <p className="font-bold text-[#0a192f]">{o.nome}</p>
                      <p className="text-xs text-gray-500">{o.grau || o.cargo}</p>
                    </td>
                    <td className="p-4 text-center">
                      <input type="radio" checked={status === 'Presente'} onChange={() => handleStatusChange(o.id, 'Presente')} disabled={!hasEditPerm} className="w-5 h-5 text-green-600 focus:ring-green-500 disabled:opacity-50 disabled:cursor-not-allowed"/>
                    </td>
                    <td className="p-4 text-center">
                      <input type="radio" checked={status === 'Ausente'} onChange={() => handleStatusChange(o.id, 'Ausente')} disabled={!hasEditPerm} className="w-5 h-5 text-red-600 focus:ring-red-500 disabled:opacity-50 disabled:cursor-not-allowed"/>
                    </td>
                    <td className="p-4 text-center">
                      <input type="radio" checked={status === 'Justificado'} onChange={() => handleStatusChange(o.id, 'Justificado')} disabled={!hasEditPerm} className="w-5 h-5 text-amber-500 focus:ring-amber-500 disabled:opacity-50 disabled:cursor-not-allowed"/>
                    </td>
                  </tr>
                );
              })}
              {obreiros.length === 0 && (
                <tr>
                  <td colSpan="4" className="p-8 text-center text-gray-500">
                    <Users className="w-12 h-12 mx-auto text-gray-300 mb-3" />
                    Nenhum irmão ativo encontrado no Supabase.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

export default SessionPresenceManager;