import React, { useState, useEffect } from 'react';
import AdminLayout from '@/components/AdminLayout';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Mail, CalendarClock, Search, Eye, XCircle, RefreshCw } from 'lucide-react';
import { getStorageData, updateItem, updateEmailQueueStatus } from '@/utils/storageHelpers';
import { useToast } from '@/hooks/use-toast';
import { sendEmail } from '@/services/emailService';

import EmailReminderDetailModal from '@/components/admin/EmailReminderDetailModal';
import EmailHistoryDetailModal from '@/components/admin/EmailHistoryDetailModal';

const EmailRemindersManager = () => {
  const [reminders, setReminders] = useState([]);
  const [queue, setQueue] = useState([]);
  const [sessoes, setSessoes] = useState([]);
  const [activeTab, setActiveTab] = useState('agendados');
  
  const [searchAgendados, setSearchAgendados] = useState('');
  const [searchHistorico, setSearchHistorico] = useState('');

  const [selectedReminder, setSelectedReminder] = useState(null);
  const [isReminderModalOpen, setIsReminderModalOpen] = useState(false);

  const [selectedEmail, setSelectedEmail] = useState(null);
  const [isEmailModalOpen, setIsEmailModalOpen] = useState(false);

  const { toast } = useToast();

  useEffect(() => {
    loadData();
    // Auto refresh mechanism
    const interval = setInterval(loadData, 30000);
    return () => clearInterval(interval);
  }, []);

  const loadData = () => {
    setReminders(getStorageData('email_lembretes').sort((a,b) => new Date(b.data_envio_agendada) - new Date(a.data_envio_agendada)));
    setQueue(getStorageData('email_queue').sort((a,b) => new Date(b.criado_em) - new Date(a.criado_em)));
    setSessoes(getStorageData('sessoes'));
  };

  const cancelReminder = (id) => {
    if(window.confirm('Tem certeza que deseja cancelar este agendamento?')) {
      updateItem('email_lembretes', id, { status: 'cancelado' });
      toast({ title: 'Agendamento cancelado com sucesso.' });
      setIsReminderModalOpen(false);
      loadData();
    }
  };

  const forceResendEmail = async (id) => {
    const email = queue.find(q => q.id === id);
    if (!email) return;

    toast({ title: 'Tentando reenviar e-mail...' });
    
    try {
      const result = await sendEmail(email.destinatario, email.assunto, email.corpo);
      if (result.success) {
        updateEmailQueueStatus(email.id, 'enviado', { enviado_em: new Date().toISOString() });
        toast({ title: 'Sucesso', description: 'E-mail enviado com sucesso.', className: 'bg-green-50' });
      } else {
        updateEmailQueueStatus(email.id, 'falha', { erro_mensagem: result.error, tentativas: (email.tentativas || 0) + 1 });
        toast({ title: 'Erro', description: result.error, variant: 'destructive' });
      }
    } catch (err) {
      updateEmailQueueStatus(email.id, 'falha', { erro_mensagem: err.message, tentativas: (email.tentativas || 0) + 1 });
      toast({ title: 'Erro Crítico', description: err.message, variant: 'destructive' });
    }
    
    setIsEmailModalOpen(false);
    loadData();
  };

  const openReminderDetails = (reminder) => {
    setSelectedReminder(reminder);
    setIsReminderModalOpen(true);
  };

  const openEmailDetails = (email) => {
    setSelectedEmail(email);
    setIsEmailModalOpen(true);
  };

  const getSessionDescription = (sessionId) => {
    return sessoes.find(s => s.id === sessionId)?.descricao || 'Sessão Deletada/Desconhecida';
  };

  const typeMap = { '5_dias': '5 Dias Antes', '1_dia': '1 Dia Antes', '6_horas': '6 Horas Antes' };
  
  const statusColors = {
    'pendente': 'bg-amber-100 text-amber-700',
    'enviado': 'bg-green-100 text-green-700',
    'falha': 'bg-red-100 text-red-700',
    'cancelado': 'bg-gray-100 text-gray-500',
    'agendado': 'bg-blue-100 text-blue-700'
  };

  const filteredReminders = reminders.filter(r => 
    getSessionDescription(r.session_id).toLowerCase().includes(searchAgendados.toLowerCase())
  );

  const filteredQueue = queue.filter(q => 
    q.destinatario?.toLowerCase().includes(searchHistorico.toLowerCase()) ||
    q.destinatario_nome?.toLowerCase().includes(searchHistorico.toLowerCase()) ||
    q.assunto?.toLowerCase().includes(searchHistorico.toLowerCase())
  );

  return (
    <AdminLayout>
      <div className="flex items-center gap-4 mb-8 bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
        <div className="bg-[#0a192f] p-4 rounded-xl shadow-inner">
          <Mail className="w-8 h-8 text-[#ffd700]" />
        </div>
        <div>
          <h1 className="text-3xl font-extrabold text-[#0a192f] tracking-tight">Lembretes por E-mail</h1>
          <p className="text-gray-500 font-medium mt-1">Gerenciamento de convocações e notificações das sessões</p>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="mb-6 bg-white border border-gray-200 shadow-sm rounded-xl p-1 gap-1 w-full max-w-md">
          <TabsTrigger value="agendados" className="rounded-lg data-[state=active]:bg-[#0a192f] data-[state=active]:text-[#ffd700] flex-1">
            <CalendarClock className="w-4 h-4 mr-2"/> Agendados
          </TabsTrigger>
          <TabsTrigger value="historico" className="rounded-lg data-[state=active]:bg-[#0a192f] data-[state=active]:text-[#ffd700] flex-1">
            <Mail className="w-4 h-4 mr-2"/> Histórico & Fila
          </TabsTrigger>
        </TabsList>

        <TabsContent value="agendados">
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="p-4 border-b border-gray-100 flex items-center justify-between">
              <div className="relative max-w-sm w-full">
                <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <Input 
                  placeholder="Buscar por descrição da sessão..." 
                  value={searchAgendados} 
                  onChange={e => setSearchAgendados(e.target.value)}
                  className="pl-9 h-10 border-gray-200 focus:ring-[#0a192f] bg-gray-50"
                />
              </div>
              <Button variant="outline" onClick={loadData} size="sm" className="text-gray-500">
                <RefreshCw className="w-4 h-4 mr-2"/> Atualizar
              </Button>
            </div>
            
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="bg-gray-50 text-gray-600 text-xs uppercase tracking-wider font-bold">
                  <tr>
                    <th className="p-4">Sessão</th>
                    <th className="p-4">Tipo Lembrete</th>
                    <th className="p-4">Data Agendada</th>
                    <th className="p-4 text-center">Status</th>
                    <th className="p-4 text-right">Ações</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 text-sm">
                  {filteredReminders.map(r => (
                    <tr key={r.id} className="hover:bg-gray-50 transition-colors">
                      <td className="p-4 font-medium text-[#0a192f]">{getSessionDescription(r.session_id)}</td>
                      <td className="p-4 text-gray-600">{typeMap[r.tipo_lembrete] || r.tipo_lembrete}</td>
                      <td className="p-4 text-gray-600">{new Date(r.data_envio_agendada).toLocaleString('pt-BR')}</td>
                      <td className="p-4 text-center">
                        <span className={`px-2.5 py-1 rounded-full text-xs font-bold uppercase ${statusColors[r.status] || 'bg-gray-100 text-gray-500'}`}>
                          {r.status}
                        </span>
                      </td>
                      <td className="p-4 text-right flex justify-end gap-1">
                        <Button variant="ghost" size="icon" onClick={() => openReminderDetails(r)} className="h-8 w-8 text-blue-600 hover:bg-blue-50">
                          <Eye className="w-4 h-4"/>
                        </Button>
                        {r.status === 'pendente' && (
                          <Button variant="ghost" size="icon" onClick={() => cancelReminder(r.id)} className="h-8 w-8 text-red-600 hover:bg-red-50">
                            <XCircle className="w-4 h-4"/>
                          </Button>
                        )}
                      </td>
                    </tr>
                  ))}
                  {filteredReminders.length === 0 && <tr><td colSpan="5" className="p-8 text-center text-gray-500">Nenhum lembrete agendado encontrado.</td></tr>}
                </tbody>
              </table>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="historico">
           <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="p-4 border-b border-gray-100 flex items-center justify-between">
              <div className="relative max-w-sm w-full">
                <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <Input 
                  placeholder="Buscar destinatário ou assunto..." 
                  value={searchHistorico} 
                  onChange={e => setSearchHistorico(e.target.value)}
                  className="pl-9 h-10 border-gray-200 focus:ring-[#0a192f] bg-gray-50"
                />
              </div>
              <Button variant="outline" onClick={loadData} size="sm" className="text-gray-500">
                <RefreshCw className="w-4 h-4 mr-2"/> Atualizar
              </Button>
            </div>
            
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="bg-gray-50 text-gray-600 text-xs uppercase tracking-wider font-bold">
                  <tr>
                    <th className="p-4">Destinatário</th>
                    <th className="p-4">Assunto</th>
                    <th className="p-4">Criado em</th>
                    <th className="p-4 text-center">Status</th>
                    <th className="p-4 text-right">Ações</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 text-sm">
                  {filteredQueue.map(q => (
                    <tr key={q.id} className="hover:bg-gray-50 transition-colors">
                      <td className="p-4">
                        <p className="font-bold text-[#0a192f]">{q.destinatario_nome}</p>
                        <p className="text-xs text-gray-500">{q.destinatario}</p>
                      </td>
                      <td className="p-4 text-gray-700 max-w-xs truncate" title={q.assunto}>{q.assunto}</td>
                      <td className="p-4 text-gray-600 whitespace-nowrap">{new Date(q.criado_em).toLocaleString('pt-BR')}</td>
                      <td className="p-4 text-center">
                        <span className={`px-2.5 py-1 rounded-full text-xs font-bold uppercase ${statusColors[q.status] || 'bg-gray-100 text-gray-500'}`}>
                          {q.status}
                        </span>
                        {q.status === 'falha' && <p className="text-[10px] text-red-500 mt-1 font-bold">Tentativas: {q.tentativas || 0}/3</p>}
                      </td>
                      <td className="p-4 text-right flex justify-end gap-1">
                        <Button variant="ghost" size="icon" onClick={() => openEmailDetails(q)} className="h-8 w-8 text-blue-600 hover:bg-blue-50">
                          <Eye className="w-4 h-4"/>
                        </Button>
                      </td>
                    </tr>
                  ))}
                  {filteredQueue.length === 0 && <tr><td colSpan="5" className="p-8 text-center text-gray-500">Nenhum e-mail registrado na fila/histórico.</td></tr>}
                </tbody>
              </table>
            </div>
          </div>
        </TabsContent>
      </Tabs>

      <EmailReminderDetailModal 
        isOpen={isReminderModalOpen} 
        onClose={() => setIsReminderModalOpen(false)} 
        reminder={selectedReminder}
        session={sessoes.find(s => s.id === selectedReminder?.session_id)}
        onCancel={cancelReminder}
      />

      <EmailHistoryDetailModal 
        isOpen={isEmailModalOpen}
        onClose={() => setIsEmailModalOpen(false)}
        email={selectedEmail}
        onResend={forceResendEmail}
      />

    </AdminLayout>
  );
};

export default EmailRemindersManager;