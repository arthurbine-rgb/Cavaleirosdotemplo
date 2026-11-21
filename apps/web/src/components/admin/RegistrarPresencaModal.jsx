import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { insertPresenca } from '@/utils/supabaseOperations';

const RegistrarPresencaModal = ({ isOpen, onClose, sessoes, obreiros, onUpdate }) => {
  const [formData, setFormData] = useState({
    sessionId: '',
    obreiroId: '',
    presente: true,
    status: 'Confirmado'
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { toast } = useToast();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.sessionId || !formData.obreiroId) {
      toast({ title: 'Erro', description: 'Selecione uma sessão e um irmão.', variant: 'destructive' });
      return;
    }

    setIsSubmitting(true);
    
    const presencaData = {
      sessao_id: formData.sessionId,
      obreiro_id: formData.obreiroId,
      presente: formData.presente,
      status: formData.status
    };

    const result = await insertPresenca(presencaData);
    setIsSubmitting(false);

    if (result.success) {
      toast({ title: 'Sucesso', description: 'Presença registrada no Supabase.' });
      setFormData({ sessionId: '', obreiroId: '', presente: true, status: 'Confirmado' });
      if (onUpdate) onUpdate();
      onClose();
    } else {
      toast({ title: 'Erro', description: `Erro ao salvar: ${result.error}`, variant: 'destructive' });
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle className="text-[#0a192f] text-xl">Lançamento Manual de Presença</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6 pt-4">
          
          <div className="space-y-2">
            <Label>Sessão ID *</Label>
            <input 
              required
              type="text"
              placeholder="UUID da Sessão"
              value={formData.sessionId} 
              onChange={e => setFormData({...formData, sessionId: e.target.value})}
              className="w-full p-2.5 border border-gray-300 rounded-md outline-none focus:border-[#0a192f]"
            />
          </div>

          <div className="space-y-2">
            <Label>Irmão ID *</Label>
            <input 
              required
              type="text"
              placeholder="UUID do Irmão"
              value={formData.obreiroId} 
              onChange={e => setFormData({...formData, obreiroId: e.target.value})}
              className="w-full p-2.5 border border-gray-300 rounded-md outline-none focus:border-[#0a192f]"
            />
          </div>

          <div className="space-y-3">
             <Label>Presença</Label>
             <div className="flex gap-4">
               <label className="flex items-center gap-2"><input type="radio" checked={formData.presente === true} onChange={() => setFormData({...formData, presente: true})} /> Presente</label>
               <label className="flex items-center gap-2"><input type="radio" checked={formData.presente === false} onChange={() => setFormData({...formData, presente: false})} /> Ausente</label>
             </div>
          </div>

          <div className="space-y-2">
            <Label>Status</Label>
            <input type="text" value={formData.status} onChange={e => setFormData({...formData, status: e.target.value})} className="w-full p-2.5 border border-gray-300 rounded-md" />
          </div>

          <div className="flex justify-end gap-3 pt-4">
            <Button type="button" variant="outline" onClick={onClose}>Cancelar</Button>
            <Button type="submit" disabled={isSubmitting} className="bg-[#0a192f] text-[#ffd700] hover:bg-[#0a192f]/90 font-bold">{isSubmitting ? 'Salvando...' : 'Salvar Registro'}</Button>
          </div>
        </form>

      </DialogContent>
    </Dialog>
  );
};

export default RegistrarPresencaModal;