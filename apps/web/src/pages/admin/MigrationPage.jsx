import React, { useState } from 'react';
import AdminLayout from '@/components/AdminLayout';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { AlertTriangle, Database, PlayCircle, CheckCircle2, XCircle, RefreshCw } from 'lucide-react';
import { runAllMigrations } from '@/utils/DataMigrationService';

const MigrationPage = () => {
  const [isMigrating, setIsMigrating] = useState(false);
  const [results, setResults] = useState(null);
  const { toast } = useToast();

  const handleStartMigration = async () => {
    if (!window.confirm("Atenção! Esta ação lerá os dados do localStorage e enviará para o Supabase. Tem certeza?")) return;
    
    setIsMigrating(true);
    setResults(null);
    try {
      const data = await runAllMigrations();
      setResults(data);
      toast({ title: 'Processo Concluído', description: 'Migração de dados finalizada.' });
    } catch (err) {
      toast({ title: 'Erro crítico', description: err.message, variant: 'destructive' });
    } finally {
      setIsMigrating(false);
    }
  };

  return (
    <AdminLayout>
      <div className="flex items-center gap-4 mb-8 bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
        <div className="bg-red-50 p-4 rounded-xl shadow-inner border border-red-100">
          <Database className="w-8 h-8 text-red-600" />
        </div>
        <div>
          <h1 className="text-3xl font-extrabold text-[#0a192f] tracking-tight">Migração de Dados (LocalStorage ➜ Supabase)</h1>
          <p className="text-gray-500 font-medium mt-1">Transfira seus dados locais para a nuvem de forma segura.</p>
        </div>
      </div>

      <div className="bg-amber-50 border-l-4 border-amber-500 p-6 rounded-r-xl shadow-sm mb-8 flex gap-4 items-start">
        <AlertTriangle className="w-6 h-6 text-amber-600 flex-shrink-0" />
        <div>
          <h3 className="text-amber-800 font-bold text-lg">Aviso Importante</h3>
          <p className="text-amber-700 mt-1">
            Este processo lerá as informações armazenadas no cache local do seu navegador e as enviará para o banco de dados Supabase. 
            Certifique-se de que as tabelas estão devidamente criadas no Supabase antes de prosseguir. A migração tentará evitar duplicações baseando-se em chaves únicas.
          </p>
        </div>
      </div>

      <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
        <div className="flex justify-between items-center border-b pb-4 mb-4">
          <h2 className="text-xl font-bold text-gray-900">Status da Migração</h2>
          <Button 
            onClick={handleStartMigration} 
            disabled={isMigrating}
            className="bg-[#0a192f] text-[#ffd700] hover:bg-[#0a192f]/90"
          >
            {isMigrating ? (
              <><RefreshCw className="w-4 h-4 mr-2 animate-spin" /> Migrando...</>
            ) : (
              <><PlayCircle className="w-4 h-4 mr-2" /> Iniciar Migração</>
            )}
          </Button>
        </div>

        {results ? (
          <div className="space-y-3">
            {Object.entries(results).map(([table, res]) => (
              <div key={table} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg border border-gray-100">
                <div className="flex items-center gap-3">
                  {res.success ? <CheckCircle2 className="w-5 h-5 text-green-500"/> : <XCircle className="w-5 h-5 text-red-500"/>}
                  <span className="font-bold text-gray-700 capitalize">{table}</span>
                </div>
                <div className="text-sm">
                  {res.success ? (
                    <span className="text-green-700 font-medium">{res.message}</span>
                  ) : (
                    <span className="text-red-600 font-medium">Erro: {res.error}</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-12 text-gray-400">
            Nenhuma migração executada nesta sessão. Clique no botão acima para iniciar.
          </div>
        )}
      </div>
    </AdminLayout>
  );
};

export default MigrationPage;