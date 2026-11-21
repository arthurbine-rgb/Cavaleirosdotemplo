import React from 'react';
import AdminLayout from '@/components/AdminLayout';
import SessoesManager from '@/components/admin/SessoesManager';
import { BookOpen } from 'lucide-react';
const SessoesPresencasManager = () => {
  return <AdminLayout>
      <div className="flex items-center gap-4 mb-8 bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
        <div className="bg-[#0a192f] p-4 rounded-xl shadow-inner">
          <BookOpen className="w-8 h-8 text-[#ffd700]" />
        </div>
        <div>
          <h1 className="text-3xl font-extrabold text-[#0a192f] tracking-tight">Calendário de Sessões</h1>
          <p className="text-gray-500 font-medium mt-1">Gerenciamento de sessões</p>
        </div>
      </div>

      <div className="mt-2">
        {/* We use SessoesManager to handle just sessions creation/listing, it handles the basics natively. */}
        <SessoesManager />
      </div>
    </AdminLayout>;
};
export default SessoesPresencasManager;