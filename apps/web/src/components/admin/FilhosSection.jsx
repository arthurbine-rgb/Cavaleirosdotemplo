import React from 'react';
import { Button } from '@/components/ui/button';
import { Users, Plus, Trash2, AlertCircle } from 'lucide-react';

const FilhosSection = ({ filhos, onChange, onAdd, onRemove, parentDob }) => {
  
  const handleFieldChange = (id, field, value) => {
    onChange(id, field, value);
  };

  const validateChildDate = (childDate) => {
    if (!childDate) return null;
    const date = new Date(childDate);
    const today = new Date();
    
    if (date > today) return "Data não pode ser no futuro.";
    if (parentDob) {
      const pDob = new Date(parentDob);
      if (date <= pDob) return "Filho não pode nascer antes do pai.";
    }
    return null;
  };

  return (
    <div className="bg-blue-50 p-5 rounded-xl border border-blue-100 shadow-sm mt-4">
      <div className="flex justify-between items-center mb-4 border-b border-blue-200 pb-3">
        <h3 className="text-sm font-bold text-blue-900 uppercase tracking-wider flex items-center gap-2">
          <Users className="w-5 h-5 text-blue-600"/> Filhos e Dependentes
        </h3>
        <Button 
          type="button" 
          size="sm" 
          onClick={onAdd} 
          className="bg-blue-600 hover:bg-blue-700 text-white font-bold"
        >
          <Plus className="w-4 h-4 mr-1"/> Adicionar Filho
        </Button>
      </div>
      
      <div className="space-y-4">
        {filhos.map((child, index) => {
          const dateError = validateChildDate(child.data_nascimento);
          
          return (
            <div key={child.id || index} className="flex flex-col md:flex-row gap-4 items-start bg-white p-4 rounded-lg border border-blue-200 shadow-sm transition-all hover:border-blue-400 relative">
              
              <div className="w-full md:flex-1">
                <label className="block text-xs font-bold text-gray-600 mb-1">Nome Completo *</label>
                <input 
                  required 
                  value={child.nome || ''} 
                  onChange={e => handleFieldChange(child.id, 'nome', e.target.value)} 
                  placeholder="Nome do filho(a)"
                  className="w-full p-2.5 border border-gray-300 rounded-md outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 text-gray-900" 
                />
              </div>
              
              <div className="w-full md:w-1/3">
                <label className="block text-xs font-bold text-gray-600 mb-1">Data de Nascimento *</label>
                <input 
                  type="date" 
                  required 
                  value={child.data_nascimento || ''} 
                  onChange={e => handleFieldChange(child.id, 'data_nascimento', e.target.value)} 
                  className={`w-full p-2.5 border rounded-md outline-none focus:ring-1 text-gray-900 ${dateError ? 'border-red-500 focus:border-red-500 focus:ring-red-500' : 'border-gray-300 focus:border-blue-500 focus:ring-blue-500'}`} 
                />
                {dateError && (
                  <p className="text-red-500 text-xs mt-1 flex items-center gap-1 font-medium">
                    <AlertCircle className="w-3 h-3"/> {dateError}
                  </p>
                )}
              </div>
              
              <div className="w-full md:w-auto flex justify-end md:self-center mt-2 md:mt-0">
                <button 
                  type="button" 
                  onClick={() => onRemove(child.id)} 
                  className="p-2.5 text-red-500 hover:bg-red-50 hover:text-red-700 rounded-md transition-colors"
                  title="Remover filho"
                >
                  <Trash2 className="w-5 h-5"/>
                </button>
              </div>
            </div>
          );
        })}
        {filhos.length === 0 && (
          <div className="py-8 text-center bg-white rounded-lg border border-dashed border-blue-200">
            <Users className="w-8 h-8 text-blue-300 mx-auto mb-2"/>
            <p className="text-sm font-medium text-blue-800">Nenhum filho registrado.</p>
            <p className="text-xs text-blue-500 mt-1">Clique no botão acima para adicionar.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default FilhosSection;