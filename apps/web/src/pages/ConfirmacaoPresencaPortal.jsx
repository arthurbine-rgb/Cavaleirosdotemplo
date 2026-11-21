import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getStorageData, validateConfirmacaoToken, getConfirmacaoDeadline, isConfirmacaoAberta, updateConfirmacaoStatus } from '@/utils/storageHelpers';
import { Button } from '@/components/ui/button';
import { CheckCircle, XCircle, Clock, AlertTriangle, Building, MapPin } from 'lucide-react';
import { motion } from 'framer-motion';

const ConfirmacaoPresencaPortal = () => {
  const { sessionId, obreiroId, token } = useParams();
  const navigate = useNavigate();
  
  const [session, setSession] = useState(null);
  const [obreiro, setObreiro] = useState(null);
  const [status, setStatus] = useState('loading'); // loading, invalid, expired, ready, success, error
  const [timeLeft, setTimeLeft] = useState('');
  const [existingConfirmation, setExistingConfirmation] = useState(null);

  useEffect(() => {
    const sessoes = getStorageData('sessoes');
    const obreiros = getStorageData('obreiros');
    const confirmacoes = getStorageData('confirmacoes_presenca');
    
    const sess = sessoes.find(s => s.id === sessionId);
    const obr = obreiros.find(o => o.id === obreiroId);
    
    if (!sess || !obr) {
      setStatus('invalid');
      return;
    }
    
    if (!validateConfirmacaoToken(token, sessionId, obreiroId)) {
      setStatus('invalid');
      return;
    }

    setSession(sess);
    setObreiro(obr);
    
    const conf = confirmacoes.find(c => c.session_id === sessionId && c.obreiro_id === obreiroId);
    if (conf && conf.status !== 'Pendente') {
      setExistingConfirmation(conf);
    }

    if (!isConfirmacaoAberta(sess.data)) {
      setStatus('expired');
      return;
    }

    setStatus('ready');

    const updateTimer = () => {
      const deadline = getConfirmacaoDeadline(sess.data);
      const now = new Date();
      const diff = deadline - now;
      
      if (diff <= 0) {
        setStatus('expired');
        setTimeLeft('Prazo encerrado');
        return;
      }

      const h = Math.floor(diff / (1000 * 60 * 60));
      const m = Math.floor((diff / 1000 / 60) % 60);
      const s = Math.floor((diff / 1000) % 60);
      setTimeLeft(`${h}h ${m}m ${s}s`);
    };

    updateTimer();
    const timerId = setInterval(updateTimer, 1000);
    return () => clearInterval(timerId);

  }, [sessionId, obreiroId, token]);

  const handleAction = (action) => {
    try {
      updateConfirmacaoStatus(sessionId, obreiroId, action);
      setStatus('success');
    } catch (e) {
      setStatus('error');
    }
  };

  if (status === 'loading') return <div className="min-h-screen flex items-center justify-center">Carregando...</div>;
  if (status === 'invalid') return <div className="min-h-screen flex items-center justify-center p-4 text-center"><div className="bg-red-50 text-red-600 p-6 rounded-xl shadow-lg border border-red-100"><AlertTriangle className="w-12 h-12 mx-auto mb-4"/> <h2 className="text-xl font-bold">Link Inválido ou Incorreto</h2><p className="mt-2">O link de confirmação não é mais válido ou está incorreto.</p></div></div>;

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4 relative overflow-hidden">
      <div className="absolute top-0 left-0 w-full h-64 bg-[#0a192f] transform -skew-y-6 -translate-y-24 shadow-2xl z-0"></div>
      
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="max-w-lg w-full bg-white rounded-2xl shadow-xl border border-gray-100 relative z-10 overflow-hidden">
        <div className="bg-[#0a192f] p-6 text-center text-white border-b-4 border-[#ffd700]">
          <h1 className="text-2xl font-bold text-[#ffd700]">Portal de Confirmação</h1>
          <p className="text-sm text-gray-300 mt-1">A∴R∴L∴S∴ Cavaleiros do Templo</p>
        </div>

        <div className="p-6">
          <p className="text-lg text-center font-medium text-gray-800 mb-6">
            Olá, Ir∴ <strong className="text-[#0a192f]">{obreiro?.nome}</strong>!
          </p>

          <div className="bg-gray-50 rounded-xl p-4 border border-gray-100 space-y-3 mb-6">
            <div className="flex items-start gap-3">
              <Building className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
              <div><p className="text-xs font-bold text-gray-500 uppercase">Sessão</p><p className="font-semibold text-gray-900">{session?.descricao}</p></div>
            </div>
            <div className="flex items-start gap-3">
              <Clock className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
              <div><p className="text-xs font-bold text-gray-500 uppercase">Data e Hora</p><p className="font-semibold text-gray-900">{new Date(`${session?.data}T20:00:00`).toLocaleString('pt-BR')} (20:00)</p></div>
            </div>
            <div className="flex items-start gap-3">
              <MapPin className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
              <div><p className="text-xs font-bold text-gray-500 uppercase">Local</p><p className="font-semibold text-gray-900">{session?.local}</p></div>
            </div>
          </div>

          {status === 'expired' && (
            <div className="bg-red-50 text-red-700 p-4 rounded-lg text-center border border-red-200 shadow-sm">
              <Clock className="w-8 h-8 mx-auto mb-2 text-red-500"/>
              <p className="font-bold">Prazo de Confirmação Encerrado</p>
              <p className="text-sm mt-1">As confirmações deveriam ser feitas até as 15:00 do dia da sessão. Caso precise justificar falta, procure o Chanceler.</p>
            </div>
          )}

          {status === 'success' && (
            <div className="bg-green-50 text-green-700 p-6 rounded-lg text-center border border-green-200 shadow-sm">
              <CheckCircle className="w-12 h-12 mx-auto mb-3 text-green-500"/>
              <p className="font-bold text-lg">Obrigado por responder!</p>
              <p className="text-sm mt-2">Sua posição foi registrada com sucesso.</p>
            </div>
          )}

          {status === 'ready' && (
            <>
              {existingConfirmation && (
                <div className="bg-blue-50 text-blue-800 p-3 rounded-lg text-center mb-6 text-sm font-medium border border-blue-200">
                  Você já havia marcado como: <strong className="uppercase">{existingConfirmation.status}</strong>.<br/>
                  Deseja alterar?
                </div>
              )}
              
              <div className="text-center mb-6">
                <span className="inline-flex items-center gap-2 bg-amber-100 text-amber-800 px-4 py-2 rounded-full font-bold text-sm shadow-sm border border-amber-200">
                  <Clock className="w-4 h-4" /> Tempo restante: {timeLeft}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Button 
                  onClick={() => handleAction('Confirmado')}
                  className="h-14 bg-green-600 hover:bg-green-700 text-white font-bold text-base shadow-md flex items-center justify-center gap-2"
                >
                  <CheckCircle className="w-5 h-5"/> Confirmar Presença
                </Button>
                <Button 
                  onClick={() => handleAction('Não Confirmado')}
                  className="h-14 bg-red-600 hover:bg-red-700 text-white font-bold text-base shadow-md flex items-center justify-center gap-2"
                >
                  <XCircle className="w-5 h-5"/> Não Comparecerei
                </Button>
              </div>
            </>
          )}

        </div>
        
        <div className="bg-gray-50 p-4 text-center border-t border-gray-100">
          <Button variant="link" onClick={() => navigate('/area-restrita/login')} className="text-gray-500 text-sm hover:text-[#0a192f]">
            Acessar Área Restrita
          </Button>
        </div>
      </motion.div>
    </div>
  );
};

export default ConfirmacaoPresencaPortal;