import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '@/contexts/AuthContext';
import { Users, Calendar as CalIcon, CheckSquare, Gift, RefreshCw } from 'lucide-react';
import AreaRestritaLayout from '@/components/AreaRestritaLayout';
import { supabase } from '@/lib/customSupabaseClient';

const AdminDashboard = () => {
  const { user } = useContext(AuthContext);
  const [stats, setStats] = useState({
    totalIrmaos: 0,
    aniversariosMes: 0,
    presencasTotal: 0
  });
  const [proximasSessoes, setProximasSessoes] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      setLoading(true);
      try {
        // Total Irmãos
        const { count: countIrmaos } = await supabase
          .from('obreiros')
          .select('*', { count: 'exact', head: true })
          .eq('ativo', true);

        // Aniversários do mês (Civil)
        const currentMonth = new Date().getMonth() + 1;
        const currentMonthStr = currentMonth < 10 ? `0${currentMonth}` : `${currentMonth}`;
        
        const { data: obreiros } = await supabase.from('obreiros').select('data_nascimento').eq('ativo', true);
        let countAniversarios = 0;
        if (obreiros) {
          countAniversarios = obreiros.filter(o => {
            if (!o.data_nascimento) return false;
            const [, month] = o.data_nascimento.split('-');
            return month === currentMonthStr;
          }).length;
        }

        // Total Presenças
        const { count: countPresencas } = await supabase
          .from('presencas')
          .select('*', { count: 'exact', head: true })
          .eq('presente', true);

        // Próximas Sessões
        const today = new Date().toISOString().split('T')[0];
        const { data: sessoes } = await supabase
          .from('sessoes')
          .select('*')
          .gte('data', today)
          .order('data', { ascending: true })
          .limit(4);

        setStats({
          totalIrmaos: countIrmaos || 0,
          aniversariosMes: countAniversarios || 0,
          presencasTotal: countPresencas || 0
        });
        
        if (sessoes) setProximasSessoes(sessoes);
        
      } catch (err) {
        console.error("Erro ao carregar dados do dashboard", err);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  const formatSessaoDate = (dateStr) => {
    if(!dateStr) return '';
    const [y,m,d] = dateStr.split('-');
    return `${d}/${m}/${y}`;
  };

  return (
    <AreaRestritaLayout>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-[#0a192f] tracking-tight">Painel Principal</h1>
        <p className="text-gray-600 text-lg mt-1">Visão geral do sistema. Olá, Irmão <span className="font-bold text-[#0a192f]">{user?.nome}</span>.</p>
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center py-20 bg-white rounded-xl border border-gray-100 shadow-sm">
          <RefreshCw className="w-10 h-10 animate-spin text-[#0a192f] mb-4" />
          <p className="text-gray-600 font-medium">Carregando dados do painel...</p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 flex items-center gap-4 border-l-4 border-l-blue-500">
              <div className="bg-blue-100 text-blue-600 p-3 rounded-lg"><Users className="w-8 h-8" /></div>
              <div>
                <p className="text-sm font-bold text-gray-500 uppercase">Total de Irmãos</p>
                <p className="text-2xl font-black text-gray-900">{stats.totalIrmaos}</p>
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 flex items-center gap-4 border-l-4 border-l-purple-500">
              <div className="bg-purple-100 text-purple-600 p-3 rounded-lg"><Gift className="w-8 h-8" /></div>
              <div>
                <p className="text-sm font-bold text-gray-500 uppercase">Aniversários no Mês</p>
                <p className="text-2xl font-black text-gray-900">{stats.aniversariosMes}</p>
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 flex items-center gap-4 border-l-4 border-l-green-500">
              <div className="bg-green-100 text-green-600 p-3 rounded-lg"><CheckSquare className="w-8 h-8" /></div>
              <div>
                <p className="text-sm font-bold text-gray-500 uppercase">Presenças Registradas</p>
                <p className="text-2xl font-black text-gray-900">{stats.presencasTotal}</p>
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 flex items-center gap-4 border-l-4 border-l-orange-500">
              <div className="bg-orange-100 text-orange-600 p-3 rounded-lg"><CalIcon className="w-8 h-8" /></div>
              <div>
                <p className="text-sm font-bold text-gray-500 uppercase">Sessões Agendadas</p>
                <p className="text-2xl font-black text-gray-900">{proximasSessoes.length}</p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <h2 className="text-lg font-bold text-[#0a192f] mb-4 flex items-center gap-2">
                <CalIcon className="w-5 h-5 text-blue-500" /> Próximas Sessões
              </h2>
              <div className="space-y-4">
                {proximasSessoes.length === 0 ? (
                  <p className="text-gray-500 text-sm italic">Nenhuma sessão programada no momento.</p>
                ) : (
                  proximasSessoes.map(s => (
                    <div key={s.id} className="p-4 bg-gray-50 rounded-lg border border-gray-100 flex justify-between items-center">
                      <div>
                        <p className="font-bold text-gray-900">{s.tipo || 'Sessão Regular'}</p>
                        <p className="text-sm text-gray-500">{s.descricao || 'Trabalhos da Loja'}</p>
                      </div>
                      <div className="text-right">
                        <p className="font-bold text-blue-600">{formatSessaoDate(s.data)}</p>
                        <p className="text-xs text-gray-500">{s.hora ? `às ${s.hora.slice(0,5)}` : ''}</p>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
            
            <div className="bg-gradient-to-br from-[#0a192f] to-[#112240] rounded-xl shadow-sm border border-[#1a365d] p-8 text-white flex flex-col justify-center">
               <img src="https://horizons-cdn.hostinger.com/3d7cab82-23d3-475f-8c82-d5981bc6a660/33c5f66c0511e967b52f41f2be9baf1a.png" alt="Logo" className="w-24 h-24 mx-auto mb-6 drop-shadow-lg opacity-80" />
               <h3 className="text-2xl font-serif font-bold text-center text-[#ffd700] mb-2">A∴R∴L∴S∴ Cavaleiros do Templo</h3>
               <p className="text-center text-gray-300 italic">"Por um mundo mais justo e perfeito, sob os princípios da Liberdade, Igualdade e Fraternidade."</p>
            </div>
          </div>
        </>
      )}
    </AreaRestritaLayout>
  );
};

export default AdminDashboard;