import React, { useState, useContext } from 'react';
import AreaRestritaLayout from '@/components/AreaRestritaLayout';
import { AuthContext } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { Shield, Key, CheckCircle, AlertCircle } from 'lucide-react';

const ChangePasswordPage = () => {
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  
  const { changePassword, user } = useContext(AuthContext);
  const { toast } = useToast();

  const getStrength = (pwd) => {
    let score = 0;
    if (pwd.length > 6) score++;
    if (pwd.match(/[A-Z]/)) score++;
    if (pwd.match(/[0-9]/)) score++;
    if (pwd.match(/[^A-Za-z0-9]/)) score++;
    return score;
  };

  const strength = getStrength(newPassword);

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!currentPassword || !newPassword || !confirmPassword) {
      toast({ title: 'Atenção', description: 'Preencha todos os campos.', variant: 'destructive' });
      return;
    }

    if (newPassword !== confirmPassword) {
      toast({ title: 'Atenção', description: 'A nova senha e a confirmação não coincidem.', variant: 'destructive' });
      return;
    }

    if (newPassword.length < 6) {
      toast({ title: 'Atenção', description: 'A nova senha deve ter pelo menos 6 caracteres.', variant: 'destructive' });
      return;
    }

    setIsLoading(true);
    const result = await changePassword(currentPassword, newPassword);
    setIsLoading(false);

    if (result.success) {
      toast({ 
        title: 'Sucesso!', 
        description: 'Sua senha foi alterada com sucesso.',
        action: <CheckCircle className="w-6 h-6 text-green-500" />
      });
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } else {
      toast({ 
        title: 'Erro', 
        description: result.error || 'Falha ao alterar a senha.', 
        variant: 'destructive',
        action: <AlertCircle className="w-6 h-6 text-white" />
      });
    }
  };

  return (
    <AreaRestritaLayout>
      <div className="max-w-2xl mx-auto">
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="bg-primary p-6 border-b-4 border-secondary flex items-center gap-4">
            <div className="bg-white/10 p-3 rounded-full">
              <Shield className="w-8 h-8 text-secondary" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-white">Alterar Senha</h1>
              <p className="text-primary-foreground/80 text-sm">Mantenha sua conta segura</p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="p-6 md:p-8 space-y-6">
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-semibold mb-1 text-gray-700">Senha Atual</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Key className="h-5 w-5 text-gray-400" />
                  </div>
                  <input
                    type="password"
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    className="w-full pl-10 p-3 border border-gray-300 rounded-lg text-gray-900 bg-gray-50 focus:bg-white focus:ring-2 focus:ring-primary outline-none transition-all"
                    placeholder="Sua senha atual"
                    disabled={isLoading}
                  />
                </div>
              </div>

              <div className="border-t border-gray-100 py-2 my-2"></div>

              <div>
                <label className="block text-sm font-semibold mb-1 text-gray-700">Nova Senha</label>
                <input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full p-3 border border-gray-300 rounded-lg text-gray-900 bg-white focus:ring-2 focus:ring-primary outline-none transition-all"
                  placeholder="Mínimo 6 caracteres"
                  disabled={isLoading}
                />
                {newPassword && (
                  <div className="mt-2 flex items-center gap-2">
                    <div className="flex-1 h-2 bg-gray-200 rounded-full overflow-hidden flex">
                      <div className={`h-full ${strength >= 1 ? (strength > 2 ? 'bg-green-500 w-1/3' : 'bg-amber-500 w-1/3') : 'bg-red-500 w-1/3'}`}></div>
                      <div className={`h-full ${strength >= 2 ? (strength > 2 ? 'bg-green-500 w-1/3' : 'bg-amber-500 w-1/3') : 'bg-transparent w-1/3'}`}></div>
                      <div className={`h-full ${strength >= 3 ? 'bg-green-500 w-1/3' : 'bg-transparent w-1/3'}`}></div>
                    </div>
                    <span className="text-xs text-gray-500 font-medium w-16 text-right">
                      {strength === 0 && 'Fraca'}
                      {strength === 1 && 'Fraca'}
                      {strength === 2 && 'Média'}
                      {strength >= 3 && 'Forte'}
                    </span>
                  </div>
                )}
              </div>

              <div>
                <label className="block text-sm font-semibold mb-1 text-gray-700">Confirmar Nova Senha</label>
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className={`w-full p-3 border rounded-lg text-gray-900 bg-white focus:ring-2 outline-none transition-all ${
                    confirmPassword && confirmPassword !== newPassword ? 'border-red-300 focus:ring-red-500' : 'border-gray-300 focus:ring-primary'
                  }`}
                  placeholder="Repita a nova senha"
                  disabled={isLoading}
                />
                {confirmPassword && confirmPassword !== newPassword && (
                  <p className="text-xs text-red-500 mt-1 font-medium">As senhas não coincidem.</p>
                )}
              </div>
            </div>

            <Button 
              type="submit" 
              className="w-full h-12 bg-primary hover:bg-primary/90 text-white font-bold text-lg rounded-lg transition-all"
              disabled={isLoading}
            >
              {isLoading ? 'Salvando...' : 'Atualizar Senha'}
            </Button>
          </form>
        </div>
      </div>
    </AreaRestritaLayout>
  );
};

export default ChangePasswordPage;