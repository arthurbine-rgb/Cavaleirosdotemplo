import React, { useState, useEffect, useContext } from 'react';
import AreaRestritaLayout from '@/components/AreaRestritaLayout';
import { AuthContext } from '@/contexts/AuthContext';
import { User, Mail, Phone, MapPin, Briefcase, Calendar, ShieldCheck, Edit, Check } from 'lucide-react';
import { Link } from 'react-router-dom';
import ObreiroForm from '@/components/admin/ObreiroForm';
import { updateItem } from '@/utils/storageHelpers';
import { useToast } from '@/hooks/use-toast';

const UserProfilePage = () => {
  const { getCurrentUser, user: sessionUser } = useContext(AuthContext);
  const [profile, setProfile] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    loadProfile();
  }, []);

  const loadProfile = () => {
    const data = getCurrentUser();
    if (data) setProfile(data);
  };

  const handleSaveProfile = (updatedData) => {
    updateItem('obreiros', updatedData.id, updatedData);
    toast({ title: 'Sucesso', description: 'Perfil atualizado com sucesso!' });
    setIsEditing(false);
    loadProfile();
  };

  if (!profile) {
    return (
      <AreaRestritaLayout>
        <div className="p-8 text-center text-gray-500">Carregando perfil...</div>
      </AreaRestritaLayout>
    );
  }

  if (isEditing) {
    return (
      <AreaRestritaLayout>
         <div className="max-w-4xl mx-auto">
           <h2 className="text-2xl font-bold text-gray-900 mb-6">Editar Meu Perfil</h2>
           <ObreiroForm initialData={profile} onSave={handleSaveProfile} onCancel={() => setIsEditing(false)} />
         </div>
      </AreaRestritaLayout>
    );
  }

  return (
    <AreaRestritaLayout>
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden relative">
          <div className="h-32 bg-[#0a192f] relative">
            <div className="absolute inset-0 bg-[url('https://horizons-cdn.hostinger.com/3d7cab82-23d3-475f-8c82-d5981bc6a660/33c5f66c0511e967b52f41f2be9baf1a.png')] bg-center bg-no-repeat opacity-10"></div>
          </div>
          <div className="px-6 sm:px-10 pb-8 relative">
            <div className="flex flex-col sm:flex-row gap-6 items-start sm:items-end -mt-16 sm:-mt-12 mb-6">
              <div className="w-32 h-32 rounded-full border-4 border-white bg-gray-100 flex items-center justify-center shadow-lg relative z-10 overflow-hidden">
                {profile.foto_url ? (
                  <img src={profile.foto_url} alt="Foto Perfil" className="w-full h-full object-cover" />
                ) : (
                  <User className="w-16 h-16 text-gray-400" />
                )}
              </div>
              <div className="flex-1 pb-2 flex justify-between w-full items-end">
                <div>
                  <h1 className="text-3xl font-bold text-gray-900">{profile.nome}</h1>
                  <div className="flex flex-wrap gap-3 mt-2 text-sm">
                    <span className="bg-[#ffd700]/20 text-[#0a192f] px-3 py-1 rounded-full font-bold shadow-sm">
                      CIM: {profile.cim}
                    </span>
                    <span className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full font-semibold capitalize flex items-center gap-1">
                      <ShieldCheck className="w-4 h-4"/> {profile.cargo || 'Membro'}
                    </span>
                    <span className="bg-gray-100 text-gray-700 px-3 py-1 rounded-full font-semibold">
                      {profile.grau}
                    </span>
                  </div>
                </div>
                <button onClick={() => setIsEditing(true)} className="bg-gray-100 hover:bg-gray-200 text-gray-800 px-4 py-2 rounded-lg font-medium text-sm flex items-center gap-2 transition-colors">
                  <Edit className="w-4 h-4"/> Editar Perfil
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mt-8">
              <div className="space-y-6">
                <div>
                  <h3 className="text-lg font-bold text-gray-800 border-b pb-2 mb-4 flex items-center gap-2">
                    <Mail className="w-5 h-5 text-[#0a192f]" /> Contato
                  </h3>
                  <div className="space-y-3 text-sm text-gray-600">
                    <p className="flex items-center gap-3"><span className="font-semibold w-20">Email:</span> <span className="text-gray-900">{profile.email || '-'}</span></p>
                    <p className="flex items-center gap-3"><span className="font-semibold w-20">Celular:</span> <span className="text-gray-900">{profile.celular || '-'}</span></p>
                    <p className="flex items-center gap-3"><span className="font-semibold w-20">Telefone:</span> <span className="text-gray-900">{profile.telefone || '-'}</span></p>
                  </div>
                </div>

                <div>
                  <h3 className="text-lg font-bold text-gray-800 border-b pb-2 mb-4 flex items-center gap-2">
                    <MapPin className="w-5 h-5 text-[#0a192f]" /> Endereço
                  </h3>
                  <div className="space-y-1 text-sm text-gray-600 bg-gray-50 p-4 rounded-lg border border-gray-100">
                    {profile.endereco ? (
                      <>
                        <p className="text-gray-900 font-medium">{profile.endereco}, {profile.complemento}</p>
                        <p>{profile.bairro}</p>
                        <p>{profile.cidade} - {profile.estado}</p>
                        <p>CEP: {profile.cep}</p>
                      </>
                    ) : (
                      <p className="italic text-gray-400">Nenhum endereço cadastrado</p>
                    )}
                  </div>
                </div>
              </div>

              <div className="space-y-6">
                <div>
                  <h3 className="text-lg font-bold text-gray-800 border-b pb-2 mb-4 flex items-center gap-2">
                    <Briefcase className="w-5 h-5 text-[#0a192f]" /> Profissional
                  </h3>
                  <div className="space-y-3 text-sm text-gray-600">
                    <p className="flex items-center gap-3"><span className="font-semibold w-20">Profissão:</span> <span className="text-gray-900">{profile.profissao || '-'}</span></p>
                    <p className="flex items-center gap-3"><span className="font-semibold w-20">Empresa:</span> <span className="text-gray-900">{profile.empresa || '-'}</span></p>
                  </div>
                </div>

                <div>
                  <h3 className="text-lg font-bold text-gray-800 border-b pb-2 mb-4 flex items-center gap-2">
                    <Calendar className="w-5 h-5 text-[#0a192f]" /> Datas Importantes
                  </h3>
                  <div className="space-y-3 text-sm text-gray-600">
                    <p className="flex items-center gap-3"><span className="font-semibold w-32">Nascimento:</span> <span className="text-gray-900">{profile.data_nascimento ? new Date(profile.data_nascimento).toLocaleDateString('pt-BR') : '-'}</span></p>
                    <p className="flex items-center gap-3"><span className="font-semibold w-32">Iniciação:</span> <span className="text-gray-900">{profile.data_iniciacao ? new Date(profile.data_iniciacao).toLocaleDateString('pt-BR') : '-'}</span></p>
                    {profile.data_casamento && <p className="flex items-center gap-3"><span className="font-semibold w-32">Casamento:</span> <span className="text-gray-900">{new Date(profile.data_casamento).toLocaleDateString('pt-BR')}</span></p>}
                    {profile.data_cunhada && <p className="flex items-center gap-3"><span className="font-semibold w-32">Cunhada:</span> <span className="text-gray-900">{new Date(profile.data_cunhada).toLocaleDateString('pt-BR')}</span></p>}
                  </div>
                </div>
              </div>
            </div>
            <div className="mt-8 pt-4 border-t border-gray-100 text-xs text-gray-400 text-right">
              Última atualização: {new Date(profile.atualizado_em).toLocaleString('pt-BR')}
            </div>
          </div>
        </div>

        <div className="bg-blue-50 border border-blue-100 rounded-xl p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between shadow-sm gap-4">
          <div>
            <h4 className="font-bold text-blue-900">Segurança da Conta</h4>
            <p className="text-sm text-blue-700 mt-1">Recomendamos atualizar sua senha periodicamente.</p>
          </div>
          <Link to="/area-restrita/alterar-senha" className="bg-white border border-blue-200 text-blue-700 font-bold py-2 px-4 rounded-lg hover:bg-blue-100 transition-colors shadow-sm whitespace-nowrap">
            Alterar Senha
          </Link>
        </div>
      </div>
    </AreaRestritaLayout>
  );
};

export default UserProfilePage;