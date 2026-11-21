import React, { useState } from 'react';
import AreaRestritaLayout from '@/components/AreaRestritaLayout';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { testSupabaseConnection } from '@/utils/supabaseOperations';
import { Database, CheckCircle2, XCircle, RefreshCw } from 'lucide-react';

const DebugSupabase = () => {
  const [results, setResults] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const handleTestConnection = async () => {
    setIsLoading(true);
    try {
      const data = await testSupabaseConnection();
      setResults(data);
      toast({ title: 'Teste concluído', description: 'Verifique os resultados das tabelas.' });
    } catch (err) {
      toast({ title: 'Erro', description: 'Falha crítica ao testar conexões.', variant: 'destructive' });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AreaRestritaLayout>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
            <Database className="w-6 h-6 text-primary" /> Debug Supabase
          </h1>
          <p className="text-gray-500 text-sm">Teste de conexão e integridade das tabelas</p>
        </div>
        <Button onClick={handleTestConnection} disabled={isLoading} className="bg-primary text-primary-foreground">
          <RefreshCw className={`w-4 h-4 mr-2 ${isLoading ? 'animate-spin' : ''}`} />
          {isLoading ? 'Testando...' : 'Testar Conexões'}
        </Button>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        {results ? (
          <table className="w-full text-left">
            <thead className="bg-gray-50 border-b">
              <tr>
                <th className="p-4 font-bold text-gray-700">Tabela</th>
                <th className="p-4 font-bold text-gray-700">Status</th>
                <th className="p-4 font-bold text-gray-700">Detalhes / Erro</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {Object.keys(results).map((table) => (
                <tr key={table}>
                  <td className="p-4 font-mono text-sm text-gray-800 font-bold">{table}</td>
                  <td className="p-4">
                    {results[table].status === 'ok' ? (
                      <span className="flex items-center text-green-600 gap-1"><CheckCircle2 className="w-4 h-4" /> Sucesso</span>
                    ) : (
                      <span className="flex items-center text-red-600 gap-1"><XCircle className="w-4 h-4" /> Erro</span>
                    )}
                  </td>
                  <td className="p-4 text-sm text-gray-600">
                    {results[table].status === 'ok' 
                      ? `Conexão bem sucedida. Linhas validadas (max 1): ${results[table].count}` 
                      : <span className="text-red-600 break-all">{results[table].message}</span>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <div className="p-12 text-center text-gray-500">
            Clique em "Testar Conexões" para iniciar a verificação do banco de dados.
          </div>
        )}
      </div>
    </AreaRestritaLayout>
  );
};

export default DebugSupabase;