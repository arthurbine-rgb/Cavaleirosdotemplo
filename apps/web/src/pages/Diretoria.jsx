import React from 'react';
import { Helmet } from 'react-helmet';
import { motion } from 'framer-motion';
import { Users, Award } from 'lucide-react';

const Diretoria = () => {
  const leadership = [
    {
      role: 'Venerável Mestre',
      name: 'Ir∴ Thiago da Silva Asnar',
      period: '2025/2027',
      image: null
    },
    {
      role: '1º Vigilante',
      name: 'Ir∴ Adilson Faria',
      period: '2025/2027',
      image: null
    },
    {
      role: '2º Vigilante',
      name: 'Ir∴ Rodrigo Catalano',
      period: '2025/2027',
      image: null
    },
    {
      role: 'Orador',
      name: 'Ir∴ Carlos Ferreira da Costa Neto',
      period: '2025/2027',
      image: null
    },
    {
      role: 'Secretário',
      name: 'Ir∴ Rodrigo Mello',
      period: '2025/2027',
      image: null
    },
    {
      role: 'Tesoureiro',
      name: 'Ir∴ Danilo Navarro',
      period: '2025/2027',
      image: null
    },
    {
      role: 'Chanceler',
      name: 'Ir∴ Julio Zocal',
      period: '2025/2027',
      image: null
    }
  ];

  return (
    <>
      <Helmet>
        <title>Diretoria - A∴R∴L∴S∴ "CAVALEIROS DO TEMPLO" Nº 2776</title>
        <meta name="description" content="Conheça a atual diretoria e os oficiais da A∴R∴L∴S∴ &quot;CAVALEIROS DO TEMPLO&quot; Nº 2776 para a gestão atual." />
      </Helmet>

      <div className="bg-gray-50 min-h-screen">
        <header className="bg-white py-16 border-b border-gray-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
            >
              <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4 flex items-center justify-center gap-3">
                <Users className="text-primary w-10 h-10" />
                Quadro de Oficiais
              </h1>
              <p className="text-xl text-gray-600 font-medium">Gestão Administrativa 2025/2027</p>
            </motion.div>
          </div>
        </header>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
            {leadership.map((officer, index) => (
              <motion.div
                key={officer.role}
                initial={{ opacity: 0, scale: 0.95 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden group hover:shadow-xl transition-shadow"
              >
                <div className="h-48 bg-gradient-to-br from-primary/10 to-secondary/10 flex items-center justify-center relative">
                  {officer.image ? (
                    <img src={officer.image} alt={officer.role} className="w-full h-full object-cover opacity-80 mix-blend-multiply" />
                  ) : (
                    <Award className="w-20 h-20 text-primary/30" />
                  )}
                  <div className="absolute bottom-0 inset-x-0 h-1/2 bg-gradient-to-t from-white to-transparent" />
                </div>
                <div className="p-6 relative text-center">
                  <span className="inline-block px-3 py-1 bg-primary/10 text-primary font-bold text-xs rounded-full mb-3 uppercase tracking-wider">
                    {officer.period}
                  </span>
                  <h3 className="text-xl font-bold text-gray-900 mb-1">{officer.role}</h3>
                  <p className="text-gray-700 font-medium">{officer.name}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </>
  );
};

export default Diretoria;