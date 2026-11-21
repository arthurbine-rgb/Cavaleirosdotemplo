import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Copy, RefreshCw, X, Save, AlertTriangle } from 'lucide-react';
import { hashPassword } from '@/utils/passwordUtils';
import { useToast } from '@/hooks/use-toast';

const PasswordResetModal = ({ obreiro, onClose, onSave }) => {
  const [newPassword, setNewPassword] = useState('');
  const [isGenerated, setIsGenerated] = useState(false);
  const { toast } = useToast();

  if (!obreiro) return null;

  const generatePassword = () => {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#$%&';
    let pwd = '';
    for(let i=0; i<8; i++) pwd += chars.charAt(Math.floor(Math.random() * chars.length));
    setNewPassword(pwd);
    setIsGenerated(true);
  };

  const copyPassword = () => {
    if (newPassword) {
      navigator.clipboard.writeText(newPassword);
      toast({ title: 'Senha copiada!' });
    }
  };

  const handleSave = () => {
    if (!newPassword) {
      toast({ title: 'Erro', description: 'Por favor, insira ou gere uma nova senha.', variant: 'destructive' });
      return;
    }
    const hashed = hashPassword(newPassword);
    onSave(obreiro.id, hashed);
  };

  return (
    <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
      <div className="bg-white rounded-xl shadow-2xl max-w-md w-full overflow-hidden">
        <div className="bg-amber-500 p-4 flex items-center justify-between">
          <h3 className="font-bold text-white flex items-center gap-2">
            <AlertTriangle className="w-5 h-5" />
            Redefinir Senha
          </h3>
          <button onClick={onClose} className="text-white hover:bg-amber-600 p-1 rounded-full transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>
        
        <div className="p-6">
          <p className="text-gray-600 mb-4 text-sm">
            Você está redefinindo a senha de acesso do obreiro:<br/>
            <strong className="text-gray-900 text-base">{obreiro.nome}</strong> (CIM: {obreiro.cim})
          </p>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-semibold mb-1 text-gray-700">Nova Senha</label>
              <div className="flex gap-2">
                <input 
                  type="text" 
                  value={newPassword}
                  onChange={(e) => { setNewPassword(e.target.value); setIsGenerated(false); }}
                  className="flex-1 p-2 border border-gray-300 rounded-md text-gray-900 bg-white font-mono focus:ring-2 focus:ring-amber-500 outline-none"
                  placeholder="Digite a nova senha"
                />
                <Button type="button" onClick={generatePassword} variant="outline" className="border-amber-200 text-amber-700 hover:bg-amber-50">
                  <RefreshCw className="w-4 h-4" />
                </Button>
              </div>
            </div>

            {(newPassword && isGenerated) && (
              <div className="p-3 bg-amber-50 border border-amber-200 rounded-md flex justify-between items-center">
                <span className="text-sm font-medium text-amber-800">Senha gerada com sucesso</span>
                <Button type="button" size="sm" onClick={copyPassword} className="bg-amber-600 hover:bg-amber-700 text-white">
                  <Copy className="w-4 h-4 mr-2" /> Copiar
                </Button>
              </div>
            )}
          </div>
        </div>

        <div className="bg-gray-50 p-4 border-t border-gray-100 flex justify-end gap-3">
          <Button variant="outline" onClick={onClose}>Cancelar</Button>
          <Button onClick={handleSave} className="bg-amber-600 hover:bg-amber-700 text-white font-bold">
            <Save className="w-4 h-4 mr-2" /> Confirmar Redefinição
          </Button>
        </div>
      </div>
    </div>
  );
};

export default PasswordResetModal;